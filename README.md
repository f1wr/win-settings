# How to Setting my Windows

윈도우 10/11 포맷 및 초기 세팅 시 필요한 프로그램 설치와 시스템 최적화 트윅을 한 번에 처리할 수 있는 **PowerShell 스크립트 생성기**입니다.

🔗 **사이트 바로가기:** `https://win-settings.vercel.app`

---

## 주요 기능

* **큐레이션된 83개 프로그램 (10개 카테고리)**
  * 웹 브라우저, 필수 유틸리티, 메신저, 미디어, 문서, 게이밍, 보안·네트워크, 하드웨어 점검, 개발 도구, AI 데스크톱 앱 지원
  * `winget` 자동 설치 및 공식 다운로드 페이지 리다이렉트 통합 지원
  * 카테고리별 추천 앱 우선 정렬 (추천 → 영문순 → 한글순)
* **윈도우 초기 설정 트윅 (17종)**
  * 파일 확장명·숨김 파일 표시, 탐색기 '내 PC' 기본 실행, 최근 사용 항목 숨기기
  * 작업 표시줄 왼쪽 정렬, 검색 상자·위젯 숨기기, 날짜에 요일 표시
  * 최대 절전 모드 끄기, 고성능 전원 옵션, 마우스 가속 끄기, 키보드 반응 속도 최적화
  * GameDVR 비활성화, 윈도우 업데이트 일시 정지, HVCI(메모리 무결성) 강제 활성화 등
* **편의 기능**
  * **원클릭 프리셋:** 기본 / 게이밍 / 개발자 / 사무·업무 구성 즉시 적용
  * **스크립트 출력:** 클립보드 원클릭 복사 및 UTF-8 BOM 포함 `.ps1` 파일 다운로드
  * **설정 공유:** 현재 선택한 앱과 트윅 구성을 URL 링크로 공유
  * **보조 도구 연결:** Windows/Office 인증, Adobe GenP 가이드, Malware Zero Kit, 구라 제거기 빠른 이동

---

## 사용 방법

1. 사이트에서 설치할 프로그램과 적용할 윈도우 트윅을 선택합니다.
2. 하단 바에서 **명령어 복사** 또는 **`.ps1` 다운로드**를 클릭합니다.
3. Windows에서 **PowerShell(또는 Windows 터미널)을 관리자 권한으로 실행**한 뒤 붙여넣어 실행합니다.

---

## 기술 스택

* **Frontend:** React, Vite
* **Styling:** Tailwind CSS
* **Deployment:** Vercel

---

## 로컬 실행 방법

```bash
git clone [https://github.com/f1wr/win-settings.git](https://github.com/f1wr/win-settings.git)
cd win-settings
npm install
npm run dev
