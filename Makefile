.DEFAULT_GOAL := synth
voice: src/main.cpp src/engine.h
	$(CXX) -Wall -Wextra -O3 -std=c++17 src/main.cpp -o voice

.PHONY: render
render: voice
	./voice all > catalog.txt
	awk 'BEGIN{print "const calls=["}{printf "[\"%s\",%s,%s],\n",$$1,$$2,$$4}END{print "]"}' catalog.txt > catalog.js
	python3 tools/waveforms.py

synth: src/main.cpp src/engine.h src/procedural.h src/meow.h src/bark.h src/articulation.h src/vocal.h
	$(CXX) -Wall -Wextra -O3 -std=c++17 -DPROCEDURAL_ONLY src/main.cpp -o synth
