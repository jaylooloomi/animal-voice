#pragma once
#include "engine.h"

namespace animal {
namespace design {
// All contours below are hand-authored. Values are design parameters, not
// measurements of individual animals. Pitch knots are fractions of base Hz.
struct Call {
  const char *name;
  double base, seconds;
  int repeats;
  double pause;
  std::array<double, 5> contour;
  double vibrato, depth, roughness;
};
inline constexpr Call cats[] = {
    {"arch", 420, .78, 1, 0, {.78, 1.1, 1.22, 1, .65}, 6, .021, .04},
    {"question", 475, .48, 1, 0, {.85, .95, 1, 1.22, 1.36}, 8, .014, .02},
    {"fall", 530, .65, 1, 0, {1.13, 1.08, .94, .77, .62}, 5, .017, .09},
    {"double", 495, .28, 2, .12, {.84, 1.1, 1.18, 1.02, .88}, 9, .018, .06},
    {"murmur", 270, .42, 1, 0, {.96, 1.01, 1.06, .95, .88}, 17, .029, .13},
    {"trill", 370, .58, 1, 0, {.8, 1, 1.15, 1.12, 1.2}, 24, .053, .15},
    {"peep", 760, .24, 2, .21, {.95, 1.18, 1.21, 1.09, .96}, 12, .027, .04},
    {"drawl", 335, 1.35, 1, 0, {.74, 1.16, 1.11, 1.05, .55}, 7, .045, .14},
    {"purr", 25, 1.24, 2, .045, {.98, 1, 1.02, 1, .95}, 3, .012, .08},
    {"rasp", 157, .81, 1, 0, {1.13, 1.02, .92, .86, .72}, 16, .034, .36}};
inline constexpr Call birds[] = {
    {"upsweep", 2650, .16, 3, .12, {.69, .81, 1, 1.23, 1.39}, 23, .008, .01},
    {"downsweep", 3500, .24, 2, .17, {1.32, 1.21, 1, .9, .68}, 19, .011, .03},
    {"whistle", 1780, .61, 1, 0, {.94, 1, 1.03, 1, .92}, 7, .012, .01},
    {"ring", 3100, .11, 6, .065, {.97, 1.04, 1.07, 1.04, .98}, 21, .019, .02},
    {"warble", 2220, .74, 2, .15, {.92, 1.14, .92, 1.21, .79}, 10, .053, .024},
    {"coo", 490, .52, 3, .21, {.91, 1, 1, .93, .81}, 5, .012, .06},
    {"chatter", 4240, .073, 8, .051, {1, 1.12, 1.03, .99, .89}, 28, .022, .07},
    {"hook", 2880, .29, 2, .19, {1.2, .9, .84, 1.03, 1.32}, 16, .016, .04},
    {"flutter", 3900, .52, 1, 0, {.71, .95, 1.25, 1.04, .86}, 27, .024, .02},
    {"caw", 615, .4, 2, .24, {.84, 1.09, 1.15, 1.04, .74}, 33, .041, .33}};
inline double resonance(double f, double centre, double width) {
  double t = (f - centre) / width;
  return 1 / (1 + t * t);
}
inline Model make(const Call &c, int type, int variant, bool bird) {
  Model m;
  int count = type * 5 + variant + 1;
  m.id = std::string(bird ? "avian" : "feline") + (count < 10 ? "0" : "") +
         std::to_string(count);
  m.source = c.name;
  double tone = 1 + .085 * (variant - 2);
  double step = double(hop) / rate;
  int frames = int(std::round(c.seconds * (1 + .07 * (variant - 2)) / step));
  m.hz = int(c.base * tone + .5);
  for (int r = 0; r < c.repeats; r++) {
    double angle = 0, last = 0;
    for (int j = 0; j <= frames; j++) {
      double t = double(j) / frames;
      int segment = std::min(3, int(4 * t));
      double v = 4 * t - segment;
      double smooth = v * v * (3 - 2 * v);
      double contour =
          c.contour[segment] * (1 - smooth) + c.contour[segment + 1] * smooth;
      double wave = std::sin(tau * c.vibrato * j * step + .37 * variant);
      double frequency = c.base * tone * contour *
                         (1 + c.depth * wave + .034 * std::sin(2.3 * r) +
                          .024 * (variant - 2) * (t - .5));
      if (j)
        angle =
            std::remainder(angle + tau * .5 * (frequency + last) * step, tau);
      last = frequency;
      double open = std::pow(std::max(0., std::sin(t * tau * .5)), 1.6);
      double energy = std::min({1., t * 9, (1 - t) * 5}) * (1 - .16 * t) *
                      (1 + .07 * std::sin(tau * t * 2.2 + r));
      if (type == 8 && bird)
        energy *= .58 + .42 * wave;
      if (type == 5 && !bird)
        energy *= .74 + .26 * wave;
      if (type == 8 && !bird)
        energy *= .79 + .21 * std::sin(tau * t);
      if (type == 9)
        energy *= .7 + .3 * wave;
      Frame f;
      double sum = 0;
      for (int k = 1; k <= 18; k++) {
        double hz = k * frequency;
        if (hz > 11000)
          break;
        double amp;
        if (bird && type != 9) {
          amp = std::pow(type == 5 ? .28 : .105, k - 1);
          if (amp < .0005)
            break;
        } else if (!bird && type == 8) {
          amp = std::exp(-k / 7.) * (.3 + resonance(hz, 115, 70));
        } else {
          double aperture = (type == 4 ? .24 : 1.) * open;
          double scale = bird ? 1.4 : 1 + .035 * (variant - 2);
          amp =
              (.09 + 1.2 * resonance(hz, (610 + 620 * aperture) * scale, 220) +
               .8 * resonance(hz, (2380 - 450 * aperture) * scale, 310) +
               .48 * resonance(hz, 3550 * scale, 425)) /
              std::sqrt(double(k));
        }
        f.p[f.n++] = {hz, amp, std::remainder(k * angle + .06 * k * k, tau)};
        sum += amp * amp;
      }
      double norm = energy / std::sqrt(sum);
      for (int k = 0; k < f.n; k++)
        f.p[k].amp *= norm;
      double air = energy * c.roughness;
      f.noise = {air * .38, air, air * .58};
      m.frames.push_back(f);
    }
    if (r + 1 < c.repeats)
      m.frames.resize(m.frames.size() + size_t(c.pause / step));
  }
  m.frames.emplace_back();
  m.gain = .105;
  return m;
}
} // namespace design
inline std::vector<Model> proceduralBank() {
  std::vector<Model> bank;
  for (bool bird : {false, true})
    for (int type = 0; type < 10; type++)
      for (int i = 0; i < 5; i++)
        bank.push_back(design::make(
            bird ? design::birds[type] : design::cats[type], type, i, bird));
  return bank;
}
} // namespace animal
