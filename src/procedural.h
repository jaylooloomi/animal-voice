#pragma once
#include "field_bank.h"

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
inline constexpr Call pets[] = {
    {"單啾", 2050, .14, 1, 0, {0.8, 1.28, 1.18, 0.99, 0.71}, 23, 0.02, 0.05},
    {"雙啾", 1880, .12, 2, .12, {0.92, 1.13, 1.24, 0.94, 0.8}, 21, 0.03, 0.07},
    {"清脆短鳴", 2520, .095, 3, .16, {0.96, 1.33, 1.08, 0.89, 0.72}, 30, 0.02, 0.04},
    {"上揚哨", 1670, .26, 1, 0, {0.69, 0.8, 0.97, 1.28, 1.36}, 12, 0.02, 0.02},
    {"下彎哨", 2360, .21, 2, .22, {1.26, 1.07, 0.9, 0.73, 0.84}, 17, 0.02, 0.03},
    {"跳音", 1430, .105, 4, .07, {1.04, 1.49, 1.13, 0.95, 0.73}, 26, 0.05, 0.09},
    {"低啾", 1110, .19, 2, .19, {0.97, 1.27, 1.06, 1.0, 0.83}, 25, 0.03, 0.12},
    {"短轉音", 1920, .32, 2, .08, {0.78, 1.3, 0.84, 1.17, 0.69}, 19, 0.06, 0.05},
    {"顫鳴", 2140, .44, 1, 0, {0.9, 1.12, 1.09, 0.98, 0.74}, 31, 0.07, 0.06},
    {"快速碎鳴", 1760, .08, 7, .045, {0.71, 1.21, 1.14, 0.83, 0.69}, 34, 0.04, 0.14},
    {"虎皮鸚鵡・短啾", 2980, .11, 2, .14, {0.75, 1.24, 1.12, 0.87, 0.65}, 32, 0.04, 0.08},
    {"虎皮鸚鵡・碎語", 1980, .082, 8, .037, {1.23, 0.78, 1.36, 1.01, 0.74}, 39, 0.08, 0.14},
    {"虎皮鸚鵡・轉音", 2410, .25, 3, .09, {0.82, 1.27, 0.69, 1.18, 0.71}, 21, 0.08, 0.06},
    {"虎皮鸚鵡・連啾", 3220, .094, 5, .12, {0.98, 1.19, 1.05, 0.87, 0.75}, 34, 0.04, 0.07},
    {"虎皮鸚鵡・沙鳴", 1650, .36, 2, .14, {0.85, 1.19, 0.96, 1.06, 0.69}, 49, 0.1, 0.39},
    {"玄鳳鸚鵡・上哨", 1920, .37, 2, .27, {0.59, 0.83, 1.22, 1.31, 1.19}, 11, 0.02, 0.03},
    {"玄鳳鸚鵡・長哨", 2140, .63, 1, 0, {0.78, 1.02, 1.09, 1.0, 0.83}, 8, 0.02, 0.02},
    {"玄鳳鸚鵡・回旋", 1730, .44, 2, .17, {1.21, 0.81, 0.74, 1.18, 1.39}, 13, 0.03, 0.05},
    {"玄鳳鸚鵡・顫哨", 2320, .47, 1, 0, {0.68, 0.95, 1.17, 1.06, 0.88}, 24, 0.06, 0.05},
    {"玄鳳鸚鵡・粗叫", 1060, .31, 3, .22, {0.76, 1.16, 1.24, 1.12, 0.74}, 36, 0.07, 0.32},
};
inline constexpr const char *ids[] = {"dog","java","capy","parrot","guinea"};
inline double resonance(double f, double centre, double width) {
  double t = (f - centre) / width;
  return 1 / (1 + t * t);
}
inline Model make(const Call &c, int type, int variant, bool bird, int pet = -1) {
  Model m;
  int count = type * 5 + variant + 1;
  m.id = std::string(pet >= 0 ? ids[pet] : bird ? "avian" : "feline") + (count < 10 ? "0" : "") +
         std::to_string(count);
  m.source = c.name;
  double tone = 1 + .085 * (variant - 2);
  // Use smaller pitch steps for high whistles, retaining the duration spread.
  const double narrow = 1 + .044 * (variant - 2);
  if (pet == 1)
    tone = narrow * (type == 6 ? 2470. : 2820.) / c.base;
  if (pet < 0 && bird && type == 2)
    tone = narrow * 1.19;
  if (pet == 3 && bird)
    tone = narrow * (type < 5 ? 3190. : 2790.) / c.base;
  if (pet == 3 && type == 0)
    tone = 1 + .085 * (variant - 2);
  if (pet == 3 && type == 9)
    tone *= 1.25;
  double step = double(hop) / rate;
  int nominal = int(std::round(c.seconds * (1 + .07 * (variant - 2)) / step));
  m.hz = int(c.base * tone + .5);
  for (int r = 0; r < c.repeats; r++) {
    // Each syllable has a different duration, attack and pitch drift.
    double accent = std::sin(2.31*r + .65*variant + type);
    int frames = std::max(3, int(std::round(nominal*(1+.064*accent))));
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
      const double seconds = j * step;
      double flutter = std::sin(tau*seconds*(11.4+accent)+r)
                     + .48*std::sin(tau*seconds*37.3+variant);
      frequency *= 1 + (.006 + .031*c.roughness)*flutter + .015*accent*(1-t);
      if (j)
        angle =
            std::remainder(angle + tau * .5 * (frequency + last) * step, tau);
      last = frequency;
      double open = std::pow(std::max(0., std::sin(t * tau * .5)), 1.6);
      double energy = std::min({1., t * 9, (1 - t) * 5}) * (1 - .16 * t) *
                      (1 + .07 * std::sin(tau * t * 2.2 + r));
      if (pet >= 0) {
        energy *= .91 + .09 * std::cos(r * 2.4 + t * 3);
      } else if (type == 8 && bird)
        energy *= .58 + .42 * wave;
      if (pet < 0 && type == 5 && !bird)
        energy *= .74 + .26 * wave;
      if (pet < 0 && type == 8 && !bird)
        energy *= .79 + .21 * std::sin(tau * t);
      if (type == 9)
        energy *= .7 + .3 * wave;
      energy *= (1+.055*flutter)*(1+.08*accent);
      Frame f;
      double sum = 0;
      for (int k = 1; k <= 18; k++) {
        double hz = k * frequency;
        if (hz > 11000)
          break;
        double amp;
        if (pet >= 0) {
          if (bird) {
            double roll = pet == 1 ? .16 : pet == 3 && type < 5 ? .34 : .14;
            amp = std::pow(roll + .25*c.roughness, k-1);
          } else {
            const double size = 1.8;
            amp = (.14 + resonance(hz, size*(490+355*open), 185)
                       + .66*resonance(hz, size*(1770-290*t), 330)
                       + .32*resonance(hz, size*2850, 410))/std::sqrt(double(k));
          }
        } else if (bird && type != 9) {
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
        // Shape the moving formant separately from the fundamental.
        if (pet == 3 && type == 9)
          amp *= .2 + resonance(hz, 2900, 580);
        amp *= 1 + .09*std::sin(.77*k + seconds*31 + accent);
        f.p[f.n++] = {hz, amp, std::remainder(k * angle + .06 * k * k, tau)};
        sum += amp * amp;
      }
      double norm = energy / std::sqrt(sum);
      for (int k = 0; k < f.n; k++)
        f.p[k].amp *= norm;
      double air = energy * c.roughness;
      if (pet == 1 || pet == 3) air += .075*energy*(1-t);
      f.noise = {air * .38, air, air * .58};
      m.frames.push_back(f);
    }
    if (r + 1 < c.repeats)
      m.frames.resize(m.frames.size() + size_t(c.pause * (1-.135*accent) / step));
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
  for (int pet = 0; pet < 5; ++pet)
    for (int type = 0; type < 10; ++type) {
      if(pet==0 || pet==2 || pet==4){
        fieldVariants(bank,(pet/2)*10+type,design::ids[pet],type);
        continue;
      }
      const auto &call = design::pets[(pet/2)*10+type];
      bool whistle = pet == 1 || (pet == 3 && type != 4 && type != 9);
      for (int i = 0; i < 5; ++i)
        bank.push_back(design::make(call, type, i, whistle, pet));
    }
  return bank;
}
} // namespace animal
