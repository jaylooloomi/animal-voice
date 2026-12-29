#pragma once
#include <algorithm>
#include <cmath>
#include <cstdint>
#include <vector>

// Independent 48 kHz procedural voices for the web expansion bank.
// Fundamental (Hz), seconds per syllable, syllables, gap, final pitch ratio,
// noise fraction. Ten contour families per animal, five articulations each.
namespace companions {
struct Voice {
  double hz, length;
  int count;
  double gap, end, noise;
};
constexpr Voice calls[][10] = {{{210, .14, 1, 0, .75, .3},
                                {270, .1, 2, .12, .88, .24},
                                {150, .39, 1, 0, .65, .33},
                                {350, .12, 3, .08, 1.24, .2},
                                {120, .045, 7, .032, .93, .88},
                                {190, .17, 2, .24, .8, .76},
                                {190, .31, 1, 0, 1.35, .6},
                                {310, .09, 4, .055, .72, .36},
                                {145, .53, 1, 0, .89, .24},
                                {465, .16, 1, 0, 1.67, .14}},
                               {{3200, .095, 1, 0, 1.31, .08},
                                {3950, .089, 2, .08, .72, .06},
                                {2550, .23, 1, 0, 1.15, .14},
                                {4400, .047, 5, .047, .84, .09},
                                {2180, .16, 2, .17, 1.47, .2},
                                {1580, .25, 1, 0, .6, .46},
                                {3100, .12, 3, .085, 1.26, .09},
                                {1100, .053, 6, .028, .84, .6},
                                {4200, .24, 1, 0, .58, .11},
                                {1960, .34, 1, 0, 1.6, .14}},
                               {{325, .32, 1, 0, .56, .22},
                                {350, .24, 2, .095, .64, .19},
                                {290, .23, 4, .13, .65, .21},
                                {430, .12, 3, .077, .71, .11},
                                {218, .43, 1, 0, .54, .34},
                                {1640, .13, 2, .16, .79, .04},
                                {400, .19, 5, .099, .75, .2},
                                {260, .14, 2, .04, .53, .43},
                                {470, .35, 1, 0, 1.24, .1},
                                {280, .52, 1, 0, .46, .29}},
                               {{3100, .13, 1, 0, .72, .04},
                                {2850, .115, 2, .107, 1.15, .04},
                                {3500, .1, 3, .07, .62, .055},
                                {2950, .071, 6, .068, 1.23, .032},
                                {2700, .31, 1, 0, .68, .09},
                                {2250, .17, 2, .17, 1.46, .06},
                                {3620, .051, 4, .034, .7, .04},
                                {2400, .25, 1, 0, 1.25, .12},
                                {3300, .2, 3, .14, .81, .07},
                                {2050, .32, 1, 0, .58, .16}},
                               {{210, .18, 1, 0, .7, .92},
                                {190, .21, 2, .16, .84, .87},
                                {260, .12, 4, .071, .94, .95},
                                {180, .36, 1, 0, .64, .76},
                                {136, .55, 1, 0, .72, .46},
                                {540, .12, 2, .15, 1.46, .17},
                                {105, .043, 5, .061, .7, .84},
                                {350, .3, 1, 0, 1.47, .93},
                                {210, .15, 3, .16, .61, .63},
                                {125, .65, 1, 0, .87, .72}}};

inline void render(std::vector<float> &out, int index, double pitch,
                   double duration, double color, double air, double drift,
                   int seed) {
  const int animal = index / 50, type = index / 5 % 10, take = index % 5;
  const Voice v = calls[animal][type];
  uint32_t state = uint32_t(seed) + 7919u * index;
  auto noise = [&]() {
    state = 1664525u * state + 1013904223u;
    return state / 2147483648. - 1.;
  };
  constexpr double tau = 6.283185307179586, sr = 48000.;
  const double shape = take - 2,
               mix = std::min(.99, v.noise * (.76 + 1.4 * air));
  // Mouse-like whistles and chick calls use a lighter, narrow-band source.
  // The two dry contact sounds use pairs of damped transients instead.
  const bool click = (animal == 0 && type == 4) || (animal == 1 && type == 7) ||
                     (animal == 4 && type == 6);
  const bool whistle = animal == 1 || animal == 3 || (animal == 2 && type == 5);
  const bool reed = animal == 2 && !whistle;
  double slow = 0, fast = 0, mid = 0;
  const double registerOffset = .025 * noise();
  for (int j = 0; j < v.count; ++j) {
    const double scale = 1 + .045 * shape + .045 * noise() - .026 * j;
    int n = int(sr * duration * v.length * (1 - .065 * shape + .075 * noise()));
    if (j)
      out.resize(out.size() + int(sr * v.gap * duration * (1 + .125 * noise())),
                 0);
    const double phrase = v.count == 1 ? .5 : double(j) / (v.count - 1);
    const double pitchStep = (reed      ? -.12
                              : whistle ? .07
                                        : -.04) *
                             (phrase - .5);
    const double onset = .085 + .05 * noise(), roughRate = 27 + 6 * noise();
    const double seconds = n / sr, ampStep = 1 + .1 * noise();
    double phase = 0, wander = 0;
    for (int k = 0; k < n; ++k) {
      const double u = double(k) / n, t = k / sr, bell = std::sin(u * tau / 2);
      wander += .009 * (noise() - wander);
      const double vibrato = std::sin(tau * t * (12 + take) + 4 * u);
      double hz = v.hz * pitch * scale *
                  (1 + (v.end - 1) * u + (.19 + .06 * shape) * bell) *
                  (1 + drift * (.18 * vibrato + .65 * wander) + .002 * noise());
      // Beak opening and breath pressure evolve independently of the base
      // contour.
      if (whistle) {
        const double glide = animal == 3 ? .22 : .12;
        hz *= 1 + glide * std::sin(tau * u) * bell - .09 * std::exp(-40 * u) +
              (.006 + .02 * drift) * std::sin(tau * t * (43 + 7 * shape));
      } else if (reed) {
        hz *= 1 - .15 * std::exp(-21 * u) - .07 * u +
              .027 * std::sin(tau * t * roughRate);
      } else {
        hz *= 1 + .03 * std::sin(tau * t * roughRate) + .16 * wander;
      }
      hz *= 1 + pitchStep + registerOffset;
      // Keep the low snorts distinct from tooth clicks and high calls.
      if (animal == 0 && !click && type != 9)
        hz *= .80;
      if (animal == 1 && !click && type != 5)
        hz *= 1.24;
      if (animal == 3)
        hz *= v.hz >= 3300 ? .91 : 1.06;
      phase += tau * hz / sr;
      double voiced = 0;
      const int harmonics = animal == 2                  ? 34
                            : animal == 1 || animal == 3 ? 4
                                                         : 14;
      for (int h = 1; h <= harmonics && h * hz < 20700; ++h) {
        const double f = h * hz / color;
        auto band = [&](double center, double width) {
          const double x = (f - center) / width;
          return 1 / (1 + x * x);
        };
        double a = 1. / (h * h);
        if (animal == 2 && type != 5)
          a = (.24 + 1.24 * band(720 + 480 * bell, 185) +
               2.65 * band(1990 - 260 * u, 290) + .43 * band(3460, 380)) /
              std::sqrt(h);
        else if (animal == 0 && !click)
          a = (.23 + band(225 + 110 * bell, 130) + .21 * band(1250, 300)) / h;
        else if (animal == 1 && !click)
          a = (.43 + 1.69 * band(8360 + 450 * bell, 1200)) / std::sqrt(h);
        else if (animal == 4)
          a = (.19 + band(480 + 230 * bell, 140) +
               .72 * band(1560 + 270 * u, 350)) /
              h;
        else if (h > 1)
          a *= color * (animal == 3 ? .37 : 1.12);
        voiced += a * std::sin(h * phase + .11 * h * h);
      }
      const double white = noise();
      slow += (animal == 4 ? .018 : .048) * color * (white - slow);
      fast += (animal == 4 ? .19 : .52) * color * (white - fast);
      mid += (animal == 4 ? .084 : .11) * color * (white - mid);
      const double grain =
          std::sin(tau * t * roughRate + 2 * std::sin(tau * t * 6));
      double rustle = (fast - slow) * (1 + .35 * std::sin(phase));
      if (animal == 4) {
        // Nasal huffs have a turbulent leading edge and a darker decaying tail.
        rustle = (mid - slow) * (1.6 + .62 * grain) +
                 (fast - mid) * std::exp(-7 * u);
        voiced *= .64 + .31 * grain;
      } else if (animal == 0) {
        rustle = .65 * (mid - slow) + .12 * (fast - mid);
        voiced *= .81 + .18 * grain + .11 * std::sin(.5 * phase);
      } else if (reed) {
        voiced *= .85 + .2 * std::sin(.5 * phase) + .09 * grain;
        rustle *= .43 + .6 * std::exp(-9 * u);
      } else {
        rustle *= .11 + .68 * std::exp(-22 * u) + .37 * std::pow(u, 5);
        voiced += .063 * bell * std::sin(phase * (animal == 3 ? 1.51 : 1.92));
      }
      double env;
      if (click) {
        const double hit = t - .36 * seconds;
        const double strike =
            std::exp(-t * 330) + (hit < 0 ? 0 : .48 * std::exp(-hit * 440));
        voiced = strike * (std::sin(tau * t * 1830 * color) +
                           .4 * std::sin(tau * t * 3310 * color));
        rustle = white * strike;
        env = std::min(1., t * 2400) * std::min(1., (seconds - t) * 1200);
      } else {
        const double attack = reed          ? .045
                              : whistle     ? onset
                              : animal == 4 ? .065
                                            : .13;
        env = (1 - std::exp(-3 * u / attack)) *
              std::pow(1 - u, reed ? 1.45 : .63) *
              (1 + .28 * bell + .08 * grain * (whistle ? .18 : 1.));
        if (whistle)
          env *= std::pow(bell, .48);
        if (animal == 4)
          env *= .67 + .33 * std::exp(-10 * u);
        if (type == 4 || type == 9)
          env *= .8 + .2 * grain;
      }
      env *= ampStep * std::min(1., (n - 1 - k) / 72.);
      out.push_back(
          float(env * std::pow(.907, j) * ((1 - mix) * voiced + mix * rustle)));
    }
  }
}
} // namespace companions
