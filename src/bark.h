#pragma once
#include <algorithm>
#include <array>
#include <cmath>
#include <cstdint>
#include <vector>

namespace prototype {
// A short bark. All durations in seconds and filter frequencies in Hz.
// Unequal successive glottal cycles excite a time-varying tract. The end
// of the call disperses through a synthetic eight-line room.
inline std::vector<double> bark(int sr, unsigned seed, double tune = 1,
                                double duration = 1, double colour = 1,
                                double air = 1, double motion = 1) {
  if (sr < 16000 || sr > 192000)
    return {};
  constexpr double pi = 3.141592653589793;
  const double dt = 1. / sr;
  std::uint32_t rng = seed + 80611u;
  if (!rng)
    rng = 1;
  auto noise = [&]() {
    rng ^= rng << 13;
    rng ^= rng >> 17;
    rng ^= rng << 5;
    return rng * (1. / 2147483648.) - 1.;
  };
  auto sigmoid = [](double x) { return 1. / (1. + std::exp(-x)); };
  struct Mode {
    double u = 0, v = 0;
    double tick(double x, double hz, double width, double dt) {
      double a = 2 * pi * hz * dt, decay = std::exp(-pi * width * dt);
      double c = decay * std::cos(a), s = decay * std::sin(a);
      double old = u;
      u = c * u - s * v + x * (1 - decay);
      v = s * old + c * v;
      return v;
    }
  };
  std::array<Mode, 6> tract{};
  constexpr std::array<double, 8> times{
      {.0113, .0137, .0179, .0203, .0233, .0297, .0313, .0371}};
  std::array<std::vector<double>, 8> room;
  std::array<double, 8> damping{}, gain{};
  for (int k = 0; k < 8; k++) {
    room[k].resize(std::lround(times[k] * sr));
    gain[k] = std::exp(-times[k] * 10.49539);
  }
  std::vector<double> out(std::lround(sr * .49 * duration));
  double phi = 0, rough = 0, amp = 1, direction = 1, hp = 0, breath = 0,
         peak = 1e-9;
  for (int i = 0; i < int(out.size()); i++) {
    const double t = i * dt / duration;
    double drive =
        sigmoid((t - 0.11818) / 0.01046) * sigmoid((0.22479 - t) / 0.01494);
    double jaw = sigmoid((t - 0.149) / .013) * sigmoid((.246 - t) / .021);
    double lock = sigmoid((t - .168) / .004) * sigmoid((.208 - t) / .003);
    double disorder = 1 - .95 * lock;
    // Alternating period and closure strength model subharmonics;
    // cycles become nearly equal briefly at peak effort.
    double f = 350 - 21 * sigmoid((.109 - t) / .008) +
               17 * std::exp(-std::pow((t - .138) / .023, 2)) -
               42 * sigmoid((t - .242) / .014);
    phi += dt * tune * f * (1 + disorder * rough);
    if (phi >= 1) {
      phi -= 1;
      direction = -direction;
      rough = 0.19198 * motion * noise() + 0.10175 * direction;
      amp = 1 + 0.60654 * noise() + 0.6 * direction;
    }
    // Differentiated asymmetric glottal pulse, plus turbulent air.
    double x = phi / 0.322;
    double pulse = x < 1 ? std::sin(2 * pi * x) * (x + .23) : 0;
    breath += (1 - std::exp(-2 * pi * 3150 * dt)) * (noise() - breath);
    double src = drive * (pulse * (1 + disorder * (amp - 1)) +
                          1.60146 * air * (.20 + .80 * disorder) * breath *
                              std::sqrt(sr / 44100.));
    double y = 0;
    y += tract[0].tick(src, 430 + 90 * (1 - jaw), 220, dt * colour) * 1.10563 *
         (1 - .76 * lock);
    y += tract[1].tick(src, 600 + 100 * jaw, 180, dt * colour) * 0.50153 *
         (1 - .60 * jaw);
    y += tract[2].tick(src, 1210 - 145 * jaw, 170, dt * colour) * 0.94581 *
         (.1 + .9 * jaw) * ((1 + lock) * (0.8969 + (1 - 0.8969) * lock));
    y += tract[3].tick(src, 1310 + 96 * jaw, 167, dt * colour) * 1.42023 *
         (.25 + .75 * jaw) * (0.96656 + (1 - 0.96656) * lock);
    y += tract[4].tick(src, 1690 + 68 * jaw, 215, dt * colour) * 1.39745 *
         (.1 + .90 * jaw);
    y += tract[5].tick(src, 2180 - 65 * jaw, 250, dt * colour) * 0.92854 *
         (.12 + .88 * jaw);
    // Lossy Householder scattering. Use unequal delay lengths so
    // the output mixes diffuse energy with the direct sound.
    double sum = 0, wet = 0;
    for (int k = 0; k < 8; k++) {
      auto &d = room[k];
      damping[k] +=
          (1 - std::exp(-2 * pi * 9400 * dt)) * (d[i % d.size()] - damping[k]);
      sum += damping[k];
      wet += (k % 2 ? 1. : -1.) * damping[k];
    }
    for (int k = 0; k < 8; k++) {
      auto &d = room[k];
      d[i % d.size()] =
          (k % 3 ? -1. : 1.) * y + gain[k] * (.25 * sum - damping[k]);
    }
    y += wet * 0.1016;
    y += drive * breath * air * 0.20587 * (.25 + .75 * jaw) *
         std::sqrt(sr / 44100.);
    hp += (1 - std::exp(-2 * pi * 280 * dt)) * (y - hp);
    out[i] = (y - hp) * std::min(1., (out.size() - i) * dt / .028);
    peak = std::max(peak, std::abs(out[i]));
  }
  for (auto &v : out)
    v *= .72 / peak;
  return out;
}
} // namespace prototype
