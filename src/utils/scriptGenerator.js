import { CONFIG } from './config.js';

// PowerShell 단일 따옴표 문자열 이스케이프 헬퍼 (명령 주입 방지)
export function psQuote(value) {
  return `'${String(value ?? '').replace(/'/g, "''")}'`;
}

export function buildSetupScript({
  selectedApps,
  selectedTweaks,
  includeActivation,
  appById,
  tweakById,
  enableRestorePoint = true,
  enableTranscriptLog = true
}) {
  const isEmpty =
    !includeActivation && selectedApps.size === 0 && selectedTweaks.size === 0;

  if (isEmpty) {
    return [
      '# How to Setting my Windows · PowerShell Setup Script',
      '# 아래에서 설치할 앱이나 윈도우 초기 설정을 선택해 주세요.'
    ].join('\r\n');
  }

  const wingetApps = [];
  const directApps = [];

  selectedApps.forEach((id) => {
    const app = appById.get(id);
    if (!app) return;
    if (app.type === 'direct') {
      directApps.push(app);
    } else {
      wingetApps.push(app);
    }
  });

  const selectedTweakObjs = [];
  selectedTweaks.forEach((id) => {
    const tweak = tweakById.get(id);
    if (tweak) selectedTweakObjs.push(tweak);
  });

  const hasHighRiskTweak = selectedTweakObjs.some((t) => t.riskLevel === 'high');
  const needsReboot = selectedTweakObjs.some((t) => t.requiresReboot);

  const lines = [
    '# How to Setting my Windows · PowerShell Setup Script (관리자 권한 실행)',
    '# (.ps1 파일 실행 시 오류가 나면 먼저 Set-ExecutionPolicy RemoteSigned -Scope CurrentUser 를 실행하세요.)',
    "# (참고: 실행 중 창 내부를 클릭해 제목이 '선택'으로 바뀌면 일시정지됩니다. Enter 또는 Esc를 누르세요.)",
    '[Console]::OutputEncoding = [System.Text.Encoding]::UTF8',
    '$OutputEncoding = [System.Text.Encoding]::UTF8',
    "$ErrorActionPreference = 'Continue'",
    "$ProgressPreference = 'SilentlyContinue'",
    '[Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12',
    '',
    '# [사전 점검] 관리자 권한 확인',
    '$isAdmin = ([Security.Principal.WindowsPrincipal][Security.Principal.WindowsIdentity]::GetCurrent()).IsInRole([Security.Principal.WindowsBuiltInRole]::Administrator)',
    'if (-not $isAdmin) {',
    '    Write-Host "[중단] 이 스크립트는 관리자 권한 PowerShell에서 실행해야 합니다." -ForegroundColor Red',
    '    Write-Host "시작 메뉴에서 PowerShell을 우클릭 -> [관리자 권한으로 실행] 후 다시 실행해 주세요." -ForegroundColor Yellow',
    '    Read-Host "종료하려면 Enter 키를 누르세요"',
    '    exit 1',
    '}',
    '',
    '# [집계 변수] 성공 / 건너뜀 / 수동 위임 / 실패 항목 추적',
    '$stats = @{ Ok = 0; Skipped = 0; Manual = 0; Failed = 0 }',
    '$failedItems = @()',
    '$manualItems = @()'
  ];

  if (enableTranscriptLog) {
    lines.push('');
    lines.push('# [로그 저장] 실행 결과 자동 기록');
    lines.push('$logPath = Join-Path $env:USERPROFILE ("Desktop\\win-settings-log-{0}.txt" -f (Get-Date -Format "yyyyMMdd-HHmmss"))');
    lines.push('try {');
    lines.push('    Start-Transcript -Path $logPath -Force | Out-Null');
    lines.push('    Write-Host "실행 로그 저장 위치: $logPath" -ForegroundColor DarkGray');
    lines.push('} catch {');
    lines.push('    Write-Host "[안내] 로그 파일 생성을 건너뛰었습니다: $($_.Exception.Message)" -ForegroundColor DarkGray');
    lines.push('}');
  }

  if (includeActivation) {
    lines.push('');
    lines.push('# [0] Windows / Office 정품 인증 실행 (MAS)');
    lines.push('try {');
    lines.push(`    ${CONFIG.activationCmd}`);
    lines.push('    $stats.Ok++');
    lines.push('} catch {');
    lines.push('    $stats.Failed++');
    lines.push('    $failedItems += [PSCustomObject]@{ Name = "Windows/Office 인증 (MAS)"; Code = "EXCEPTION"; Reason = $_.Exception.Message }');
    lines.push('}');
  }

  if (wingetApps.length > 0) {
    lines.push('');
    lines.push('# [1] winget 환경 점검 및 MSIX/UWP 런타임 자동 복구 준비');
    lines.push('$wgTempDir = Join-Path $env:TEMP "win-settings-winget"');
    lines.push('New-Item -Path $wgTempDir -ItemType Directory -Force | Out-Null');
    lines.push('$script:msixDepsReady = $false');
    lines.push('');
    lines.push('function Download-FastFile {');
    lines.push('    param([string]$Url, [string]$OutFile)');
    lines.push('    if (Get-Command curl.exe -ErrorAction SilentlyContinue) {');
    lines.push('        & curl.exe -fL --connect-timeout 20 --retry 2 --progress-bar $Url -o $OutFile');
    lines.push('        if ($LASTEXITCODE -eq 0 -and (Test-Path $OutFile)) { return $true }');
    lines.push('    }');
    lines.push('    try {');
    lines.push('        Invoke-WebRequest -Uri $Url -OutFile $OutFile -UseBasicParsing -TimeoutSec 120');
    lines.push('        return (Test-Path $OutFile)');
    lines.push('    } catch {');
    lines.push('        Write-Host "      [다운로드 실패] $($_.Exception.Message)" -ForegroundColor Red');
    lines.push('        return $false');
    lines.push('    }');
    lines.push('}');
    lines.push('');
    lines.push('function Install-MsixRuntimeDeps {');
    lines.push('    if ($script:msixDepsReady) { return }');
    lines.push('    $depZip = Join-Path $wgTempDir "DesktopAppInstaller_Dependencies.zip"');
    lines.push('    $depDir = Join-Path $wgTempDir "deps"');
    lines.push('    Write-Host "   [1/3] 공식 MSIX 런타임 패키지(VCLibs x86/x64 등) 다운로드 중..." -ForegroundColor Yellow');
    lines.push('    $ok = Download-FastFile -Url "https://github.com/microsoft/winget-cli/releases/latest/download/DesktopAppInstaller_Dependencies.zip" -OutFile $depZip');
    lines.push('    if ($ok) {');
    lines.push('        Write-Host "   [2/3] 압축 해제 및 x86/x64 필수 런타임 등록 중..." -ForegroundColor DarkGray');
    lines.push('        Expand-Archive -Path $depZip -DestinationPath $depDir -Force');
    lines.push('        $archList = if ($env:PROCESSOR_ARCHITECTURE -eq "ARM64") { @("arm64", "x64", "x86") } else { @("x64", "x86") }');
    lines.push('        foreach ($a in $archList) {');
    lines.push('            $archPath = Join-Path $depDir $a');
    lines.push('            if (Test-Path $archPath) {');
    lines.push('                Get-ChildItem -Path $archPath -Include *.appx,*.msix -Recurse | ForEach-Object {');
    lines.push('                    try { Add-AppxPackage -Path $_.FullName -ErrorAction Stop } catch {}');
    lines.push('                }');
    lines.push('            }');
    lines.push('        }');
    lines.push('    }');
    lines.push('    $script:msixDepsReady = $true');
    lines.push('}');
    lines.push('');
    lines.push('function Invoke-WingetInstallAttempt {');
    lines.push('    param([string[]]$WgArgs, [string]$Name, [int[]]$AlreadyInstalledCodes)');
    lines.push('    $script:lastAttemptHandled = $false');
    lines.push('    & winget @WgArgs --silent');
    lines.push('    $code = $LASTEXITCODE');
    lines.push('    if ($code -eq 0) {');
    lines.push('        Write-Host "   [완료] $Name" -ForegroundColor Green');
    lines.push('        $stats.Ok++');
    lines.push('        $script:lastAttemptHandled = $true');
    lines.push('        return');
    lines.push('    }');
    lines.push('    if ($code -in $AlreadyInstalledCodes) {');
    lines.push('        Write-Host "   [건너뜀 · 이미 설치됨] $Name" -ForegroundColor DarkGray');
    lines.push('        $stats.Skipped++');
    lines.push('        $script:lastAttemptHandled = $true');
    lines.push('        return');
    lines.push('    }');
    lines.push('}');
    lines.push('');
    lines.push('function Invoke-StandardUserWinget {');
    lines.push('    param([string]$Id, [string]$Name, [string]$Src, [string]$Url)');
    lines.push('    Write-Host "   [일반 권한 순차 실행] $Name 설치 창이 종료될 때까지 대기합니다..." -ForegroundColor Yellow');
    lines.push('    try {');
    lines.push('        $cmdLine = "/c winget install --id $Id -e --source $Src --silent --accept-package-agreements --accept-source-agreements"');
    lines.push('        $proc = Start-Process -FilePath "runas.exe" -ArgumentList @("/trustlevel:0x20000", "`"cmd $cmdLine`"") -Wait -PassThru -ErrorAction Stop');
    lines.push('        if ($proc.ExitCode -eq 0) {');
    lines.push('            Write-Host "   [완료 · 일반 권한] $Name" -ForegroundColor Green');
    lines.push('            $stats.Ok++');
    lines.push('        } else {');
    lines.push('            Write-Host "   [실패/취소 · 일반 권한] $Name (종료 코드: $($proc.ExitCode))" -ForegroundColor Red');
    lines.push('            $stats.Failed++');
    lines.push('            $failedItems += [PSCustomObject]@{ Name = $Name; Code = $proc.ExitCode; Reason = "일반 권한 설치 실패 또는 취소" }');
    lines.push('            if ($Url) { Start-Process $Url }');
    lines.push('        }');
    lines.push('    } catch {');
    lines.push('        Write-Host "   [실패/취소 · 일반 권한] ${Name}: $($_.Exception.Message)" -ForegroundColor Red');
    lines.push('        $stats.Failed++');
    lines.push('        $failedItems += [PSCustomObject]@{ Name = $Name; Code = "RUNAS_FAIL"; Reason = $_.Exception.Message }');
    lines.push('        if ($Url) { Start-Process $Url }');
    lines.push('    }');
    lines.push('}');
    lines.push('');
    lines.push('$needWingetUpdate = $false');
    lines.push('if (-not (Get-Command winget -ErrorAction SilentlyContinue)) {');
    lines.push('    $needWingetUpdate = $true');
    lines.push('} else {');
    lines.push('    $wgVerText = (winget --version 2>$null | Out-String).Trim()');
    lines.push("    if ($wgVerText -match '(\\d+\\.\\d+)') {");
    lines.push('        if ([version]$matches[1] -lt [version]"1.7") { $needWingetUpdate = $true }');
    lines.push('    } else {');
    lines.push('        $needWingetUpdate = $true');
    lines.push('    }');
    lines.push('}');
    lines.push('if ($needWingetUpdate) {');
    lines.push('    Write-Host "구버전 또는 미설치 winget 감지 -> 최신 버전과 필수 패키지를 설치합니다..." -ForegroundColor Yellow');
    lines.push('    Install-MsixRuntimeDeps');
    lines.push('    $wgBundle = Join-Path $wgTempDir "Microsoft.DesktopAppInstaller.msixbundle"');
    lines.push('    if (Download-FastFile -Url "https://aka.ms/getwinget" -OutFile $wgBundle) {');
    lines.push('        try { Add-AppxPackage -Path $wgBundle -ErrorAction Stop } catch {');
    lines.push('            Write-Host "[경고] winget 자동 업데이트 실패: $($_.Exception.Message)" -ForegroundColor Red');
    lines.push('        }');
    lines.push('    }');
    lines.push('    $env:Path = [System.Environment]::GetEnvironmentVariable("Path", "Machine") + ";" + [System.Environment]::GetEnvironmentVariable("Path", "User")');
    lines.push('}');
    lines.push('');
    lines.push('if (Get-Command winget -ErrorAction SilentlyContinue) {');
    lines.push('    Write-Host "winget 소스 최신화 중..." -ForegroundColor DarkGray');
    lines.push('    winget source update --name winget | Out-Null');
    lines.push('    if ($LASTEXITCODE -ne 0) {');
    lines.push('        winget source reset --force | Out-Null');
    lines.push('        winget source update --name winget | Out-Null');
    lines.push('    }');
    lines.push('');
    lines.push(`    # winget 앱 일괄 설치 (${wingetApps.length}개)`);
    lines.push('    $alreadyInstalledCodes = @(-1978335189, -1978335135, -1978334962, -1978334963)');
    lines.push('    $wingetApps = @(');
    wingetApps.forEach((app) => {
      const src = app.wingetSource || 'winget';
      const loc = app.wingetLocation || '';
      const noAdmin = app.noAdmin ? '$true' : '$false';
      lines.push(
        `        @{ Id = ${psQuote(app.wingetId)}; Name = ${psQuote(app.name)}; Source = ${psQuote(src)}; Location = ${psQuote(loc)}; NoAdmin = ${noAdmin}; Url = ${psQuote(app.url)} }`
      );
    });
    lines.push('    )');
    lines.push('    foreach ($app in $wingetApps) {');
    lines.push('        $id = $app.Id');
    lines.push('        $name = $app.Name');
    lines.push('        $src = $app.Source');
    lines.push('        $loc = $app.Location');
    lines.push('        $noAdmin = $app.NoAdmin');
    lines.push('        $url = $app.Url');
    lines.push('        Write-Host ">> 설치 중: $name ($id)" -ForegroundColor Cyan');
    lines.push('        if ($noAdmin) {');
    lines.push('            Invoke-StandardUserWinget -Id $id -Name $name -Src $src -Url $url');
    lines.push('            continue');
    lines.push('        }');
    lines.push('        $wgArgs = @("install", "--id", $id, "-e", "--source", $src, "--accept-package-agreements", "--accept-source-agreements")');
    lines.push('        if ($loc) {');
    lines.push('            New-Item -Path $loc -ItemType Directory -Force | Out-Null');
    lines.push('            $wgArgs += @("--location", $loc)');
    lines.push('        }');
    lines.push('        Invoke-WingetInstallAttempt -WgArgs $wgArgs -Name $name -AlreadyInstalledCodes $alreadyInstalledCodes');
    lines.push('        if ($script:lastAttemptHandled) { continue }');
    lines.push('        $code = $LASTEXITCODE');
    lines.push('        if ($code -eq -1978334972) {');
    lines.push('            Write-Host "   [종속성 복구] MSIX/UWP 필수 런타임 설치 후 재시도: $name" -ForegroundColor Yellow');
    lines.push('            Install-MsixRuntimeDeps');
    lines.push('            Invoke-WingetInstallAttempt -WgArgs $wgArgs -Name $name -AlreadyInstalledCodes $alreadyInstalledCodes');
    lines.push('            if ($script:lastAttemptHandled) { continue }');
    lines.push('            $code = $LASTEXITCODE');
    lines.push('            Write-Host "   [실패] $name (종료 코드: $code)" -ForegroundColor Red');
    lines.push('            $stats.Failed++');
    lines.push('            $failedItems += [PSCustomObject]@{ Name = $name; Code = $code; Reason = "MSIX 종속성 복구 후 실패" }');
    lines.push('            if ($url) { Start-Process $url }');
    lines.push('        } elseif ($code -eq -1978335146) {');
    lines.push('            Invoke-StandardUserWinget -Id $id -Name $name -Src $src -Url $url');
    lines.push('        } else {');
    lines.push('            Write-Host "   [실패 -> 공식 페이지 열기] $name (종료 코드: $code)" -ForegroundColor Red');
    lines.push('            $stats.Failed++');
    lines.push('            $failedItems += [PSCustomObject]@{ Name = $name; Code = $code; Reason = "winget 설치 오류" }');
    lines.push('            if ($url) { Start-Process $url }');
    lines.push('        }');
    lines.push('    }');
    lines.push('} else {');
    lines.push('    Write-Host "[오류] winget을 실행할 수 없습니다. App Installer를 설치한 뒤 다시 실행해 주세요." -ForegroundColor Red');
    lines.push('    $stats.Failed++');
    lines.push('    $failedItems += [PSCustomObject]@{ Name = "winget 실행 환경"; Code = "MISSING"; Reason = "winget 명령을 찾을 수 없음" }');
    lines.push('}');
  }

  if (directApps.length > 0) {
    lines.push('');
    lines.push('function Open-DownloadUrl {');
    lines.push('    param([string]$Url)');
    lines.push('    $candidates = @(');
    lines.push('        (Join-Path $env:ProgramFiles "Google\\Chrome\\Application\\chrome.exe"),');
    lines.push('        (Join-Path ${env:ProgramFiles(x86)} "Google\\Chrome\\Application\\chrome.exe"),');
    lines.push('        (Join-Path $env:LOCALAPPDATA "Google\\Chrome\\Application\\chrome.exe"),');
    lines.push('        (Join-Path $env:ProgramFiles "BraveSoftware\\Brave-Browser\\Application\\brave.exe"),');
    lines.push('        (Join-Path $env:ProgramFiles "Mozilla Firefox\\firefox.exe"),');
    lines.push('        (Join-Path $env:ProgramFiles "Naver\\Naver Whale\\Application\\whale.exe"),');
    lines.push('        (Join-Path ${env:ProgramFiles(x86)} "Microsoft\\Edge\\Application\\msedge.exe"),');
    lines.push('        (Join-Path $env:ProgramFiles "Microsoft\\Edge\\Application\\msedge.exe")');
    lines.push('    )');
    lines.push('    $browser = $candidates | Where-Object { $_ -and (Test-Path $_) } | Select-Object -First 1');
    lines.push('    if ($browser) {');
    lines.push('        Start-Process -FilePath $browser -ArgumentList $Url');
    lines.push('    } else {');
    lines.push('        Start-Process $Url');
    lines.push('    }');
    lines.push('}');
    lines.push('');
    lines.push(`# [2] 직접 다운로드 / 웹 앱 페이지 열기 (${directApps.length}개)`);
    directApps.forEach((app) => {
      const qName = psQuote(app.name);
      lines.push(`# - ${app.name}`);
      lines.push('try {');
      if (app.preCommand) {
        lines.push(`    ${app.preCommand}`);
      }
      lines.push(`    Open-DownloadUrl -Url ${psQuote(app.url)}`);
      lines.push(`    Write-Host ("   [페이지 열기] " + ${qName}) -ForegroundColor Cyan`);
      lines.push('    $stats.Manual++');
      lines.push(`    $manualItems += (${qName} + " (브라우저 페이지 열기)")`);
      lines.push('} catch {');
      lines.push('    $stats.Failed++');
      lines.push(`    $failedItems += [PSCustomObject]@{ Name = (${qName} + " (직접 다운로드)"); Code = "OPEN_FAIL"; Reason = $_.Exception.Message }`);
      lines.push('}');
    });
  }

  if (selectedTweakObjs.length > 0) {
    lines.push('');
    if (enableRestorePoint) {
      lines.push('# [2.5] 레지스트리 변경 전 시스템 복원 지점 생성 시도');
      lines.push('try {');
      lines.push('    Checkpoint-Computer -Description "Before win-settings tweaks" -RestorePointType MODIFY_SETTINGS -ErrorAction Stop | Out-Null');
      lines.push('    Write-Host "[백업] 시스템 복원 지점을 생성했습니다." -ForegroundColor Green');
      lines.push('} catch {');
      lines.push('    Write-Host "[안내] 복원 지점 생성을 건너뛰었습니다 (시스템 보호 비활성화 등): $($_.Exception.Message)" -ForegroundColor Yellow');
      if (hasHighRiskTweak) {
        lines.push('    Write-Host "[주의] 주의가 필요한 시스템/보안 트윅이 포함되어 있습니다." -ForegroundColor Yellow');
        lines.push('    Read-Host "복원 지점 없이 계속 진행하려면 Enter, 중단하려면 Ctrl+C 를 누르세요"');
      }
      lines.push('}');
      lines.push('');
    }
    lines.push(`# [3] 윈도우 초기 설정 적용 (${selectedTweakObjs.length}개)`);
    const needsRestart = selectedTweakObjs.some((t) => t.explorerRestart);
    if (needsRestart) lines.push('try {');
    const pad = needsRestart ? '    ' : '';

    selectedTweakObjs.forEach((tweak) => {
      const qTitle = psQuote(tweak.title);
      lines.push(`${pad}# - ${tweak.title}`);
      lines.push(`${pad}try {`);
      lines.push(`${pad}    $global:LASTEXITCODE = 0`);
      lines.push(`${pad}    $errBefore = $Error.Count`);
      tweak.commands.forEach((cmd) => {
        lines.push(`${pad}    $global:LASTEXITCODE = 0`);
        lines.push(`${pad}    ${cmd}`);
        lines.push(`${pad}    if ($LASTEXITCODE -and $LASTEXITCODE -ne 0) { throw "외부 명령 종료 코드: $LASTEXITCODE" }`);
      });
      lines.push(`${pad}    if ($Error.Count -gt $errBefore) { throw $Error[0].Exception.Message }`);
      lines.push(`${pad}    Write-Host ("   [설정 완료] " + ${qTitle}) -ForegroundColor Green`);
      lines.push(`${pad}    $stats.Ok++`);
      lines.push(`${pad}} catch {`);
      lines.push(`${pad}    Write-Host ("   [설정 실패] " + ${qTitle} + ": " + $_.Exception.Message) -ForegroundColor Red`);
      lines.push(`${pad}    $stats.Failed++`);
      lines.push(`${pad}    $failedItems += [PSCustomObject]@{ Name = ${qTitle}; Code = "TWEAK_FAIL"; Reason = $_.Exception.Message }`);
      lines.push(`${pad}}`);
    });

    if (needsRestart) {
      lines.push('} finally {');
      lines.push('    # 탐색기 및 작업 표시줄 변경 사항 즉시 반영 (AutoRestartShell 비활성 환경 대응)');
      lines.push('    Stop-Process -Name explorer -Force -ErrorAction SilentlyContinue');
      lines.push('    Start-Sleep -Milliseconds 800');
      lines.push('    if (-not (Get-Process -Name explorer -ErrorAction SilentlyContinue)) {');
      lines.push('        Start-Process explorer.exe');
      lines.push('    }');
      lines.push('}');
    }
  }

  lines.push('');
  lines.push('Write-Host ""');
  lines.push('Write-Host "=== 작업 결과 요약 ===" -ForegroundColor Cyan');
  lines.push('Write-Host "성공: $($stats.Ok)건 | 건너뜀: $($stats.Skipped)건 | 수동 확인: $($stats.Manual)건 | 실패: $($stats.Failed)건" -ForegroundColor $(if ($stats.Failed -gt 0) { "Yellow" } else { "Green" })');
  lines.push('if ($manualItems.Count -gt 0) {');
  lines.push('    Write-Host ""');
  lines.push('    Write-Host ">> 별도 확인이 필요한 항목:" -ForegroundColor Yellow');
  lines.push('    foreach ($m in $manualItems) { Write-Host "   - $m" -ForegroundColor Yellow }');
  lines.push('}');
  lines.push('if ($failedItems.Count -gt 0) {');
  lines.push('    Write-Host ""');
  lines.push('    Write-Host ">> 실패한 항목:" -ForegroundColor Red');
  lines.push('    foreach ($f in $failedItems) {');
  lines.push('        Write-Host "   - $($f.Name) [코드: $($f.Code)] $($f.Reason)" -ForegroundColor Red');
  lines.push('    }');
  lines.push('}');
  if (needsReboot) {
    lines.push('Write-Host ""');
    lines.push('Write-Host "[안내] 선택한 설정 중 재부팅이 필요한 항목이 있습니다. 작업 마무리 후 PC를 재부팅해 주세요." -ForegroundColor Yellow');
  }

  if (enableTranscriptLog) {
    lines.push('try { Stop-Transcript | Out-Null } catch {}');
  }

  return lines.join('\r\n');
}
