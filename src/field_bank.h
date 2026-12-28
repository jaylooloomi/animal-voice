#pragma once
#include "engine.h"

namespace animal {
struct FieldSource {
  const char *label;
  int hz;
  const char *code;
};
inline constexpr FieldSource recordings[] = {
#include "grains.inc"
};
static_assert(sizeof(recordings) / sizeof(*recordings) == 30);
inline std::shared_ptr<const std::vector<float>> unpack(const char *code) {
  auto audio = std::make_shared<std::vector<float>>();
  static const auto table = [] {
    std::array<unsigned, 256> value{};
    const char *keys =
        "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
    for (unsigned i = 0; i < 64; i++)
      value[unsigned(keys[i])] = i;
    return value;
  }();
  static const auto expand = [] {
    std::array<float, 256> values{};
    for (int i = 0; i < 256; i++) {
      int x = i < 128 ? i : i - 256;
      values[i] = float(
          std::copysign((std::exp2(8. * std::abs(x) / 127) - 1) / 255, x));
    }
    return values;
  }();
  unsigned bits = 0, available = 0;
  for (; *code && *code != '='; code++) {
    bits = (bits << 6) | table[static_cast<unsigned char>(*code)];
    available += 6;
    if (available >= 8) {
      available -= 8;
      audio->push_back(expand[(bits >> available) & 255]);
    }
  }
  return audio;
}
inline void fieldVariants(std::vector<Model> &bank, int source,
                          const char *prefix, int type) {
  const auto &r = recordings[source];
  auto samples = unpack(r.code);
  for (int i = 0; i < 5; i++) {
    Model m;
    int n = type * 5 + i + 1;
    m.id = std::string(prefix) + (n < 10 ? "0" : "") + std::to_string(n);
    m.source = r.label;
    m.samples = samples;
    m.variant = i;
    // Whistles and sustained howls need smaller pitch steps than barks.
    const double semitones =
        r.hz >= 1800 ? .24 : (source == 5 || source == 6 ? .36 : .65);
    m.tuning = std::exp2((i - 2) * semitones / 12.);
    m.hz = int(std::round(r.hz * m.tuning));
    m.gain = .32;
    bank.push_back(std::move(m));
  }
}
} // namespace animal
