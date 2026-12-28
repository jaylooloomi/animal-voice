#pragma once
#include "engine.h"
#include "articulation.h"
#include "meow.h"
#include "bark.h"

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
    {"短吠", 270, .21, 1, 0, {0.9, 1.35, 1.09, 0.78, 0.52}, 38, 0.06, 0.4},
    {"雙吠", 340, .18, 2, .17, {0.87, 1.22, 1.03, 0.8, 0.62}, 35, 0.05, 0.32},
    {"低沉吠", 158, .32, 1, 0, {0.85, 1.28, 0.98, 0.74, 0.63}, 31, 0.08, 0.56},
    {"連吠", 385, .16, 4, .16, {0.9, 1.26, 1.15, 0.89, 0.71}, 44, 0.06, 0.32},
    {"低吼", 95, 1.3, 1, 0, {0.94, 1.02, 1.17, 0.99, 0.78}, 28, 0.09, 0.68},
    {"嗚咽", 670, .63, 2, .15, {0.78, 1.06, 1.22, 1.15, 0.91}, 11, 0.04, 0.06},
    {"長嚎", 370, 2.1, 1, 0, {0.63, 0.99, 1.1, 1.06, 0.69}, 6, 0.02, 0.08},
    {"尖叫", 790, .28, 1, 0, {0.7, 1.33, 1.17, 0.9, 0.65}, 13, 0.03, 0.12},
    {"輕吠", 230, .14, 2, .34, {1.1, 1.2, 0.94, 0.79, 0.66}, 32, 0.04, 0.52},
    {"吠轉嚎", 348, 1.15, 1, 0, {1.02, 0.78, 1.14, 1.19, 0.85}, 9, 0.03, 0.19},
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
    {"輕哨", 2400, .21, 1, 0, {0.75, 1.11, 1.05, 0.86, 0.67}, 14, 0.02, 0.05},
    {"雙哨", 2230, .18, 2, .16, {0.84, 1.03, 1.28, 1.17, 0.87}, 16, 0.03, 0.07},
    {"細啾", 2950, .105, 3, .12, {0.93, 1.18, 1.02, 0.89, 0.78}, 26, 0.03, 0.06},
    {"低咕", 143, .29, 2, .13, {0.94, 1.05, 1.01, 0.87, 0.75}, 29, 0.05, 0.37},
    {"短吠", 490, .19, 1, 0, {0.91, 1.31, 1.06, 0.78, 0.56}, 42, 0.06, 0.48},
    {"低鳴", 115, .78, 1, 0, {0.91, 1.1, 0.97, 1.07, 0.81}, 25, 0.06, 0.42},
    {"鼻音", 325, .32, 2, .19, {0.94, 1.02, 1.11, 0.92, 0.72}, 13, 0.03, 0.29},
    {"長哨", 1980, .61, 1, 0, {0.63, 0.97, 1.26, 1.11, 0.84}, 10, 0.02, 0.04},
    {"脈衝低鳴", 174, .118, 5, .055, {1.09, 1.07, 0.98, 0.87, 0.78}, 30, 0.04, 0.32},
    {"粗啞短叫", 281, .27, 2, .26, {0.8, 1.19, 0.94, 0.86, 0.59}, 38, 0.08, 0.58},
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
    {"長咻", 1190, .59, 2, .23, {0.44, 0.88, 1.37, 1.52, 1.16}, 14, 0.03, 0.12},
    {"短咻", 1380, .27, 3, .16, {0.58, 0.86, 1.4, 1.33, 0.92}, 18, 0.04, 0.09},
    {"低咕嚕", 179, .91, 1, 0, {0.97, 1.04, 1.0, 0.95, 0.81}, 24, 0.04, 0.24},
    {"碎咕", 372, .13, 6, .07, {0.91, 1.13, 1.09, 0.89, 0.71}, 29, 0.04, 0.19},
    {"輕哼", 409, .23, 2, .19, {0.88, 1.11, 1.04, 0.97, 0.78}, 15, 0.03, 0.14},
    {"上揚吱聲", 872, .38, 1, 0, {0.63, 0.95, 1.26, 1.62, 1.57}, 17, 0.04, 0.12},
    {"雙吱", 1260, .19, 2, .105, {0.77, 1.34, 1.19, 0.92, 0.79}, 21, 0.03, 0.1},
    {"顫叫", 720, .68, 1, 0, {0.9, 1.16, 1.07, 1.15, 0.82}, 27, 0.07, 0.17},
    {"低隆聲", 118, 1.17, 1, 0, {1.02, 1.06, 1.01, 0.98, 0.88}, 21, 0.05, 0.33},
    {"急促啾聲", 2220, .105, 6, .076, {0.78, 1.23, 1.12, 0.94, 0.73}, 32, 0.03, 0.09},
};
inline constexpr const char *ids[] = {"dog","java","capy","parrot","guinea"};
inline double resonance(double f, double centre, double width) {
  double t = (f - centre) / width;
  return 1 / (1 + t * t);
}
inline Model make(const Call &c, int type, int variant, bool bird, int pet = -1, int audition = -1) {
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
  if (pet == 2 && bird)
    tone = narrow * (type == 7 ? 2740. : 3060.) / c.base;
  if (pet == 2 && type == 1)
    tone = (1 + .025*(variant-2))*2710. / c.base;
  if (pet < 0 && bird && type == 2)
    tone = narrow * 1.19;
  if (pet == 3 && bird)
    tone = narrow * (type < 5 ? 3190. : 2790.) / c.base;
  if (pet == 3 && type == 0)
    tone = 1 + .085 * (variant - 2);
  if (pet == 3 && type == 9)
    tone *= 1.25;
  if (pet == 4 && type < 2)
    tone = narrow * (type == 0 ? 1880. : 2120.) / c.base;
  if (pet == 4 && type == 5)
    tone *= 1.14;
  // Per-call register, spectral tilt, air level and syllable decay.
  struct Trim { double pitch, tilt, air, decay; };
  static constexpr Trim trims[] = {
    {1, 0, 1, 0},
    {0.9, 0, 1, 0},
    {1.1, 0, 1, 0},
    {1, -.32, .55, 0},
    {1, .27, 1.5, 0},
    {1, 0, 1, 1.6},
    {1, 0, 1, -1},
    {1, 0, .35, 0},
    {1, 0, 1.9, 0},
    {0.94, -.22, .65, 1.3},
    {1.06, .18, 1.25, 1.2},
  };
  static constexpr unsigned char setting[70][5] = {
    // feline
    {6, 8, 4, 6, 6},
    {6, 8, 4, 4, 4},
    {6, 4, 4, 5, 9},
    {10, 4, 3, 9, 6},
    {6, 6, 6, 1, 6},
    {6, 1, 4, 2, 6},
    {3, 4, 4, 0, 3},
    {3, 4, 4, 3, 3},
    {4, 2, 4, 4, 4},
    {4, 4, 6, 4, 4},
    // avian
    {6, 3, 1, 2, 10},
    {4, 2, 6, 1, 1},
    {10, 10, 10, 5, 5},
    {6, 3, 6, 3, 1},
    {3, 3, 5, 6, 8},
    {2, 2, 2, 4, 4},
    {8, 6, 6, 8, 8},
    {4, 9, 6, 3, 10},
    {6, 9, 6, 6, 1},
    {2, 6, 1, 4, 2},
    // dog
    {2, 2, 4, 4, 4},
    {4, 4, 4, 4, 4},
    {1, 3, 1, 2, 2},
    {4, 4, 2, 4, 4},
    {3, 3, 1, 3, 3},
    {3, 1, 1, 9, 9},
    {10, 9, 9, 9, 9},
    {2, 10, 10, 4, 4},
    {2, 4, 1, 1, 2},
    {1, 2, 4, 6, 1},
    // java
    {5, 6, 8, 6, 9},
    {8, 5, 9, 6, 6},
    {4, 4, 4, 6, 6},
    {8, 8, 6, 6, 4},
    {5, 9, 4, 4, 4},
    {9, 1, 6, 6, 6},
    {8, 6, 5, 3, 3},
    {6, 6, 1, 6, 6},
    {8, 3, 6, 3, 8},
    {5, 5, 9, 9, 1},
    // capy
    {8, 9, 1, 1, 1},
    {1, 1, 1, 1, 1},
    {9, 9, 1, 1, 1},
    {9, 3, 9, 3, 9},
    {6, 1, 1, 1, 1},
    {8, 8, 2, 8, 5},
    {4, 4, 4, 4, 4},
    {6, 6, 6, 6, 1},
    {10, 10, 5, 9, 1},
    {10, 4, 1, 1, 1},
    // parrot
    {2, 3, 3, 3, 3},
    {3, 6, 6, 3, 3},
    {6, 9, 3, 9, 9},
    {6, 9, 6, 8, 3},
    {2, 2, 2, 5, 2},
    {1, 1, 1, 1, 1},
    {10, 10, 5, 9, 9},
    {6, 2, 2, 6, 6},
    {10, 3, 3, 5, 9},
    {2, 4, 4, 1, 1},
    // guinea
    {4, 6, 6, 1, 1},
    {10, 10, 4, 6, 6},
    {5, 5, 1, 1, 1},
    {6, 6, 1, 1, 6},
    {3, 3, 3, 3, 3},
    {8, 6, 1, 6, 6},
    {4, 4, 4, 2, 6},
    {3, 1, 3, 3, 3},
    {10, 5, 5, 5, 5},
    {2, 3, 9, 1, 1},
  };
  const int family = pet < 0 ? int(bird) : pet + 2;
  const auto trim = (pet == 0 || (pet < 0 && !bird)) ? trims[0] : trims[setting[family * 10 + type][variant]];

  const int slot = family*50 + count-1;
  const auto &gesture = gestures[audition < 0 ? choices[slot] : audition];
  tone *= trim.pitch * gesture.registerScale;
  double step = double(hop) / rate;
  int nominal = int(std::round(c.seconds * gesture.timeScale * (1 + .07 * (variant - 2)) / step));
  m.hz = int(c.base * tone + .5);
  const bool cat=pet<0 && !bird;
  const bool bark=pet==0 && (type<4 || type==8 || type==9);
  const bool trill=(pet==4 && (type==2 || type==8)) || (pet==2 && type==5);
  const bool chatter=pet==3 && type<5;
  // Deterministic microtiming, independent from playback breath noise.
  uint32_t state=0xA341316Cu + 137*type + 563*variant + 7919*(pet+1);
  auto jitter=[&](){
    state=1664525u*state+1013904223u;
    return double(state)/2147483648.-1;
  };
  double instability=0;
  for (int r = 0; r < c.repeats; r++) {
    // Each syllable has a different duration, attack and pitch drift.
    double accent = std::sin(2.31*r + .65*variant + type);
    int frames = std::max(3, int(std::round(nominal*(1+.064*accent+.045*jitter()))));
    double angle = 0, last = 0,sub = 0;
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
      instability=.72*instability+.28*jitter();
      frequency*=1+instability*(.018+.15*c.roughness);
      if (bird) {
        // Chirps change register across a phrase and curl at release.
        frequency*=1+.04*accent*std::sin(tau*t*.5)
                       +.045*std::sin(1.73*r)*(1-t)-.054*std::pow(t,6);
        if(chatter)frequency*=1+.10*std::sin(r*2.39+t*3.8);
      } else if(cat && type!=8) {
        frequency*=1-.065*std::exp(-24*t)-.07*std::pow(t,5);
      } else if(bark) {
        frequency*=1+.16*std::exp(-17*t)-.12*t;
      }
      // Vocal fold inertia smooths the fast modulation of pitched calls.
      // Tension changes pitch excursion independently of the calling register.
      frequency += gesture.bend * (frequency - c.base*tone);
      if (j && ((cat && type != 8) || (pet == 0 && (type == 5 || type == 6)))) {
        double response = cat ? (type == 5 ? .16 : .34) : .21;
        frequency = last + response * (frequency - last);
      }
      if (j)
        angle =
            std::remainder(angle + tau * .5 * (frequency + last) * step, tau);
      if(j)sub=std::remainder(sub+tau*.25*(frequency+last)*step,tau);
      last = frequency;
      double open = std::pow(std::max(0., std::sin(t * tau * .5)), 1.6);
      double energy = std::min({1., t * 9, (1 - t) * 5}) * (1 - .16 * t) *
                      (1 + .07 * std::sin(tau * t * 2.2 + r));
      if (bird) {
        energy*=std::pow(open,.22)*(.92+.12*accent+.09*instability);
        if(chatter) energy*=.8+.2*std::sin(tau*(t*1.6+.37*r));
      }
      if(cat && type!=8) {
        // Mouth opens early; close toward a nasal tail.
        open=std::pow(std::max(0.,std::sin(3.14159265*std::pow(t,.77))),1.45);
        energy*=.70+.48*open+.10*instability;
      }
      if(trill) energy*=.78+.22*std::sin(tau*seconds*(19+2*accent));
      if (pet >= 0) {
        // Bark transients, rhythmic rumbles and individual syllable accents.
        if ((pet == 0 && (type < 4 || type == 8)) || (pet == 2 && type == 4))
          energy *= std::min(2., 27*t) * std::exp(-2.8*t);
        if ((pet == 4 && (type == 2 || type == 8)) ||
            (pet == 2 && type == 5) || (pet == 0 && type == 4))
          energy *= .62 + .38 * wave;
        energy *= .91 + .09 * std::cos(r * 2.4 + t * 3);
      } else if (type == 8 && bird)
        energy *= .58 + .42 * wave;
      if (pet < 0 && type == 5 && !bird)
        energy *= .74 + .26 * wave;
      if (pet < 0 && type == 8 && !bird)
        energy *= .79 + .21 * std::sin(tau * t);
      if (type == 9)
        energy *= .7 + .3 * wave;
      if (cat && type != 8) {
        // Build pressure into the vowel, then let the mouth close.
        energy *= (.35 + .65 * std::min(1., 2.3*t)) * (1. + .18*t);
      }
      if (pet == 0) {
        if (bark && type != 9)
          energy *= (.08 + .92 * std::min(1., t * (type == 3 ? 8. : 3.5)));
        if (type == 4 || type == 6)
          energy *= .32 + .68 * std::min(1., 2.6*t);
        if (type == 7) energy *= std::min(1., 3.6*t);
      }
      energy *= std::exp(trim.decay * (.35-t));
      energy *= (1+.055*flutter)*(1+.08*accent);
      energy *= std::exp(gesture.pressure*(t-.5));
      // Moving vocal tract. Whistles use a narrow beak resonance, voiced
      // mammals have coupled nasal and oral resonances. Evaluate the transfer
      // function at each partial before normalizing the radiated power.
      const double centre = gesture.cavity * (bird ? c.base*tone : cat ?
          (type==8?130.:1050.) : pet==0 ? (type==4?210.:830.) :
          pet==2 ? 590. : (type<2 ? 2350. : 840.));
      const double aperture = centre*(.81+.32*open+.055*instability);
      Frame f;
      if(bird){
        const double spread=chatter?.16:pet==1?.105:.065;
        const double ratio=1.035+.04*std::sin(4*t+r);
        f.grain={std::min(8100.,frequency*ratio),spread,
                 energy*(.105+spread+.21*std::exp(-14*t))};
      }else{
        double centre=cat?700+810*open:pet==4?1780+540*open:610+380*open;
        double level=.07+.72*c.roughness;
        if(cat && type==8){centre=205;level=.24;}
        if(bark)level+=.53*std::exp(-10*t);
        if (pet == 0) {
          if (type == 4) { centre=245; level=.39; }
          else if (type == 2) { centre=520; level=.23; }
          else if (type == 8) { centre=1250; level=.22; }
          else if (type == 0 || type == 1 || type == 7) {
            centre=1300+440*open;
            level+=(type == 7 ? 1.05 : .62)*(1-.5*t);
          }
        }
        if (cat && type != 8) level *= .58;
        f.grain={centre,.36,energy*level};
      }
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
            const double size = pet == 0 ? .83 : pet == 2 ? 1.12 : 1.8;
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
        if (pet == 0)
          amp *= .26 + 1.65*resonance(hz, 830+130*open, 335);
        if (pet == 4 && type > 1 && type < 5)
          amp *= .37 + resonance(hz, 575+85*open, 265);
        if (pet == 2 && !bird && type != 4)
          amp *= .53 + resonance(hz, 520+80*open, 240);
        if (pet == 4 && type < 2)
          amp *= .15 + resonance(hz, 2720, 690);
        if (pet == 3 && type == 9)
          amp *= .2 + resonance(hz, 2900, 580);
        amp *= 1 + .09*std::sin(.77*k + seconds*31 + accent);
        if(cat && type!=8)
          amp*=.85+1.1*(1-open)*resonance(hz,510,180);
        if (cat && type == 1)
          amp *= .36 + 1.2*resonance(hz, 480+200*open, 260);
        // A more open vowel carries upper harmonics through the fall and peep.
        if (cat && type != 8) {
          constexpr double brightness[] = {0, 0, .19, -.12, 0, -.10, .32, -.09, 0, 0};
          amp *= std::pow(double(k), brightness[type] * (.5 + open));
        }
        if (pet == 0 && type == 4)
          amp = (.09 + resonance(hz, 180+40*open, 80)) / k;
        if (pet == 0 && (type == 5 || type == 6)) amp /= k;
        if (bark && type == 2) amp *= .12 + resonance(hz,450,160);
        if (pet == 0 && (type == 1 || type == 3 || type == 7))
          amp *= .4 + 2.6*resonance(hz, 1250+260*open, 300);
        if(bark)amp*=.72+.65*resonance(hz,730+450*std::exp(-6*t),240);
        if (gesture.focus) {
          double g = resonance(hz,aperture,aperture*(bird?.19:.26));
          g += (bird?.20:.55)*resonance(hz, centre*(2.12-.25*open),centre*.38);
          amp *= 1 + gesture.focus*(2.7*g-1);
        }
        f.p[f.n++] = {hz, amp, std::remainder(k * angle + .06 * k * k, tau)};
        sum += amp * amp;
      }
      // Period doubling in growls, rough calls and the bark onset.
      if(f.n<18 && !bird && frequency>85 && (bark || c.roughness>.19)){
        double a=std::sqrt(sum)*(.13+.29*c.roughness)*(1+.26*wave);
        f.p[f.n++]={frequency*.5,a,sub};
        sum+=a*a;
      }
      double norm = energy / std::sqrt(sum);
      for (int k = 0; k < f.n; k++)
        f.p[k].amp *= norm * std::pow(1. + k, trim.tilt);
      double air = energy * c.roughness;
      if (pet == 0) air *= .68;
      if (pet == 1 || pet == 3) air += .075*energy*(1-t);
      air+=energy*(.11*std::exp(-16*t)+.06*t*t);
      if (cat && type == 8) air *= 2.1;
      if (cat && type != 8) air *= .52;
      if (pet == 0 && (type == 4 || type == 2 || type == 8)) air *= .32;
      air *= trim.air * gesture.air;
      f.noise = {air * .38, air, air * .58};
      m.frames.push_back(f);
    }
    if (r + 1 < c.repeats)
      m.frames.resize(m.frames.size() + size_t(c.pause * std::max(.72, gesture.timeScale) * (1-.135*accent+.085*jitter()) / step));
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
      const auto &call = design::pets[pet*10+type];
      bool whistle = pet == 1 || (pet == 3 && type != 4 && type != 9)
                     || (pet == 2 && (type < 3 || type == 7));
      for (int i = 0; i < 5; ++i)
        bank.push_back(design::make(call, type, i, whistle, pet));
    }
  return bank;
}
} // namespace animal

namespace animal {
// Whole-call renderers run only in offline / browser paths, never in
// the live plug-in callback. At UI defaults these match the two solo models.
inline std::vector<double> renderCall(const Model &m, Params p, int sr) {
  if (m.id != "feline05" && m.id != "dog03") return render(m,p,sr);
  auto fn=m.id=="feline05" ? prototype::meow : prototype::bark;
  auto samples=fn(sr,p.seed,p.pitch,p.stretch,p.formant,
                  1 + (p.breath-.17)*1.25,1 + (p.variation-.1)*.64);
  samples.front()=samples.back()=0;
  return samples;
}
}
