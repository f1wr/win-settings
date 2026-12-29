// ============================================================================
// 3. Windows Install Guide 정적 데이터
// ============================================================================
export const INSTALL_METHODS = [
  {
    id: 'rufus',
    tabLabel: 'Rufus',
    title: 'Rufus',
    badge: '가장 추천 · 제한 우회',
    summary:
      'Windows 11 ISO를 이용해 TPM 2.0·RAM·온라인 계정 요구·BitLocker 자동 암호화 등을 해제한 맞춤형 설치 USB를 제작합니다.',
    links: [
      { label: 'Rufus 공식 다운로드', url: 'https://rufus.ie/ko/' },
      { label: 'Windows 11 ISO 다운로드', url: 'https://www.microsoft.com/software-download/windows11' }
    ],
    steps: [
      'Microsoft 공식 페이지에서 Windows 11 디스크 이미지(ISO) 파일을 다운로드합니다.',
      '8GB 이상의 빈 USB를 연결하고 Rufus를 실행한 뒤 ISO 파일을 선택합니다. 파티션 방식은 GPT, 대상 시스템은 UEFI (비 CSM)로 설정합니다.',
      '[시작]을 클릭하면 나타나는 Windows 사용자 환경 설정 팝업에서 TPM 2.0·RAM 제한 제거, 온라인 Microsoft 계정 요구 제거, BitLocker 자동 장치 암호화 비활성화 등 원하는 옵션을 체크합니다.',
      '제작 완료 후 재부팅하여 아래 BIOS 부트 메뉴로 USB를 선택해 클린 설치를 진행합니다.'
    ]
  },
  {
    id: 'ventoy',
    tabLabel: 'Ventoy',
    title: 'Ventoy',
    badge: '멀티 부팅 · ISO 복사 방식',
    summary:
      'USB를 매번 포맷할 필요 없이 Ventoy 파티션에 여러 OS의 ISO 파일을 그대로 복사해 두고 부팅 시 선택해 설치할 수 있습니다.',
    links: [
      { label: 'Ventoy 공식 다운로드', url: 'https://www.ventoy.net/en/download.html' },
      { label: 'Secure Boot 공식 문서', url: 'https://www.ventoy.net/en/doc_secure.html' }
    ],
    steps: [
      'Ventoy2Disk.exe를 실행하고 상단 메뉴에서 Option > Secure Boot Support 체크 여부(v1.0.76 이상 기본 활성)와 Partition Style > GPT를 확인한 뒤 Install을 클릭합니다.',
      '설치가 끝나면 탐색기에 생성된 Ventoy 파티션에 Windows 11 ISO 파일을 그대로 복사합니다. (Linux 등 다른 ISO도 함께 넣어둘 수 있습니다.)',
      'USB로 부팅한 뒤 Ventoy 메뉴에서 원하는 Windows ISO를 선택해 설치를 진행합니다.'
    ],
    hasSecureBootGuide: true
  },
  {
    id: 'microsoft',
    tabLabel: 'Microsoft 공식 도구',
    title: 'Microsoft 공식 도구 (Media Creation Tool)',
    badge: '순정 권장 · 별도 프로그램 불필요',
    summary:
      '별도의 서드파티 프로그램 없이 Microsoft 공식 유틸리티만으로 가장 안전하게 순정 Windows 11 설치 USB를 만듭니다.',
    links: [
      { label: 'Microsoft 공식 다운로드', url: 'https://www.microsoft.com/software-download/windows11' }
    ],
    steps: [
      'Microsoft 공식 페이지에서 Windows 11 설치 미디어 만들기(MediaCreationTool)를 다운로드하여 실행합니다.',
      '사용권 계약에 동의한 뒤 언어(한국어)와 에디션(Windows 11)이 올바르게 선택되었는지 확인합니다.',
      '사용할 미디어에서 [USB 플래시 드라이브]를 선택하고 8GB 이상의 빈 USB 드라이브를 지정합니다.',
      '자동 다운로드 및 설치 USB 제작이 완료되면 재부팅하여 BIOS 부트 메뉴로 클린 설치를 진행합니다.'
    ]
  }
];

