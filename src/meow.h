#pragma once
#include <algorithm>
#include <cmath>
#include <cstdint>
#include <stdexcept>
#include <vector>

namespace prototype {
namespace meow_detail {
constexpr double pi = 3.14159265358979323846;
// Parallel vocal tract branch. Unit peak gain, bandwidth in Hz.
struct Resonator {
  double state1 = 0, state2 = 0;
  double tick(double x, double hz, double bw, double sr) {
    const double w = 2 * pi * hz / sr;
    const double alpha = std::sin(w) * bw / (2 * hz);
    double b = alpha / (1 + alpha);
    double y = b * x + state1;
    state1 = 2 * std::cos(w) / (1 + alpha) * y + state2;
    state2 = -b * x - (1 - 2 * b) * y;
    return y;
  }
};
inline double sigmoid(double t, double center, double scale) {
  return 1 / (1 + std::exp((center - t) / scale));
}
inline double bump(double t, double center, double sigma) {
  double d = (t - center) / sigma;
  return std::exp(-.5 * d * d);
}
} // namespace meow_detail
// One voiced arch with a tightening onset, open vowel and nasal release.
// All gestures are continuous functions of seconds. The base gesture varies
// with seed, register, timing, resonances, breath and cycle perturbations.
inline std::vector<double> meow(int sr, unsigned seed, double tune = 1,
                                double duration = 1, double colour = 1,
                                double air = 1, double motion = 1,
                                int shape = -1, double character = 0) {
  using namespace meow_detail;
  if (sr < 16000 || sr > 384000)
    return {};
  std::vector<double> out(std::lround(.932 * sr * duration));
  std::uint32_t rng = seed;
  auto noise = [&]() {
    rng = 1664525u * rng + 1013904223u;
    return rng / 2147483648. - 1;
  };
  Resonator nose, vowel, palate, upper, ring;
  double phase = 0, jitter = 0, shimmer = 0, drift = 0, gain = 0, lp = 0;
  for (std::size_t i = 0; i < out.size(); ++i) {
    const double t = double(i) / sr / duration;
    // Jaw opening lags the initial increase in lung pressure.
    double jaw = sigmoid(t, .329, .034) * (1 - sigmoid(t, .728, .022));
    double pressure = (.204 + .796 * sigmoid(t, .277, .027)) *
                      (1 - .385 * sigmoid(t, .74, .022));
    double p = pressure *
               (1 - .295 * bump(t, .334, .071) + .025 * bump(t, .622, .048) +
                .66 * bump(t, .86, .014) + .41 * bump(t, .061, .011)) *
               sigmoid(t, .045, .005) * (1 - sigmoid(t, .871, .007));
    drift += (noise() - drift) * 350 / sr;
    // High tension during constriction, then a pitch break at release.
    double pitch = 570 + 110 * sigmoid(t, .064, .018) +
                   70 * bump(t, .256, .025) - 78 * sigmoid(t, .335, .025) -
                   49 * sigmoid(t, .565, .051) - 126 * sigmoid(t, .854, .009);
    pitch *= 1 + .009 * std::sin(2 * pi * (9 * t + 4 * t * t)) +
             .013 * std::sin(2 * pi * 26 * t + .53) + .087 * drift +
             .012 * motion * jitter;
    // Phrase-level gestures. Preserve the calibrated arch at character zero.
    if (shape >= 0) {
      double u = t / .932;
      jaw *= 1 - .14 * std::abs(character);
      pitch *= 1 + .055 * character * std::sin(pi * u);
      switch (shape) {
      case 1: // end with increasing fold tension
        pitch = pitch * (.83 + .11 * u) + 330 * sigmoid(t, .657, .102);
        jaw *= .88;
        p *= .67 + .74 * u;
        break;
      case 2:
        pitch *= 1.19 - .46 * u;
        p *= 1.18 - .68 * u;
        break;
      case 3:
        pitch *= .93 + .12 * std::sin(pi * u);
        break;
      case 4:
        jaw *= .24;
        p *= 1 + .12 * std::sin(2 * pi * 17 * t);
        break;
      case 5: {
        const double trill = std::sin(2 * pi * (18 * t + 3 * t * t));
        pitch *= .88 + .23 * u + .043 * trill;
        p *= .82 + .18 * trill;
        break;
      }
      case 6:
        pitch *= .96 + .12 * std::sin(2 * pi * u);
        break;
      case 7:
        pitch *= .87 + .22 * std::sin(pi * u) - .14 * u;
        break;
      }
    }
    phase += pitch * tune / sr;
    if (phase >= 1) {
      phase -= 1;
      jitter = noise();
      shimmer = noise();
    }
    // Differentiate the opening half-cosine and faster closing quarter-cosine.
    double rise = .44 + .04 * (1 - jaw), fall = .18 - .041 * jaw;
    double drive =
        phase < rise ? .5 * std::sin(pi * phase / rise)
        : phase < rise + fall
            ? -.25 * rise / fall * std::sin(.5 * pi * (phase - rise) / fall)
            : 0.;
    drive = drive * (1 + .071 * shimmer) +
            (.025 + .08 * bump(t, .286, .024) + .095 * sigmoid(t, .82, .022)) *
                noise() * air;
    lp += (drive - lp) * (1 - std::exp(-2 * pi * 2900 / sr));
    drive = lp;
    // Parallel paths exchange prominence as the jaw opens and closes.
    double y = (.69 - .65 * jaw + .35 * sigmoid(t, .77, .028) +
                .45 * bump(t, .255, .026)) *
                   nose.tick(drive, 596 + 50 * (1 - jaw), 290, sr / colour) +
               (1.65 - .38 * jaw - .58 * bump(t, .252, .033) -
                .62 * sigmoid(t, .756, .024)) *
                   vowel.tick(drive,
                              1350 - 160 * sigmoid(t, .32, .025) -
                                  95 * sigmoid(t, .58, .047),
                              205, sr / colour) +
               3.2 * jaw * (1 - .47 * sigmoid(t, .61, .018)) *
                   palate.tick(drive, 1920 - 180 * sigmoid(t, .44, .03), 350,
                               sr / colour) +
               .86 * jaw * sigmoid(t, .504, .096) *
                   upper.tick(drive, 2290, 220, sr / colour) +
               1.31 * jaw * ring.tick(drive, 6350, 780, sr / colour);
    out[i] = p * y * std::min({1., t * 100, (out.size() - 1 - i) * 100. / sr});
    gain = std::max(gain, std::abs(out[i]));
  }
  for (auto &x : out)
    x *= .78 / gain;
  return out;
}
} // namespace prototype
