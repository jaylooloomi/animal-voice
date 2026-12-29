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
  double slow = 0, fast = 0;
  for (int j = 0; j < v.count; ++j) {
    const double scale = 1 + .045 * shape + .045 * noise() - .026 * j;
    int n = int(sr * duration * v.length * (1 - .065 * shape + .075 * noise()));
    if (j)
      out.resize(out.size() + int(sr * v.gap * duration * (1 + .125 * noise())),
                 0);
    double phase = 0, wander = 0;
    for (int k = 0; k < n; ++k) {
      const double u = double(k) / n, t = k / sr, bell = std::sin(u * tau / 2);
      wander += .009 * (noise() - wander);
      const double vibrato = std::sin(tau * t * (12 + take) + 4 * u);
      const double hz =
          v.hz * pitch * scale *
          (1 + (v.end - 1) * u + (.19 + .06 * shape) * bell) *
          (1 + drift * (.18 * vibrato + .65 * wander) + .002 * noise());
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
          a = (.24 + 2 * band(720 + 480 * bell, 185) +
               1.7 * band(2240 - 440 * u, 330) + band(3460, 380)) /
              std::sqrt(h);
        else if (animal == 0 || animal == 4)
          a = (.19 + band(480 + 230 * bell, 140) +
               .72 * band(1560 + 270 * u, 350)) /
              h;
        else if (h > 1)
          a *= color * (animal == 3 ? .37 : 1.12);
        voiced += a * std::sin(h * phase + .11 * h * h);
      }
      const double white = noise();
      slow += .048 * color * (white - slow);
      fast += (animal == 4 ? .28 : .52) * color * (white - fast);
      const double rustle = (fast - slow) * (1 + .35 * std::sin(phase));
      double env = std::pow(bell, animal == 3 ? .85 : .53) *
                   std::exp(-u * (animal == 2 ? 1.8 : .53));
      if (type == 4 || type == 9)
        env *= .78 + .22 * std::sin(tau * t * (27 + shape));
      if (animal == 0 && type == 4)
        env *= std::exp(-6 * u);
      out.push_back(
          float(env * std::pow(.907, j) * ((1 - mix) * voiced + mix * rustle)));
    }
  }
}
} // namespace companions