export const VENTOY_MOK_STEPS = [
  '첫 부팅 시 파란색 Verification failed 창에서 Enter → Press any key to perform MOK management 화면에서 아무 키나 입력합니다.',
  'Enroll key from disk → VTOYEFI 파티션을 선택합니다.',
  'ENROLL_THIS_KEY_IN_MOKMANAGER.cer 파일을 선택합니다.',
  'Continue → Yes → Reboot을 선택합니다. (PC당 최초 1회만 진행하면 이후 Secure Boot를 끄지 않고 바로 부팅 가능합니다.)',
  '참고 팁: 일부 ThinkPad·Dell·Surface 등에서는 BIOS에서 Allow Microsoft 3rd-Party UEFI CA 옵션 활성화가 필요할 수 있습니다.'
];

export const SETUP_COMMANDS = [
  { label: 'OOBE 네트워크 우회 (인터넷 없이 로컬 계정 생성)', cmd: 'oobe\\bypassnro' },
  { label: '로컬 계정 화면 즉시 호출 (최신 24H2+ 빌드용)', cmd: 'start ms-cxh:localonly' },
  { label: 'Windows 버전 및 빌드 확인', cmd: 'winver' },
  { label: '최대 절전 모드 끄기 (C드라이브 용량 확보)', cmd: 'powercfg -h off' }
];

export const BIOS_SHORTCUTS = [
  { vendor: 'ASUS', bios: 'F2 / Del', bootMenu: 'F8' },
  { vendor: 'MSI', bios: 'Del', bootMenu: 'F11' },
  { vendor: 'GIGABYTE', bios: 'Del', bootMenu: 'F12' },
  { vendor: 'ASRock', bios: 'F2 / Del', bootMenu: 'F11' },
  { vendor: '삼성 (Samsung)', bios: 'F2', bootMenu: 'F10' },
  { vendor: 'LG (그램 등)', bios: 'F2', bootMenu: 'F10' },
  { vendor: 'Lenovo', bios: 'F1 / F2', bootMenu: 'F12' },
  { vendor: 'HP', bios: 'F10 / Esc', bootMenu: 'F9' },
  { vendor: 'Dell', bios: 'F2', bootMenu: 'F12' }
];

export const INSTALL_FAQS = [
  {
    q: '부팅 메뉴에서 설치 USB가 보이지 않아요.',
    a: 'USB가 PC 뒷면 메인보드 직결 포트에 꽂혀 있는지 확인하세요. BIOS에서 Fast Boot(빠른 부팅)를 끄거나, UEFI 부팅 옵션이 활성화되어 있는지 점검한 뒤 다른 USB 포트로 다시 시도해 보세요.'
  },
  {
    q: '"이 디스크에 Windows를 설치할 수 없습니다 (GPT/MBR 오류)"가 뜹니다.',
    a: '해당 드라이브에 중요한 데이터가 없다면 설치 화면에서 Shift + F10을 열고 diskpart → list disk → select disk [번호] → clean → convert gpt 순서로 입력하면 해결됩니다. (clean 실행 시 해당 디스크 전체가 초기화되니 번호를 꼭 확인하세요.)'
  },
  {
    q: 'oobe\\bypassnro 명령어가 먹히지 않는 최신 빌드예요.',
    a: '최신 Windows 11 빌드에서는 bypassnro 스크립트가 제거된 경우가 있습니다. Shift + F10으로 연 명령 프롬프트에서 start ms-cxh:localonly를 입력하면 로컬 계정 생성 창이 바로 열립니다.'
  },
  {
    q: '설치 직후 인터넷(Wi-Fi/유선랜)이 안 잡혀요.',
    a: '설치 전 USB에 담아둔 메인보드 제조사 랜카드 드라이버를 먼저 설치하세요. 스마트폰을 USB 테더링으로 PC에 연결해 Windows 업데이트로 드라이버를 받는 방법도 매우 빠릅니다.'
  }
];

// ============================================================================
// 3-B. Windows Driver Hub 정적 데이터
// ============================================================================
export const DRIVER_INSTALL_ORDER = [
  {
    step: '01',
    title: '메인보드 칩셋',
    desc: 'CPU·PCIe·USB 컨트롤러가 제 성능을 내도록 가장 먼저 설치합니다.'
  },
  {
    step: '02',
    title: '그래픽카드 (GPU)',
    desc: '게임 성능과 고주사율·다중 모니터 출력을 위해 공식 드라이버를 설치합니다.'
  },
  {
    step: '03',
    title: '랜 / Wi-Fi · 오디오',
    desc: '메인보드 지원 페이지 또는 자동 감지 도구로 네트워크와 사운드를 마무리합니다.'
  }
];

