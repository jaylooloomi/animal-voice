// WASI reactor: the web page passes validated controls, never audio or paths.
#include "companions.h"
#include <algorithm>
#define PROCEDURAL_ONLY
#include "procedural.h"
using namespace animal;
namespace {
std::vector<Model> models;
std::vector<float> samples;
} // namespace
extern "C" {
__attribute__((export_name("init"))) int init() {
  models = proceduralBank();
  return int(models.size()) + 250;
}
__attribute__((export_name("buffer"))) float *buffer() {
  return samples.data();
}
__attribute__((export_name("generate"))) int
generate(int index, double pitch, double duration, double colour, double air,
         double variation, int seed) {
  if (index < 0 || index >= int(models.size()) + 250 ||
      !(pitch >= .65 && pitch <= 1.5 && duration >= .5 && duration <= 2 &&
        colour >= .7 && colour <= 1.4 && air >= 0 && air <= 1 &&
        variation >= 0 && variation <= 1 && seed >= 1))
    return 0;
  const Params controls{pitch,     duration, air,
                        variation, colour,   uint32_t(seed)};
  samples.clear();
  double peak = 0, energy = 0;
  auto append = [&](double y) {
    samples.push_back(float(y));
    peak = std::max(peak, std::abs(y));
    energy += y * y;
  };
  if (index >= int(models.size())) {
    std::vector<float> extra;
    companions::render(extra, index - int(models.size()), pitch, duration,
                       colour, air, variation, seed);
    for (auto y : extra)
      append(y);
  } else
    for (auto y : renderCall(models[index], controls, 48000))
      append(y);
  if (!energy)
    return 0;
  double gain = std::min(.72 / peak, .055 * std::sqrt(samples.size() / energy));
  for (auto &y : samples)
    y *= float(gain);
  return int(samples.size());
}
}

// Optional second stage. Modulate the source clock, excite a moving vocal
// tract resonance, and couple turbulent breath to the signal envelope.
// Keep the original renderer and its control defaults byte-compatible.
extern "C" __attribute__((export_name("generateV3"))) int
generateV3(int index, double pitch, double duration, double colour, double air,
           double variation, int seed) {
  const int n = generate(index, pitch, duration, colour, air, variation, seed);
  if (n < 2)
    return n;
  constexpr double sr = 48000, tau = 6.283185307179586;
  constexpr double centers[] = {1120, 3500, 790,  3800, 1050, 2700,
                                1620, 980,  3300, 1450, 3650, 760};
  static_assert(sizeof(centers) / sizeof(double) == 12);
  const double center = centers[index / 50] * colour;
  const auto input = samples;
  const double radius = std::exp(-tau * .075 * center / sr);
  double y1 = 0, y2 = 0, breath = 0, amp = 0, before = 0, after = 0, peak = 0;
  uint32_t state = uint32_t(seed) + 65537u * index;
  const double rate = 4.1 + (state % 47) * .09;
  for (int i = 0; i < n; i++) {
    double u = double(i) / (n - 1), t = i / sr;
    const double motion = std::sin(tau * rate * t + .53 * std::sin(17 * t));
    const double bend = std::sin(tau * .5 * u);
    const double offset = bend * (.8 + variation * 5) * motion;
    double pos = std::clamp(i + offset, 0., double(n - 1));
    const int j = std::min(int(pos), n - 2);
    const double x = input[j] + (pos - j) * (input[j + 1] - input[j]);
    amp += (std::abs(x) - amp) * (std::abs(x) > amp ? .015 : .002);
    state = 1664525u * state + 1013904223u;
    const double white = state / 2147483648. - 1.;
    breath += .25 * (white - breath);
    const double hz = center * (.87 + .18 * bend + .055 * motion + .13 * amp);
    const double drive =
        std::tanh(1.21 * x) + air * .44 * amp * (white - breath);
    const double w = tau * hz / sr;
    const double y = 2 * radius * std::cos(w) * y1 - radius * radius * y2 +
                     (1 - radius) * std::sin(w) * drive;
    y2 = y1;
    y1 = y;
    const double v = (drive + .55 * y) * (1 + .033 * motion) *
                     std::min(1., (n - 1 - i) / 96.);
    samples[i] = float(v);
    before += double(input[i]) * input[i];
    after += v * v;
    peak = std::max(peak, std::abs(v));
  }
  if (!(after > 0) || !std::isfinite(after))
    return 0;
  const auto gain = float(std::min(.72 / peak, std::sqrt(before / after)));
  for (auto &v : samples)
    v *= gain;
  return n;
}
