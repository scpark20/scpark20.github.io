[![VSpeech · Adaptive Text-to-Speech and Voice Conversion in English and Korean](assets/vspeech.svg)](https://scpark20.github.io/VSpeech/?lang=en)

<h3 align="center">One voice in two languages. One sentence in eight voices.</h3>

<p align="center">
  VSpeech uses a short reference recording to read new text in English or Korean.<br>
  It can also change the voice in a recording while preserving the words and rhythm.
</p>

<p align="center">
  <a href="https://scpark20.github.io/VSpeech/?lang=en"><b>▶ Listen to VSpeech</b></a> · <a href="https://scpark20.github.io/VSpeech/?lang=en#vc">Compare voices</a> · <a href="#architecture">Architecture</a> · <a href="./README.ko.md">한국어</a>
</p>

## Audio Examples

**Hear the same voice switch languages.** Pick a speaker and play the row to hear a reference recording, then two new sentences synthesized in English and Korean.

[![Listen to 16 synthesized clips alongside eight reference recordings](assets/listen.svg)](https://scpark20.github.io/VSpeech/?lang=en#tts)

## Voice Conversion

**Switch voices mid-sentence.** Start with Speaker 01 and alternate between Speaker 02 and Speaker 06 in the same row. Listen for the change in timbre as the words and pauses continue.

[![Compare two target voices for the same utterance, with Speaker 01 as a voice reference](assets/compare.svg)](https://scpark20.github.io/VSpeech/?lang=en#vc)

## Architecture

Both paths use an ECAPA-TDNN encoder to capture the reference speaker’s timbre. What changes is where the words, timing and pitch come from.

![Text-to-speech predicts speech features from text. Voice conversion extracts them from a recording. Both paths use a reference voice to guide the decoder.](assets/architecture.svg)

**Text-to-Speech** aligns English symbols or Korean jamo to speech frames and predicts content features and pitch. A DVAE decoder combines these predictions with the speaker’s timbre to produce the input to the waveform generator.

**Voice Conversion** takes content features from ContentVec and estimates pitch with RAPT. A diffusion decoder uses the target timbre and source features to generate a new representation for the waveform generator.
