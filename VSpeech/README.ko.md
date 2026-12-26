[![VSpeech · 영어와 한국어 음성 합성 및 음성 변환](assets/vspeech.svg)](https://scpark20.github.io/VSpeech/?lang=ko)

<h3 align="center">한 목소리로 두 언어를, 한 문장을 여덟 목소리로.</h3>

<p align="center">
  VSpeech는 짧은 녹음 속 목소리로 영어와 한국어 문장을 읽습니다.<br>
  말의 내용과 리듬을 살리면서 녹음 속 목소리를 바꿀 수도 있습니다.
</p>

<p align="center">
  <a href="https://scpark20.github.io/VSpeech/?lang=ko"><b>▶ VSpeech 듣기</b></a> · <a href="https://scpark20.github.io/VSpeech/?lang=ko#vc">목소리 비교</a> · <a href="#아키텍처">아키텍처</a> · <a href="./README.md">English</a>
</p>

## 음성 예제

**같은 목소리로 영어와 한국어를 들어보세요.** 화자 번호 옆의 버튼을 누르면 참조 음성에 이어 VSpeech가 영어와 한국어로 읽은 문장이 차례로 재생됩니다.

[![여덟 화자의 참조 음성과 영어·한국어 합성 음성 16개 듣기](assets/listen.svg)](https://scpark20.github.io/VSpeech/?lang=ko#tts)

## 음성 변환

**문장을 듣다가 목소리를 바꿔 보세요.** Speaker 01 행에서 Speaker 02와 Speaker 06을 번갈아 누르면 같은 위치에서 재생이 이어집니다. 말의 리듬과 쉼은 그대로 두고 음색이 어떻게 달라지는지 들어보세요.

[![Speaker 01의 참조 음성과 같은 발화를 두 목소리로 변환한 결과 비교](assets/compare.svg)](https://scpark20.github.io/VSpeech/?lang=ko#vc)

## 아키텍처

두 모델 모두 ECAPA-TDNN 인코더로 참조 음성에서 화자의 음색을 추출합니다. 발화 내용과 타이밍, 음높이를 얻는 방식에서 차이가 납니다.

![음성 합성은 텍스트에서 발화 특징을 예측하고 음성 변환은 녹음에서 특징을 추출합니다. 각 디코더는 참조 화자의 음색을 반영합니다.](assets/architecture.svg)

**음성 합성** 모델은 영문 기호나 한글 자모를 소리가 날 시점에 맞춰 배치하고 발화 특징과 음높이를 예측합니다. DVAE 디코더가 예측값과 참조 음색을 결합해 파형 생성기에 전달합니다.

**음성 변환** 모델은 원래 녹음에서 ContentVec으로 발화 내용을, RAPT로 음높이를 추출합니다. 확산 디코더가 이 정보에 목표 화자의 음색을 반영하고, 파형 생성기가 이를 소리로 바꿉니다.
