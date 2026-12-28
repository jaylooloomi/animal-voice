#pragma once
#include <algorithm>
#include <cmath>
#include <vector>

namespace animal {
// Input and output clocks are independent. Each new grain starts near the
// duration clock, aligned against the previous grain by normalized correlation.
class Granular {
  const std::vector<float> *sample = nullptr;
  int frame = 0, count = 0, interval = 0, offset = 0;
  double speed = 0, stride = 0, head = 0, tail = 0, colour = 0, filter = 0,
         env = 0, alpha = 0;
  double drift = 0, bend = 0, step = 0;

  double read(double x) const {
    if (x < 0 || x >= sample->size() - 1)
      return 0;
    int i = int(x);
    return (*sample)[i] + (x - i) * ((*sample)[i + 1] - (*sample)[i]);
  }
  double align(double target) const {
    if (std::abs(target - head) < .25)
      return head;
    double best = -2, at = target;
    // A bounded +/- 5 ms search, no allocations in the audio callback.
    for (int k = -110; k <= 110; k += 2) {
      double xy = 0, xx = 0, yy = 0;
      for (int j = 0; j < 24; ++j) {
        double d = j * (interval / 24.) * speed;
        double x = read(head + d), y = read(target + k + d);
        xy += x * y;
        xx += x * x;
        yy += y * y;
      }
      double score = 2 * xy / (xx + yy + 1e-10) - .00045 * std::abs(k);
      if (score > best) {
        best = score;
        at = target + k;
      }
    }
    return at;
  }

public:
  void start(const std::vector<float> &data, int variant, double ratio,
             double sr, double pitch, double stretch, double tone) {
    sample = &data;
    speed = 22050. / sr * pitch * ratio;
    stride = 22050. / sr / stretch * ratio;
    count = std::max(2, int(std::round(data.size() / stride)));
    interval = std::max(1, int(sr * .024));
    frame = offset = 0;
    head = tail = filter = env = drift = 0;
    colour = std::clamp((tone - 1.) * 1.6 + .06 * (variant - 2), -.75, .85);
    alpha = 1 - std::exp(-2 * 3.141592653589793 * 1250 / sr);
    bend = (variant % 2 ? -.009 : .009);
    step = speed;
  }
  bool active() const { return frame < count; }
  double tick(double jitter, double breath, double random) {
    if (!active())
      return 0;
    if (offset == interval) {
      tail = head;
      head = align(frame * stride);
      offset = 0;
    }
    drift = .996 * drift + .004 * random;
    double t = double(frame) / (count - 1);
    step = speed * (1 + bend * (2 * t - 1) + .16 * jitter * drift);
    double w = double(offset) / interval;
    w = w * w * (3 - 2 * w);
    double x = (1 - w) * read(tail) + w * read(head);
    head += step;
    tail += step;
    filter += alpha * (x - filter);
    env += .008 * (std::abs(x) - env);
    double y = x + colour * (x - filter) + breath * .18 * env * random;
    double fade = std::min(
        {1., frame / (interval * .25), (count - 1 - frame) / (interval * .45)});
    ++frame;
    ++offset;
    return y * fade;
  }
};
} // namespace animal
