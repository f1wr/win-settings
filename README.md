<div align="center">
  <img src="./public/icons.svg" alt="How to Setting my Windows" width="84" height="84" />
  <h1>How to Setting my Windows</h1>
  <p>
    윈도우 10/11 클린 설치 가이드부터 PC 사양 기반 드라이버 추천, 필수 프로그램 설치와 시스템 최적화 트윅까지<br />
    한 곳에서 끝낼 수 있는 <strong>올인원 Windows 세팅 도구 &amp; PowerShell 스크립트 생성기</strong>입니다.
  </p>

  <p>
    <a href="https://win-settings.vercel.app">
      <img src="https://img.shields.io/badge/Live_Demo-win--settings.vercel.app-0071e3?style=for-the-badge&logo=vercel&logoColor=white" alt="Live Demo" />
    </a>
    <a href="https://github.com/f1wr/win-settings/issues">
      <img src="https://img.shields.io/badge/App_Request-GitHub_Issues-181717?style=for-the-badge&logo=github&logoColor=white" alt="App Request" />
    </a>
  </p>

  <p>
    <img src="https://img.shields.io/badge/React-20232A?style=flat-square&logo=react&logoColor=61DAFB" alt="React" />
    <img src="https://img.shields.io/badge/Vite-646CFF?style=flat-square&logo=vite&logoColor=white" alt="Vite" />
    <img src="https://img.shields.io/badge/Tailwind_CSS-38B2AC?style=flat-square&logo=tailwind-css&logoColor=white" alt="Tailwind CSS" />
    <img src="https://img.shields.io/badge/PowerShell-5391FE?style=flat-square&logo=powershell&logoColor=white" alt="PowerShell" />
  </p>
</div>

---

## ✨ 주요 기능

### 1. 큐레이션된 83개 프로그램 (10개 카테고리)
* **지원 카테고리:** 웹 브라우저 · 필수 유틸리티 · 메신저/협업 · 미디어/캡처 · 문서/생산성 · 게이밍/런타임 · 보안/네트워크 · 하드웨어/시스템 점검 · 개발 도구/터미널 · AI 데스크톱 앱
* `winget` / `msstore` 자동 설치 및 공식 다운로드 페이지 열기(`direct`) 통합 지원
* 카테고리별 직관적인 정렬 (**추천 → 영문순 → 한글순**, `게이밍/런타임`은 런처·게임·트래커 → VPN·핑 최적화 → 캡처·최적화 → 런타임 그룹별 이름순)

### 2. 안정적인 `winget` 자동 복구 및 폴백 로직
* 구버전 또는 미설치 `winget` 환경 자동 감지 및 최신화
* `0x80073cf3` 등 MSIX/UWP 종속성 누락 오류 시 필수 런타임(`VCLibs`, `UI.Xaml`) 자동 설치 후 재시도
* **특수 앱 대응:** 설치 경로 프롬프트가 뜨는 앱(`Battle.net`)은 기본 경로(`C:\Program Files (x86)\Battle.net`)를 자동 지정하고, 해시 불일치·404·저장소 미지원 오류 발생 시 공식 다운로드 페이지를 자동으로 열어 요약 안내

### 3. 윈도우 초기 설정 트윅 (18종)
| 분류 | 포함 항목 |
| :--- | :--- |
| **탐색기 · 작업 표시줄** | 파일 확장명·숨김 파일 표시, '내 PC' 기본 실행, 최근 사용 항목 숨기기, Windows 10 방식 우클릭 메뉴(구버전·최신 빌드 동시 적용), 작업 표시줄 왼쪽 정렬, 검색 상자·위젯 숨기기(정책 키 대응), 날짜 요일 표시 |
| **전원 · 성능** | 최대 절전 모드 끄기, 고성능/최고의 성능 전원 옵션, 디스플레이 꺼짐 비활성화, GameDVR 비활성화 |
| **입력 장치** | 마우스 가속(포인터 정확도 향상) 끄기 및 키보드 반응 속도 설정 제어판 바로 열기 |
| **시스템 · 보안** | 맞춤형 광고 ID 비활성화, 윈도우 업데이트 일시 정지(3000년), HVCI(메모리 무결성) 강제 활성화 |

