// Run from the root with g++ -O3 -std=c++17 tests/test_grains.cpp -o
// /tmp/test_grains
#define PROCEDURAL_ONLY
#include "../src/procedural.h"
#include <cassert>
#include <iostream>
using namespace animal;
int main() {
  auto models = proceduralBank();
  int count = 0;
  for (auto &m : models) {
    if (!m.samples)
      continue;
    for (auto sr : {44100, 48000})
      for (double pitch : {.65, 1.5})
        for (double stretch : {.5, 2.}) {
          Params p{pitch, stretch, 1., 1., stretch == .5 ? .7 : 1.4, 789};
          Voice voice;
          voice.start(m, p, sr);
          int samples = 0;
          double energy = 0, last = 0, peak = 0;
          while (voice.active()) {
            double y = voice.tick();
            assert(std::isfinite(y));
            if (!samples)
              assert(y == 0);
            last = y;
            peak = std::max(peak, std::abs(y));
            energy += y * y;
            ++samples;
          }
          assert(last == 0 && peak > 0 && peak * m.gain < 1.);
          assert(std::abs(samples - m.duration() * stretch * sr) <= 1);
          assert(energy / samples > .000001);
          ++count;
        }
  }
  assert(count == 1200);
  std::cout << count << " corner renders passed\n";
}
