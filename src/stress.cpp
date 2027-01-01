#include "engine.h"
#ifdef PROCEDURAL_ONLY
#include "procedural.h"
#endif
#include <chrono>
#include <fstream>
#include <iostream>
using namespace animal;
int main(int argc, char **argv) {
#ifdef PROCEDURAL_ONLY
  auto bank = proceduralBank();
#else
  std::ifstream data("legacy/models/voices.txt"), detail("legacy/models/detail.txt");
  auto bank = load(data, &detail);
#endif
  using Clock = std::chrono::steady_clock;
  std::array<Voice, 4> voices;
  const int sr = 48000, block = 128;
  int seconds = argc > 1 ? std::stoi(argv[1]) : 60;
  if (seconds < 1 || seconds > 3600)
    return 1;
  std::vector<double> times(seconds * sr / block);
  size_t next = 0;
  double sum = 0;
  for (auto &t : times) {
    auto start = Clock::now();
    for (int j = 0; j < block; j++) {
      double sample = 0;
      for (auto &v : voices) {
        if (!v.active()) {
          auto &m = bank[next++ % bank.size()];
          v.start(m, {1.2, .75, .5, .8, 1.1, 42}, sr);
        }
        sample += v.tick();
      }
      sum += sample * sample;
    }
    t = std::chrono::duration<double, std::milli>(Clock::now() - start).count();
  }
  std::sort(times.begin(), times.end());
  double p99 = times[times.size() * 99 / 100];
  std::cout << seconds
            << " simulated seconds, four voices, 128 frames, 48 kHz; p99 "
            << p99 << " ms; max " << times.back() << " ms; over budget "
            << (times.end() - std::upper_bound(times.begin(), times.end(),
                                               1000. * block / sr))
            << "/" << times.size() << " blocks; energy " << sum << "\n";
  return !(p99 < 1.33 && std::isfinite(sum) && sum > 0);
}
