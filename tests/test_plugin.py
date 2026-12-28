"""Run with a VST3 bundle path. Python dependencies: pedalboard, numpy."""
from pedalboard import load_plugin
import sys
import numpy as np

synth = load_plugin(sys.argv[1])
names = ('feline01', 'avian01') if '--procedural' in sys.argv else ('cat01','bird01')
for rate in (44100, 48000):
    for name in names:
        synth.call = name
        synth.breath = .2
        synth.pitch = 1.1
        state = synth.raw_state
        synth.pitch = .7
        synth.raw_state = state
        assert abs(float(synth.pitch)-1.1) < .002
        events = [(bytes([0x90, note, 100]), .01) for note in [56,60,63,65]]
        events.append((bytes([0xB0, 123, 0]), .25))
        audio = synth(events, duration=.5, sample_rate=rate, buffer_size=128)
        assert np.isfinite(audio).all()
        assert .0001 < abs(audio).max() < 1
        assert not audio[:,int(rate*.27):].any()
        print(name, rate, 'four notes, release, state OK')

# Simulate a host reopening a session in a separate instrument instance.
synth.variation = .5
synth.seed = 721
saved = synth.raw_state
expected = synth(events, duration=.5, sample_rate=48000, buffer_size=128)
del synth
restored = load_plugin(sys.argv[1])
restored.raw_state = saved
actual = restored(events, duration=.5, sample_rate=48000, buffer_size=128)
assert np.array_equal(expected, actual)
print('Fresh instance: identical audio after state restore')

if '--other' in sys.argv:
    other = load_plugin(sys.argv[sys.argv.index('--other')+1])
    other.pitch = .91
    other.raw_state = saved
    assert abs(float(other.pitch)-.91) < .002
    print('Different bank state rejected')
