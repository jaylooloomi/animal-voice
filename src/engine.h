#pragma once
#include <algorithm>
#include <array>
#include <cmath>
#include <cstdint>
#include <istream>
#include <stdexcept>
#include <vector>

namespace animal {
constexpr int rate = 44100, hop = 220;
constexpr double tau = 6.283185307179586;
struct Peak {
  double hz = 0, amp = 0, angle = 0, phase = 0;
  bool used = false;
};
// One analytic, windowed frequency sweep per control point. No sample buffer.
struct Grain {
  double centre = 0, width = 0, level = 0;
};
struct Frame {
  Grain grain;
  std::array<Peak, 18> p{};
  int n = 0;
  std::array<double, 3> noise{};
};
struct Model {
  std::string id, source;
  int start = 0, hz = 0;
  std::vector<Frame> frames;
  double gain = 1;
  int preset = -1;
};
#ifndef PROCEDURAL_ONLY
inline std::vector<Model> load(std::istream &in,
                               std::istream *detail = nullptr) {
  std::vector<Model> models;
  Model m;
  while (in >> m.id) {
    int count;
    if (!(in >> m.source >> m.start >> count >> m.hz) || count < 1 ||
        count > 1000 ||
        m.id.find_first_not_of("catbird0123456789") != std::string::npos)
      throw std::runtime_error("invalid model");
    m.frames.assign(count + 1, {});
    if (detail) {
      std::string key;
      if (!(*detail >> key >> m.gain) || key != m.id ||
          !(m.gain > 0 && m.gain < 100))
        throw std::runtime_error("invalid gain");
    }
    for (int i = 0; i < count; i++) {
      auto &f = m.frames[i];
      if (!(in >> f.n) || f.n < 0 || f.n > 18)
        throw std::runtime_error("invalid frame");
      for (int j = 0; j < f.n; j++) {
        int freq, amp, angle;
        if (!(in >> freq >> amp >> angle) || freq < 1 || freq > 10000 ||
            amp < 0 || amp > 10000)
          throw std::runtime_error("invalid peak");
        f.p[j] = {double(freq), amp * .0001, angle * .001};
      }
      if (detail)
        for (auto &a : f.noise) {
          int raw;
          if (!(*detail >> raw) || raw < 0 || raw > 1000000)
            throw std::runtime_error("invalid noise");
          a = raw * .00001;
        }
    }
    models.push_back(std::move(m));
  }
  if (models.empty())
    throw std::runtime_error("empty bank");
  return models;
}
#endif
struct Params {
  double pitch = 1, stretch = 1, breath = 0, variation = 0, formant = 1;
  uint32_t seed = 1;
};
struct Glide {
  double phase, linear, quad, residual, amp, delta;
};
// Precompute outside the audio callback. Linear interpolation error < 3e-7.
inline const auto cosineTable = [] {
  std::array<double, 8193> values{};
  for (int i = 0; i <= 8192; i++)
    values[i] = std::cos(i * tau / 8192.);
  return values;
}();
inline double oscillator(double phi) {
  double pos = phi * (8192. / tau);
  int i = int(pos);
  i -= i > pos;
  unsigned k = unsigned(i) & 8191u;
  return cosineTable[k] + (pos - i) * (cosineTable[k + 1] - cosineTable[k]);
}
class Voice {
  // Three overlapping sine grains provide turbulent edges and a second
  // chirping voice. Store only oscillator and window state.
  struct Sweep {
    double phase = 0, increment = 0, change = 0, age = 0, delta = 0, level = 0;
    double tick() {
      if (level == 0 || age >= 1)
        return 0;
      double v = level * (.5 - .5 * oscillator(tau * age)) * oscillator(phase);
      phase += increment;
      increment += change;
      age += delta;
      return v;
    }
  };
  std::array<Sweep, 3> sweeps{};
  double texture = 0, textureEnd = 0;