export const DRIVER_ESSENTIALS = [
  {
    id: 'nvidia-app-driver',
    vendor: 'NVIDIA',
    category: 'GPU',
    name: 'NVIDIA App (지포스 드라이버)',
    badge: '자동 감지 · 권장',
    description: 'RTX / GTX 시리즈 최신 Game Ready 드라이버 자동 설치 및 업데이트',
    url: 'https://www.nvidia.com/ko-kr/software/nvidia-app/',
    color: '#76B900',
    matchKeywords: { gpu: ['nvidia', 'geforce', 'rtx', 'gtx', 'quadro'] }
  },
  {
    id: 'nvidia-manual-driver',
    vendor: 'NVIDIA',
    category: 'GPU',
    name: 'NVIDIA 공식 드라이버 수동 검색',
    badge: '드라이버 단독',
    description: 'NVIDIA App 없이 순수 그래픽 드라이버(.exe)만 직접 검색해 다운로드',
    url: 'https://www.nvidia.com/ko-kr/drivers/',
    color: '#76B900',
    matchKeywords: { gpu: ['nvidia', 'geforce', 'rtx', 'gtx', 'quadro'] }
  },
  {
    id: 'amd-adrenalin',
    vendor: 'AMD',
    category: 'GPU · 통합',
    name: 'AMD Adrenalin & 자동 감지 도구',
    badge: '자동 감지 · 권장',
    description: 'Radeon 그래픽카드 및 Ryzen 내장 그래픽·칩셋을 한 번에 감지해 설치',
    url: 'https://www.amd.com/ko/support/download/drivers.html',
    color: '#ED1C24',
    matchKeywords: { gpu: ['amd', 'radeon'], cpu: ['amd', 'ryzen'] }
  },
  {
    id: 'amd-chipset-driver',
    vendor: 'AMD',
    category: '칩셋',
    name: 'AMD Ryzen 칩셋 드라이버',
    badge: '라이젠 필수',
    description: 'AM4 / AM5 메인보드 전원 관리·코어 스케줄링 최적화 필수 드라이버',
    url: 'https://www.amd.com/ko/support/download/drivers.html',
    color: '#ED1C24',
    matchKeywords: { cpu: ['amd', 'ryzen'] }
  },
  {
    id: 'intel-dsa',
    vendor: 'Intel',
    category: '칩셋 · Wi-Fi · GPU',
    name: 'Intel 드라이버 및 지원 도우미 (DSA)',
    badge: '자동 감지 · 권장',
    description: '인텔 칩셋, Wi-Fi, 블루투스, 내장/Arc 그래픽 드라이버를 자동으로 검색·설치',
    url: 'https://www.intel.co.kr/content/www/kr/ko/support/detect.html',
    color: '#0071C5',
    matchKeywords: {
      cpu: ['intel'],
      gpu: ['intel', 'uhd', 'iris', 'arc'],
      net: ['intel']
    }
  },
  {
    id: 'intel-download-center',
    vendor: 'Intel',
    category: 'GPU · 칩셋',
    name: 'Intel 공식 다운로드 센터',
    badge: '수동 검색',
    description: 'Intel Arc 그래픽, 유선랜(I225/I226), 무선랜(AX200/BE200) 드라이버 직접 다운로드',
    url: 'https://www.intel.co.kr/content/www/kr/ko/download-center/home.html',
    color: '#0071C5',
    matchKeywords: { gpu: ['intel', 'arc'], net: ['intel'] }
  }
];

