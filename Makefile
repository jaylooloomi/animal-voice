voice: main.cpp engine.h
	$(CXX) -Wall -Wextra -O3 -std=c++17 main.cpp -o voice

.PHONY: render
render: voice
	./voice all > catalog.txt
	awk 'BEGIN{print "const calls=["}{printf "[\"%s\",%s,%s],\n",$$1,$$2,$$4}END{print "]"}' catalog.txt > catalog.js
	python3 waveforms.py

synth: main.cpp engine.h procedural.h
	$(CXX) -Wall -Wextra -O3 -std=c++17 -DPROCEDURAL_ONLY main.cpp -o synth
