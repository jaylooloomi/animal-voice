#include "engine.h"
#ifdef PROCEDURAL_ONLY
#include "procedural.h"
#include "meow.h"
#include "bark.h"
#endif
#include <filesystem>
#include <fstream>
#include <iomanip>
#include <iostream>
#include <sstream>
using namespace std;
using namespace animal;
void wav(const string &path, const vector<double> &audio, int sr, int bits,
         bool match) {
  double peak = 0, energy = 0;
  for (double s : audio)
    peak = max(peak, abs(s));
  if (!peak)
    throw runtime_error("silent model");
  size_t active = 0;
  for (size_t i = 0; i < audio.size(); i += sr / 100) {
    size_t end = min(audio.size(), i + sr / 100);
    double sum = 0;
    for (size_t j = i; j < end; j++)
      sum += audio[j] * audio[j];
    if (sum > (end - i) * peak * peak * .001) {
      energy += sum;
      active += end - i;
    }
  }
  double gain = match && energy
                    ? min(.8 / peak, .063095734 * sqrt(active / energy))
                    : 12000. / 32768 / peak;
  ofstream f(path, ios::binary);
  f.exceptions(ios::failbit | ios::badbit);
  auto put = [&](unsigned v, int n = 2) {
    while (n--) {
      f.put(char(v & 255));
      v >>= 8;
    }
  };
  unsigned width = bits / 8, bytes = audio.size() * width;
  f << "RIFF";
  put(36 + bytes + (bytes & 1), 4);
  f << "WAVEfmt ";
  put(16, 4);
  put(1);
  put(1);
  put(sr, 4);
  put(sr * width, 4);
  put(width);
  put(bits);
  f << "data";
  put(bytes, 4);
  for (double s : audio)
    put(lround(s * gain * (1u << (bits - 1))), width);
  if (bytes & 1)
    f.put(0);
  f.close();
}
int main(int argc, char **argv) try {
  string choice = argc > 1 ? argv[1] : "list", dir = "sounds", prefix = "";
#ifdef PROCEDURAL_ONLY
  dir = "exports";
#endif
  Params p;
  int sr = rate, bits = 16, copies = 1;
  bool match = false;
  auto number = [](string s, double lo, double hi) {
    size_t n;
    double x = stod(s, &n);
    if (n != s.size() || !(x >= lo && x <= hi))
      throw runtime_error("invalid value " + s);
    return x;
  };
#ifdef PROCEDURAL_ONLY
  const bool solo = choice == "meow" || choice == "bark";
#endif
  for (int i = 2; i < argc; i++) {
    string k = argv[i];
#ifdef PROCEDURAL_ONLY
    if (solo && k != "--seed" && k != "--copies" && k != "--out" &&
        k != "--prefix" && k != "--rate" && k != "--bits" && k != "--match")
      throw runtime_error("unsupported solo option " + k);
#endif
    if (k == "--match") {
      match = true;
      continue;
    }
    if (i == 2 && k.find("--") != 0) {
      p.pitch = number(k, .65, 1.5);
      continue;
    }
    if (++i == argc)
      throw runtime_error("missing value");
    string v = argv[i];
    auto integer = [&](int lo, int hi) {
      double x = number(v, lo, hi);
      if (x != floor(x))
        throw runtime_error("expected integer");
      return int(x);
    };
    if (k == "--rate")
      sr = integer(44100, 48000);
    else if (k == "--bits")
      bits = integer(16, 24);
    else if (k == "--seed")
      p.seed = integer(1, 1000000000);
    else if (k == "--stretch")
      p.stretch = number(v, .5, 2);
    else if (k == "--formant")
      p.formant = number(v, .7, 1.4);
    else if (k == "--variation")
      p.variation = number(v, 0, 1);
    else if (k == "--breath")
      p.breath = number(v, 0, 1);
    else if (k == "--copies")
      copies = integer(1, 100);
    else if (k == "--out")
      dir = v;
    else if (k == "--prefix" &&
             v.find_first_not_of("0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHI"
                                 "JKLMNOPQRSTUVWXYZ_-") == string::npos)
      prefix = v;
    else
      throw runtime_error("invalid option " + k);
  }
  if ((bits != 16 && bits != 24) || (sr != 44100 && sr != 48000))
    throw runtime_error("use 16/24 bits and 44100/48000 Hz");
  if (copies > 1 && !p.variation && !p.breath)
    p.variation = .4;
#ifdef PROCEDURAL_ONLY
  // Standalone source-filter models, independent of the 350-preset bank.
  if (solo) {
    filesystem::create_directories(dir);
    for (int i = 0; i < copies; ++i) {
      auto data = choice=="meow" ? prototype::meow(sr,p.seed+i) : prototype::bark(sr,p.seed+i);
      if (data.empty() || !all_of(data.begin(), data.end(),
                                  [](double x) { return isfinite(x); }))
        throw runtime_error("invalid solo output");
      ostringstream path;
      path << dir << "/" << prefix << choice;
      if (copies > 1) path << "_" << setw(3) << setfill('0') << i + 1;
      wav(path.str() + ".wav", data, sr, bits, match);
    }
    return 0;
  }
  auto bank = proceduralBank();
#else
  ifstream in("legacy/models/voices.txt"), detail("legacy/models/detail.txt");
  if (!in)
    throw runtime_error("missing legacy/models/voices.txt");
  if (p.breath && !detail)
    throw runtime_error("missing legacy/models/detail.txt");
  auto bank = load(in, p.breath ? &detail : nullptr);
#endif
  int total = 0;
  for (auto &m : bank) {
    if (choice != "all" && choice != "list" && choice != m.id)
      continue;
    total++;
#ifdef PROCEDURAL_ONLY
    auto first = renderCall(m,p,sr);
    const auto ms = first.size()*1000/sr;
#else
    const auto ms = m.frames.size()*hop*1000/rate;
#endif
    cout << m.id << " " << ms << " ms " << m.hz
         << " Hz " << m.source << " " << m.start << "\n";
    if (choice == "list")
      continue;
    filesystem::create_directories(dir);
    for (int i = 0; i < copies; i++) {
      Params variant = p;
      variant.seed += i;
      ostringstream path;
      path << dir << "/" << prefix << m.id;
      if (copies > 1)
        path << "_" << setw(3) << setfill('0') << i + 1;
#ifdef PROCEDURAL_ONLY
      auto data = i == 0 ? std::move(first) : renderCall(m, variant, sr);
#else
      auto data = render(m, variant, sr);
#endif
      wav(path.str() + ".wav", data, sr, bits, match);
    }
  }
  if (!total)
    throw runtime_error("usage: [list|all|preset-id] "
                        "[pitch] [options]");
} catch (const exception &e) {
  cerr << e.what() << '\n';
  return 1;
}
