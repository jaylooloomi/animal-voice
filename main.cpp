#include <algorithm>
#include <cmath>
#include <filesystem>
#include <fstream>
#include <iostream>
#include <vector>
using namespace std;
constexpr int rate = 44100, hop = 220;
constexpr double tau = 6.283185307179586;
struct Peak {
  double hz, amp, angle, phase;
  bool used = false;
};
using Frame = vector<Peak>;

// Integrate a linear frequency glide, distributing the wrapped phase
// residual smoothly so both boundary frequencies are preserved.
void glide(vector<double> &samples, Peak a, Peak &b, double pitch) {
  double advance = tau * hop / rate;
  double turn = advance * (a.hz + b.hz) * .5;
  double residual = remainder(b.angle - a.angle - turn, tau);
  if (!a.amp) {
    a.phase = b.angle - turn * pitch;
    residual = 0;
  }
  if (!b.amp)
    residual = 0;
  for (int j = 0; j < hop; j++) {
    double u = double(j) / hop;
    double phase = a.phase +
                   pitch * advance * u * (a.hz + .5 * u * (b.hz - a.hz)) +
                   residual * u * u * (3 - 2 * u);
    samples[samples.size() - hop + j] +=
        (a.amp + u * (b.amp - a.amp)) * cos(phase);
  }
  b.phase = remainder(a.phase + pitch * turn + residual, tau);
}
vector<double> synth(const vector<Frame> &frames, double pitch) {
  vector<double> audio;
  Frame prev;
  for (auto next : frames) {
    audio.resize(audio.size() + hop);
    // Strongest partials get first choice. Fade unmatched tracks in/out.
    for (auto &b : next) {
      Peak *match = nullptr;
      double limit = 65 + .035 * b.hz;
      for (auto &a : prev)
        if (!a.used && abs(a.hz - b.hz) < limit) {
          match = &a;
          limit = abs(a.hz - b.hz);
        }
      if (match)
        match->used = true;
      glide(audio, match ? *match : Peak{b.hz, 0, 0, 0}, b, pitch);
    }
    for (auto a : prev)
      if (!a.used) {
        Peak silent{a.hz, 0, 0, 0};
        glide(audio, a, silent, pitch);
      }
    prev = move(next);
  }
  return audio;
}
void wav(const string &path, const vector<double> &audio) {
  ofstream f(path, ios::binary);
  f.exceptions(ios::failbit | ios::badbit);
  auto put = [&](unsigned v, int n = 2) {
    while (n--) {
      f.put(char(v & 255));
      v >>= 8;
    }
  };
  unsigned bytes = audio.size() * 2;
  f << "RIFF";
  put(36 + bytes, 4);
  f << "WAVEfmt ";
  put(16, 4);
  put(1);
  put(1);
  put(rate, 4);
  put(rate * 2, 4);
  put(2);
  put(16);
  f << "data";
  put(bytes, 4);
  double peak = 0;
  for (double s : audio)
    peak = max(peak, abs(s));
  if (!peak)
    throw runtime_error("silent model");
  for (double s : audio)
    put(lround(s * 12000 / peak));
  f.close();
}
int main(int argc, char **argv) try {
  string choice = argc > 1 ? argv[1] : "list";
  double pitch = argc > 2 ? stod(argv[2]) : 1;
  if (!(pitch >= .65 && pitch <= 1.5))
    throw runtime_error("pitch range 0.65..1.5");
  ifstream in("voices.txt");
  if (!in)
    throw runtime_error("missing voices.txt");
  string id, source;
  int start, count, hz, total = 0;
  while (in >> id >> source >> start >> count >> hz) {
    if (count < 1 || count > 1000 ||
        id.find_first_not_of("catbird0123456789") != string::npos)
      throw runtime_error("invalid model");
    vector<Frame> frames(count + 1);
    for (int i = 0; i < count; i++) {
      int n;
      if (!(in >> n) || n < 0 || n > 18)
        throw runtime_error("invalid frame");
      for (int j = 0; j < n; j++) {
        int freq, amp, angle;
        if (!(in >> freq >> amp >> angle))
          throw runtime_error("missing peak");
        frames[i].push_back({double(freq), amp * .0001, angle * .001, 0});
      }
    }
    if (choice != "all" && choice != "list" && choice != id)
      continue;
    ++total;
    cout << id << " " << (count + 1) * hop * 1000 / rate << " ms " << hz
         << " Hz " << source << " " << start << "\n";
    if (choice != "list") {
      filesystem::create_directories("sounds");
      wav("sounds/" + id + ".wav", synth(frames, pitch));
    }
  }
  if (!total)
    throw runtime_error(
        "usage: voice [list|all|cat01..cat50|bird01..bird50] [pitch]");
} catch (const exception &e) {
  cerr << e.what() << '\n';
  return 1;
}
