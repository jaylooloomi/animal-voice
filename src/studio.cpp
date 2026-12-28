#ifdef PROCEDURAL_ONLY
#include "procedural.h"
constexpr auto stateTag = "AnimalSynth";
#else
#include "BinaryData.h"
constexpr auto stateTag = "AnimalStudio";
#endif
#include "engine.h"
#include <juce_audio_utils/juce_audio_utils.h>
#include <sstream>
using namespace juce;

class Instrument final : public AudioProcessor {
  using State = AudioProcessorValueTreeState;
  static std::vector<animal::Model> readBank() {
#ifdef PROCEDURAL_ONLY
    return animal::proceduralBank();
#else
    std::istringstream data(
        std::string(BinaryData::voices_txt, BinaryData::voices_txtSize));
    std::istringstream detail(
        std::string(BinaryData::detail_txt, BinaryData::detail_txtSize));
    return animal::load(data, &detail);
#endif
  }
  const std::vector<animal::Model> models = readBank();
  State::ParameterLayout layout() {
    State::ParameterLayout l;
    StringArray names;
    for (auto &m : models)
      names.add(m.id);
    l.add(std::make_unique<AudioParameterChoice>(ParameterID{"call", 1}, "Call",
                                                 names, 0));
    auto add = [&](String id, String title, float low, float high,
                   float value) {
      l.add(std::make_unique<AudioParameterFloat>(
          ParameterID{id, 1}, title, NormalisableRange<float>(low, high, .001f),
          value));
    };
    add("pitch", "Pitch", .65, 1.5, 1);
    add("duration", "Duration", .5, 2, 1);
    add("colour", "Formant envelope", .7, 1.4, 1);
    add("breath", "Breath", 0, 1, 0);
    add("variation", "Variation", 0, 1, 0);
    l.add(std::make_unique<AudioParameterInt>(ParameterID{"seed", 1}, "Seed", 1,
                                              99999, 1));
    add("level", "Output", 0, 1, .12);
    return l;
  }
  struct Slot {
    animal::Voice v;
    float gain = 0;
    int key = -1, remaining = 0;
  };
  std::array<Slot, 4> slots{};
  int cursor = 0, fade = 240;
  std::atomic<int> request{0};
  SmoothedValue<float> volume;

public:
  UndoManager undo;
  State state{*this, &undo, stateTag, layout()};

private:
  using Value = std::atomic<float> *;
  Value call = state.getRawParameterValue("call"),
        pitch = state.getRawParameterValue("pitch"),
        duration = state.getRawParameterValue("duration"),
        colour = state.getRawParameterValue("colour"),
        breath = state.getRawParameterValue("breath"),
        variation = state.getRawParameterValue("variation"),
        seed = state.getRawParameterValue("seed"),
        level = state.getRawParameterValue("level");
  void trigger(int key, float velocity) {
    auto &slot = slots[cursor++ % 4];
    cursor %= 4;
    auto &m = models[size_t(call->load())];
    double ratio = std::pow(2., (key - 60) / 12.);
    animal::Params p{std::clamp(pitch->load() * ratio, .65, 1.5),
                     duration->load(),
                     breath->load(),
                     variation->load(),
                     colour->load(),
                     uint32_t(seed->load())};
    slot.v.start(m, p, getSampleRate());
    slot.gain = float(m.gain) * velocity;
    slot.key = key;
    slot.remaining = 0;
  }
  void release(int key = -1) {
    for (auto &s : slots)
      if (s.key >= 0 && (key < 0 || s.key == key) && !s.remaining)
        s.remaining = fade;
  }

public:
  Instrument()
      : AudioProcessor(BusesProperties().withOutput(
            "Out", AudioChannelSet::stereo(), true)) {}
  void prepareToPlay(double sr, int) override {
    slots = {};
    fade = std::max(1, int(sr * .006));
    volume.reset(sr, .01);
    volume.setCurrentAndTargetValue(level->load());
  }
  void releaseResources() override {}
  void play() { request.store(1); }
  void stop() { request.store(-1); }
  void processBlock(AudioBuffer<float> &out, MidiBuffer &midi) override {
    ScopedNoDenormals noDenormals;
    out.clear();
    int action = request.exchange(0);
    if (action) {
      release();
      if (action > 0)
        trigger(60, 1);
    }
    volume.setTargetValue(level->load());
    auto it = midi.cbegin();
    for (int i = 0; i < out.getNumSamples(); i++) {
      while (it != midi.cend() && (*it).samplePosition <= i) {
        auto data = *it++;
        if (data.numBytes != 3)
          continue;
        auto msg = data.getMessage();
        if (msg.isNoteOn())
          trigger(msg.getNoteNumber(), msg.getFloatVelocity());
        else if (msg.isNoteOff())
          release(msg.getNoteNumber());
        else if (msg.isAllNotesOff() || msg.isAllSoundOff())
          release();
      }
      float sum = 0;
      for (auto &s : slots)
        if (s.key >= 0) {
          float amp = s.remaining ? float(s.remaining) / fade : 1;
          sum += amp * s.gain * float(s.v.tick());
          if (!s.v.active() || (s.remaining && !--s.remaining))
            s.key = -1;
        }
      float y = std::clamp(volume.getNextValue() * sum, -.95f, .95f);
      for (int ch = 0; ch < out.getNumChannels(); ch++)
        out.setSample(ch, i, y);
    }
    midi.clear();
  }
  void getStateInformation(MemoryBlock &block) override {
    auto tree = state.copyState();
    tree.setProperty("schema", 1, nullptr);
    copyXmlToBinary(*tree.createXml(), block);
  }
  void setStateInformation(const void *bytes, int size) override {
    if (auto xml = getXmlFromBinary(bytes, size);
        xml && xml->hasTagName(stateTag) &&
        xml->getIntAttribute("schema", 1) == 1)
      state.replaceState(ValueTree::fromXml(*xml));
  }
  bool hasEditor() const override { return true; }
  AudioProcessorEditor *createEditor() override;
  const String getName() const override { return JucePlugin_Name; }
  bool acceptsMidi() const override { return true; }
  bool producesMidi() const override { return false; }
  double getTailLengthSeconds() const override { return 5; }
  int getNumPrograms() override { return 1; }
  int getCurrentProgram() override { return 0; }
  void setCurrentProgram(int) override {}
  const String getProgramName(int) override { return {}; }
  void changeProgramName(int, const String &) override {}
};
class Panel final : public AudioProcessorEditor {
  Instrument &synth;
  GenericAudioProcessorEditor controls;
  TextButton play{"Play"}, stop{"Stop (Esc)"}, undo{"Undo"}, swap{"A / B"},
      save{"Save"}, open{"Open"};
  ValueTree alternate;
  std::unique_ptr<FileChooser> chooser;
  void file(bool writing) {
    chooser = std::make_unique<FileChooser>(JucePlugin_Name " preset", File{},
                                            "*.animal");
    chooser->launchAsync(
        (writing ? FileBrowserComponent::saveMode |
                       FileBrowserComponent::warnAboutOverwriting
                 : FileBrowserComponent::openMode) |
            FileBrowserComponent::canSelectFiles,
        [this, writing](const FileChooser &dialog) {
          auto f = dialog.getResult();
          if (f == File{})
            return;
          MemoryBlock data;
          if (writing) {
            synth.getStateInformation(data);
            if (f.withFileExtension("animal").replaceWithData(data.getData(),
                                                              data.getSize()))
              return;
          } else if (f.getSize() < 1000000 && f.loadFileAsData(data)) {
            auto xml = AudioProcessor::getXmlFromBinary(data.getData(),
                                                        int(data.getSize()));
            if (xml && xml->hasTagName(stateTag) &&
                xml->getIntAttribute("schema", 1) == 1) {
              synth.setStateInformation(data.getData(), int(data.getSize()));
              return;
            }
          }
          AlertWindow::showMessageBoxAsync(MessageBoxIconType::WarningIcon,
                                           "Preset",
                                           "Cannot read or write this preset.");
        });
  }

public:
  Panel(Instrument &p)
      : AudioProcessorEditor(p), synth(p), controls(p),
        alternate(p.state.copyState()) {
    addAndMakeVisible(controls);
    for (auto b : {&play, &stop, &undo, &swap, &save, &open})
      addAndMakeVisible(b);
    play.onClick = [this] { synth.play(); };
    stop.onClick = [this] { synth.stop(); };
    undo.onClick = [this] { synth.undo.undo(); };
    swap.onClick = [this] {
      auto old = synth.state.copyState();
      synth.state.replaceState(alternate);
      alternate = old;
    };
    save.onClick = [this] { file(true); };
    open.onClick = [this] { file(false); };
    setWantsKeyboardFocus(true);
    setSize(660, controls.getHeight() + 80);
  }
  bool keyPressed(const KeyPress &key) override {
    if (key == KeyPress::escapeKey) {
      synth.stop();
      return true;
    }
    return false;
  }
  void resized() override {
    auto area = getLocalBounds().reduced(8);
    auto toolbar = area.removeFromTop(40);
    for (auto b : {&play, &stop, &undo, &swap, &save, &open})
      b->setBounds(toolbar.removeFromLeft(106).reduced(2));
    controls.setBounds(area);
  }
};
AudioProcessorEditor *Instrument::createEditor() { return new Panel(*this); }
AudioProcessor *JUCE_CALLTYPE createPluginFilter() { return new Instrument; }
