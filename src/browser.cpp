// WASI reactor: the web page passes validated controls, never audio or paths.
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
  return int(models.size());
}
__attribute__((export_name("buffer"))) float *buffer() {
  return samples.data();
}
__attribute__((export_name("generate"))) int
generate(int index, double pitch, double duration, double colour, double air,
         double variation, int seed) {
  if (index < 0 || index >= int(models.size()) ||
      !(pitch >= .65 && pitch <= 1.5 && duration >= .5 && duration <= 2 &&
        colour >= .7 && colour <= 1.4 && air >= 0 && air <= 1 &&
        variation >= 0 && variation <= 1 && seed >= 1))
    return 0;
  Voice voice;
  voice.start(models[index],
              Params{pitch, duration, air, variation, colour, uint32_t(seed)},
              48000);
  samples.clear();
  double peak = 0, energy = 0;
  while (voice.active()) {
    auto y = voice.tick();
    samples.push_back(float(y));
    peak = std::max(peak, std::abs(y));
    energy += y * y;
  }
  if (!energy)
    return 0;
  double gain = std::min(.72 / peak, .055 * std::sqrt(samples.size() / energy));
  for (auto &y : samples)
    y *= float(gain);
  return int(samples.size());
}
}