export const MOTHERBOARD_VENDORS = [
  {
    id: 'asus',
    name: 'ASUS',
    sub: 'ROG · TUF · PRIME · MyASUS',
    url: 'https://www.asus.com/kr/support/download-center/',
    keywords: ['asus', 'asustek']
  },
  {
    id: 'msi',
    name: 'MSI',
    sub: 'MPG · MAG · PRO · 노트북',
    url: 'https://kr.msi.com/support/download',
    keywords: ['msi', 'micro-star']
  },
  {
    id: 'gigabyte',
    name: 'GIGABYTE',
    sub: 'AORUS · Gaming · Ultra Durable',
    url: 'https://www.gigabyte.com/kr/Support',
    keywords: ['gigabyte', 'aorus']
  },
  {
    id: 'asrock',
    name: 'ASRock',
    sub: 'Taichi · Steel Legend · Phantom',
    url: 'https://www.asrock.com/support/index.kr.asp',
    keywords: ['asrock']
  },
  {
    id: 'samsung',
    name: '삼성전자 (Samsung)',
    sub: '갤럭시 북 · Samsung Device Care',
    url: 'https://www.samsungsvc.co.kr/download',
    keywords: ['samsung']
  },
  {
    id: 'lg',
    name: 'LG전자',
    sub: 'LG 그램 · 울트라PC · LG Update',
    url: 'https://www.lge.co.kr/support/solutions-20153165094477',
    keywords: ['lg electronics', 'lg ']
  },
  {
    id: 'lenovo',
    name: 'Lenovo',
    sub: 'ThinkPad · Legion · Lenovo Vantage',
    url: 'https://pcsupport.lenovo.com/kr/ko/',
    keywords: ['lenovo']
  },
  {
    id: 'hp',
    name: 'HP',
    sub: 'OMEN · Victus · Support Assistant',
    url: 'https://support.hp.com/kr-ko/drivers/laptops',
    keywords: ['hp', 'hewlett']
  },
  {
    id: 'dell',
    name: 'Dell',
    sub: 'XPS · Alienware · Inspiron',
    url: 'https://www.dell.com/support/home/ko-kr?app=drivers',
    keywords: ['dell']
  },
  {
    id: 'razer',
    name: 'Razer (레이저)',
    sub: 'Blade 노트북 · Razer Synapse',
    url: 'https://www.razer.com/kr-kr/pc/software',
    keywords: ['razer']
  },
  {
    id: 'hansung',
    name: '한성컴퓨터',
    sub: 'TFG · 올데이롱 · 드라이버 자료실',
    url: 'https://www.superstore.co.kr/customer_center/list.html?cc_menu=tbl_cc_download#tbl_cc_download',
    keywords: ['hansung', 'monster', '한성']
  },
  {
    id: 'acer',
    name: 'Acer (에이서)',
    sub: 'Predator · Nitro · Swift',
    url: 'https://www.acer.com/kr-ko/support/drivers-and-manuals',
    keywords: ['acer']
  }
];

export const DRIVER_UTILITIES = [
  {
    id: 'realtek-lan',
    name: 'Realtek 유선랜(PCIe) 드라이버',
    badge: '네트워크',
    description: '대부분의 메인보드에 탑재된 Realtek 1G / 2.5G 유선랜 공식 드라이버',
    url: 'https://www.realtek.com/Download/List?cate_id=584',
    matchKeywords: { net: ['realtek'] }
  },
  {
    id: 'ddu',
    name: 'DDU (Display Driver Uninstaller)',
    badge: '클린 제거',
    description: '그래픽카드 교체 또는 드라이버 충돌 시 잔여 파일·레지스트리를 완전히 제거',
    url: 'https://www.wagnardsoft.com/display-driver-uninstaller-DDU-',
    matchKeywords: {}
  },
  {
    id: 'nvcleanstall',
    name: 'NVCleanstall',
    badge: 'NVIDIA 경량화',
    description: 'NVIDIA 드라이버에서 텔레메트리 등 불필요한 구성 요소를 빼고 깔끔하게 설치',
    url: 'https://www.techpowerup.com/nvcleanstall/',
    matchKeywords: { gpu: ['nvidia', 'geforce', 'rtx', 'gtx'] }
  },
  {
    id: 'snappy-origin',
    name: 'Snappy Driver Installer Origin',
    badge: '오프라인 통합',
    description: '구형 PC나 드라이버를 찾기 어려운 장치의 드라이버를 오픈소스로 검색·설치',
    url: 'https://www.glenn.delahoy.com/snappy-driver-installer-origin/',
    matchKeywords: {}
  }
];

export const SAMPLE_SPECS = [
  {
    label: 'AMD + NVIDIA + ASUS 예시',
    cpu: 'AMD Ryzen 7 7800X3D 8-Core Processor',
    gpu: 'NVIDIA GeForce RTX 4070 SUPER',
    mb: 'ASUSTeK COMPUTER INC. TUF GAMING B650-PLUS WIFI',
    net: 'Realtek PCIe 2.5GbE Family Controller, MediaTek Wi-Fi 6E'
  },
  {
    label: 'Intel + AMD + MSI 예시',
    cpu: '14th Gen Intel(R) Core(TM) i5-14600K',
    gpu: 'AMD Radeon RX 7800 XT',
    mb: 'Micro-Star International Co., Ltd. MAG B760 TOMAHAWK WIFI',
    net: 'Intel(R) Wi-Fi 6E AX211, Realtek PCIe 2.5GbE'
  }
];
