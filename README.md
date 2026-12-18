# SEALOOK ON

저장소 루트에서 `python -m http.server 8080 --bind 127.0.0.1` 실행 후 [웹앱](http://127.0.0.1:8080/)을 여세요. 서버 없이 실행하려면 Python 3으로 `python bundle.py`를 실행한 뒤 상위 폴더의 SEALOOK-ON.html을 여세요. 공식 YouTube 영상은 인터넷 연결이 필요합니다.

## 씰룩 극장

우리 아이 홈캠에서 실제 고양이 놀이 영상을 10초마다 반복합니다. LIVE는 시연 표시이며 기기 시각을 표시합니다. 실제 카메라 접속, 녹화, 몰입도 분석은 하지 않습니다. 내 영상 선택으로 파일을 잠시 바꾸거나 js/theater.js 첫 줄의 HOMECAM_VIDEO_URL을 변경하세요. 기본 MP4를 교체할 때는 WebM과 포스터도 함께 교체하세요. 외부 영상에서 캡처하려면 서버가 CORS를 허용해야 합니다. Android 데모는 앱에 포함된 파일 또는 직접 고른 영상을 사용합니다.

## 별빛 언덕

쉼터에서 보호자 동의 후 입장하세요. 포토북에서 사진을 추가하고 인쇄 메뉴에서 PDF로 저장할 수 있습니다. 3D 추억 공간은 사진을 입체 배치한 가상 공간입니다. 화면을 좌우로 밀거나 액자를 눌러 보세요. 우리 아이 사진으로 배경이 투명한 PNG를 고르면 실사 예시 고양이를 교체할 수 있습니다. 사진으로 3D 모델을 생성하지 않습니다. 여기서 직접 고른 파일은 화면을 떠날 때 해제됩니다. 기존 기록과 편지는 기기별로 관리합니다.

## Android 테스트 설치본

Linux, JDK 21, zip, OpenSSL, Android SDK Platform 35 및 Build Tools 35.0.0 환경에서 ANDROID_HOME을 지정하고 `bash android/build.sh`를 실행하세요. 상위 폴더에 Android 8 이상용 SEALOOK-ON.apk가 생성됩니다. 매번 새 임시 서명을 쓰므로 재빌드한 APK는 기존 설치본과 서명이 다를 수 있습니다. 앱 삭제 시 기록도 삭제됩니다. 배포 시에는 별도로 관리하는 고정 키와 정식 배포 절차를 사용하세요.

## 미디어 출처

- assets/cat-playing.mp4, cat-playing.webm, cat-poster.jpg — [Cat playing with a round track toy](https://commons.wikimedia.org/wiki/File:Cat_playing_with_a_round_track_toy.webm), Clément Bucco-Lechat. 13.1초 지점부터 10초 발췌, 화면 자르기 및 1280×720 30fps 변환, 정지 화면 추출. 원본과 편집본 모두 [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/).
- assets/companion.png — [EUR cat transparent](https://commons.wikimedia.org/wiki/File:EUR_cat_transparent.png), Heikki Siltala / catza.net, [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/).
- 기존 앱의 Lucide 및 Lunar 라이선스는 각 LICENSE.txt 파일에 있습니다.
