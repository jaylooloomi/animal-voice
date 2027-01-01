[繁體中文](README.md) · **English**

# AnimalVoice · 動物之聲

Tap a cat to hear a drawn-out meow. Put two Java sparrow chirps on the beat and let a dog take the next one. AnimalVoice uses C++ to synthesize 1,200 calls across 24 animal categories. Listen, tune a call, arrange a rhythm, and export a WAV right in your browser.

**[Open the soundboard](https://jaylooloomi.github.io/animal-voice/?lang=en)** · [Open the synth](https://jaylooloomi.github.io/animal-voice/synth.html?lang=en) · [Try lion preset 50](https://jaylooloomi.github.io/animal-voice/?lang=en#wild=lion50) · [Download the source ZIP](https://github.com/jaylooloomi/animal-voice/archive/refs/heads/main.zip)

If your pet is nearby, start at low volume, play one short call at a time, and leave room for them to walk away. Stop if they move away or seem uneasy. We haven’t verified what these calls mean to animals or whether they can convey a message.

| Library · Listen | Create · Make a beat | Games · Name that sound |
| :---: | :---: | :---: |
| [![Cat calls with waveforms and play buttons](docs/screenshots/library-en.png)](https://jaylooloomi.github.io/animal-voice/?lang=en) | [![Synth, piano, band, and sequencer](docs/screenshots/create-en.png)](https://jaylooloomi.github.io/animal-voice/?lang=en#hub-create) | [![Daily quiz, sound pairs, and rhythm challenge](docs/screenshots/games-en.png)](https://jaylooloomi.github.io/animal-voice/?lang=en#hub-games) |

## Start with a chirp

1. [Open Java sparrow preset 37](https://jaylooloomi.github.io/animal-voice/synth.html?lang=en&animal=java&preset=37) and press Play. Shared links open silently.
2. Keep the original in A. Switch to B, select the same preset, and change the pitch and duration. Switch between A and B to hear how the ending changes.
3. To hear both versions together, turn on mixing and adjust the balance. Download the result as a WAV or share a link so someone else can keep editing.

Back in the Library, each animal starts with 10 distinct calls. Choose **All takes** to hear five variations of each call. To find a specific preset, open Search in the upper right and enter `dog50`. Press Enter once to find the card and again to play it.

## More ways to play

| Try this | Where to start |
| --- | --- |
| Get to know an animal | Compare calls in the [sound guide](https://jaylooloomi.github.io/animal-voice/?lang=en#guide), then choose a habitat and weather in the [park](https://jaylooloomi.github.io/animal-voice/?lang=en#park). |
| Build a rhythm | Tap an animal in [Band](https://jaylooloomi.github.io/animal-voice/?lang=en#band) to preview its call. Tap grid cells to place it on the beat. Adjust volume and stereo position for each track in the [Sequencer](https://jaylooloomi.github.io/animal-voice/?lang=en#timeline). |
| Test your ear | Play [Guess the animal](https://jaylooloomi.github.io/animal-voice/?lang=en#quiz), then try the five questions in the [Daily quiz](https://jaylooloomi.github.io/animal-voice/?lang=en#daily). |
| Make a personal soundboard | Tap the ♡ on a card and open [Mine](https://jaylooloomi.github.io/animal-voice/?lang=en#hub-mine) to play your favorites in order. Save at least two calls to adjust the pause between them or reverse the order. |

The interface supports 12 languages. Open **Mine** to switch languages, enable night mode, or reduce motion. Once the first online visit finishes caching the app, the soundboard and synth work offline.

## How the sounds work

The main library and the [wildlife library](https://jaylooloomi.github.io/animal-voice/?lang=en#wild) each contain 600 presets across 12 animal categories. Both C++ engines compile to WebAssembly and generate audio in the browser without playing recordings or sampled clips.

- **Main library** presets work with the synth, personal soundboard, and sequencer. Load a local recording in [Sound lab](https://jaylooloomi.github.io/animal-voice/?lang=en#lab) for a blind A/B comparison. The page decodes the file locally and never uploads it.
- **Wildlife library** presets use a [separate engine](src/wild.cpp). Switch between variations, inspect the spectrum, or download a WAV.
- The [main library measurements](reports/spectral.json) and [wildlife measurements](reports/wild-spectral.json) describe frequency content and changes in loudness. Similarity scores help flag calls that sound alike. They cannot tell you how realistic a call sounds to a listener.

## Run locally

Download and unzip the source. The repository includes the web build, so you only need Python 3 to serve it. From the project root, run the following command.

```sh
python3 -m http.server 8071 --bind 127.0.0.1
```

Open the [local soundboard](http://127.0.0.1:8071/?lang=en) or [local synth](http://127.0.0.1:8071/synth.html?lang=en).

## Build and verify

Use Make and a C++17 compiler to build the command-line synth and render a cat call.

```sh
make synth
./synth feline03 --match --breath .17 --seed 42
```

Use Node.js 18 or later to check both libraries. The first test compares all 600 main-library WAVs against the reference set. The second checks the 600 wildlife presets for duplicates, silence, and clipping.

```sh
node tests/test_expansion.js
node tests/test_wild.js
```

Rebuilding the web app requires WASI SDK 25. See the [development and verification notes (Traditional Chinese)](docs/PROJECT-NOTES.md) for build commands, browser tests, and details about historical audio sources.

[Synth manual](docs/SYNTH.md) · [Audio sources and credits](CREDITS) · [Report an issue](https://github.com/jaylooloomi/animal-voice/issues)

Legacy recordings and analysis models are available for reproducing earlier experiments. The default build excludes them. Check the rights for the code, artwork, and sounds separately before commercial use.