### 4. Windows 드라이버 허브 탭 (무설치 PC 사양 스캔)
* **무설치 PowerShell 사양 스캔:** 별도 프로그램 설치 없이 Windows 내장 `Get-CimInstance` 1줄 명령어로 CPU·GPU·메인보드·네트워크 어댑터 정보를 읽어 자동으로 이 페이지에 표시 (외부 서버 전송 없음)
* **WebGL GPU 자동 감지:** 스캔 전에도 브라우저에서 GPU 정보를 보조 감지해 해당하는 드라이버를 우선 강조
* **맞춤형 드라이버 추천:** 감지된 부품에 맞는 공식 드라이버(NVIDIA · AMD · Intel), 메인보드·노트북 제조사 지원 페이지 12곳, 보조 도구(Realtek 랜 · DDU · NVCleanstall 등)에 추천 배지 자동 표시
* **권장 설치 순서 안내:** 포맷 직후 `① 메인보드 칩셋 → ② GPU → ③ 랜/Wi-Fi·오디오` 순서 가이드 제공

### 5. Windows 설치 가이드 탭
* **설치 USB 제작 3종 안내:** `Rufus` · `Ventoy` · `Microsoft 공식 도구`
* **Ventoy Secure Boot 가이드:** 최초 1회 Key Enroll(MOK Manager) 절차 및 GIF 확대 보기 지원
* **부팅 및 문제 해결:** 제조사별 BIOS·부팅 메뉴 단축키 표, 설치 중 유용한 명령어(`oobe\bypassnro`, `start ms-cxh:localonly` 등) 원클릭 복사, 자주 묻는 문제 해결(FAQ)

### 6. 편의 기능
* **원클릭 프리셋:** `기본` / `게이밍` / `개발자` / `사무·업무` 구성을 버튼 한 번으로 적용 (전체 프리셋에 Windows 10 우클릭 메뉴 포함)
* **유연한 스크립트 출력:** 한 줄 실행 명령어(`irm "https://win-settings.vercel.app/i?..." | iex`) 복사, 전체 스크립트 복사, UTF-8 BOM 포함 `.ps1` 파일 다운로드 + 실행 정책 안내 모달 제공
  * 프리셋 단축 예시: `irm "https://win-settings.vercel.app/i?preset=gaming" | iex`
  * Vercel Serverless Function(`api/install.js`)이 등록된 앱·트윅 ID만 화이트리스트 검증해 실시간 생성 (별도 저장 없음)
* **URL 설정 공유:** 현재 선택한 앱과 트윅 구성 또는 프리셋(`?preset=gaming`)을 링크 하나로 그대로 공유
* **다크 모드 & 단축키:** 라이트/다크 테마 전환, `Ctrl K` / `/` 빠른 검색(한글 별칭·초성 포함) 지원
* **보조 도구 연결:** Windows/Office 인증(별도 실행 또는 통합 스크립트 `?act=1` 포함 선택), Adobe GenP 가이드, Malware Zero Kit, 구라 제거기 빠른 이동

---

## 🚀 사용 방법

1. [**win-settings.vercel.app**](https://win-settings.vercel.app)에 접속해 필요에 따라 **`설치 가이드` → `드라이버` → `세팅 도구`** 순서로 진행합니다.
2. **세팅 도구**에서 설치할 앱과 적용할 트윅(또는 프리셋)을 선택한 뒤 **명령어 복사**(`irm ".../i?..." | iex`), **전체 코드 복사**, 또는 **`.ps1` 저장** 버튼을 클릭합니다.
3. Windows에서 **PowerShell(또는 Windows 터미널)을 관리자 권한으로 실행**한 뒤, 복사한 명령어를 붙여넣고 `Enter`를 누릅니다.
   * `.ps1` 파일로 실행할 경우, 다운로드 시 표시되는 안내 모달에 따라 `Set-ExecutionPolicy RemoteSigned -Scope CurrentUser`를 먼저 실행하거나 `-ExecutionPolicy Bypass` 옵션으로 바로 실행하세요.

> [!NOTE]
> 모든 스크립트와 PC 사양 스캔 명령어는 사용자가 PowerShell에 직접 붙여넣기 전까지 PC에서 아무것도 실행하지 않습니다. 한 줄 명령어(`/i`) 사용 시 선택한 앱·트윅 ID만 스크립트 생성을 위해 Vercel 함수로 전달되며 저장되지 않습니다. (드라이버 스캔 정보는 URL 해시 `#`로 브라우저에서만 처리됩니다.)

---

## 🛠️ 기술 스택

| 영역 | 기술 |
| :--- | :--- |
| **Frontend** | React, Vite |
| **Styling** | Tailwind CSS v4, Pretendard |
| **Deployment** | Vercel (GitHub 자동 배포) |

---

## 💻 로컬 실행 방법

```bash
git clone https://github.com/f1wr/win-settings.git
cd win-settings
npm install
npm run dev
```

---

## 📮 앱 추가 요청 및 기여

원하는 프로그램이 목록에 없거나 드라이버 링크·가이드 수정이 필요한 경우 [**GitHub Issues**](https://github.com/f1wr/win-settings/issues)에 남겨주세요.