  const Model *model = nullptr;
  Params param;
  Frame prev;
  std::array<Glide, 36> tracks;
  int n = 0, index = 0, pos = 0, length = 0;
  double sr = rate, drift = 0, low = 0, mid = 0, high = 0;
  uint32_t rng = 1;
  double noise() {
    rng ^= rng << 13;
    rng ^= rng >> 17;
    rng ^= rng << 5;
    return double(rng) / 2147483648. - 1;
  }
  // Reweight partials against a smoothed spectral envelope without
  // moving their frequencies. This is a timbre control, not an F0 detector.
  static double envelope(const Frame &f, double hz) {
    double e = .0001;
    for (int i = 0; i < f.n; i++) {
      double d = (hz - f.p[i].hz) / 450;
      e += f.p[i].amp / (1 + d * d);
    }
    return e;
  }
  void connect(Peak a, Peak &b, double pitch) {
    double source = tau * hop / rate;
    double turn = (a.hz + b.hz) * .5;
    double residual = std::remainder(b.angle - a.angle - source * turn, tau);
    double scale = pitch * tau * length / sr;
    if (!a.amp) {
      a.phase = b.angle - scale * turn;
      residual = 0;
    }
    if (!b.amp)
      residual = 0;
    tracks[n++] = {a.phase,  scale * a.hz, scale * .5 * (b.hz - a.hz),
                   residual, a.amp,        b.amp - a.amp};
    b.phase = std::remainder(a.phase + scale * turn + residual, tau);
  }
  void advance() {
    const auto &src = model->frames[index];
    Frame next = src;
    n = 0;
    pos = 0;
    double step = hop * param.stretch * sr / rate;
    length = std::max(
        1, int(std::round((index + 1) * step) - std::round(index * step)));
    drift = .9 * drift + .1 * noise();
    double pitch = param.pitch * (1 + param.variation * .08 * drift);
    texture = textureEnd;
    textureEnd = src.grain.level;
    auto &g = sweeps[index % 3];
    g = {};
    if (src.grain.centre > 0) {
      const auto &a = src.grain;
      const double start = a.centre * (1 + noise() * a.width);
      const double end = a.centre * (1 + noise() * a.width);
      const double unit = tau * pitch / sr;
      const double duration = 3. * length;
      g = {tau * noise(),
           unit * start,
           unit * (end - start) / duration,
           0,
           1. / duration,
           1.};
    }
    for (int k = 0; k < next.n; k++) {
      auto &b = next.p[k];
      if (param.formant != 1)
        b.amp *= std::clamp(
            envelope(src, b.hz / param.formant) / envelope(src, b.hz), .25, 2.);
      Peak *match = nullptr;
      double limit = 65 + .035 * b.hz;
      for (int i = 0; i < prev.n; i++) {
        auto &a = prev.p[i];
        if (!a.used && std::abs(a.hz - b.hz) < limit) {
          match = &a;
          limit = std::abs(a.hz - b.hz);
        }
      }
      if (match)
        match->used = true;
      connect(match ? *match : Peak{b.hz}, b, pitch);
    }
    for (int i = 0; i < prev.n; i++)
      if (!prev.p[i].used) {
        Peak silent{prev.p[i].hz};
        connect(prev.p[i], silent, pitch);
      }
    prev = next;
    ++index;
  }

public:
  void start(const Model &m, Params p, double sampleRate) {
    model = &m;
    param = p;
    sr = sampleRate;
    rng = p.seed ? p.seed : 1;
    drift = low = mid = high = 0;
    index = pos = length = 0;
    prev = {};
    sweeps = {};
    texture = textureEnd = 0;
  }
  bool active() const {
    return model && (pos < length || index < int(model->frames.size()));
  }
  template <bool live = true> double tick() {
    if (pos == length) {
      if (!active())
        return 0;
      advance();
    }
    double u = double(pos++) / length, s = 0;
    for (int k = 0; k < n; k++) {
      const auto &t = tracks[k];
      double phi =
          t.phase + u * (t.linear + u * (t.quad + t.residual * (3 - 2 * u)));
      s += (t.amp + t.delta * u) * (live ? oscillator(phi) : std::cos(phi));
    }
    if (texture > 0 || textureEnd > 0) {
      double layer = 0;
      for (auto &g : sweeps)
        layer += g.tick();
      s += layer * (texture + (textureEnd - texture) * u);
    }
    if (param.breath > 0) {
      double x = noise();
      low += .13 * (x - low);
      mid += .42 * (x - mid);
      high += .8 * (x - high);
      auto &a = model->frames[index > 1 ? index - 2 : 0].noise;
      auto &b = prev.noise;
      auto mix = [&](int i) {
        return (index == 1 ? 0 : a[i] * (1 - u)) + b[i] * u;
      };
      s += param.breath * (mix(0) * low * 6 + mix(1) * (mid - low) * 5 +
                           mix(2) * (high - mid) * 4);
    }
    return s;
  }
};
inline std::vector<double> render(const Model &m, Params p, int sr) {
  Voice v;
  v.start(m, p, sr);
  std::vector<double> data;
  while (v.active())
    data.push_back(v.tick<false>());
  return data;
}
} // namespace animal
