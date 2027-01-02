import { RAW_APPS, RAW_TWEAKS, PRESETS } from '../src/data/apps.js';
import { buildSetupScript, psQuote } from '../src/utils/scriptGenerator.js';

const APP_BY_ID = new Map(RAW_APPS.map((a) => [a.id, a]));
const TWEAK_BY_ID = new Map(RAW_TWEAKS.map((t) => [t.id, t]));
const PRESET_BY_ID = new Map(PRESETS.map((p) => [p.id, p]));

function toStr(value) {
  if (Array.isArray(value)) return value.join(',');
  return typeof value === 'string' ? value : '';
}

export default function handler(req, res) {
  res.setHeader('Content-Type', 'text/plain; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');

  const method = (req.method || 'GET').toUpperCase();
  if (method !== 'GET' && method !== 'HEAD') {
    res.setHeader('Allow', 'GET, HEAD');
    return res
      .status(405)
      .send('# Method Not Allowed: GET 또는 HEAD 요청만 지원합니다.');
  }

  const query = req.query || {};
  const appsParam = toStr(query.apps);
  const tweaksParam = toStr(query.tweaks);
  const presetParam = toStr(query.preset).trim();
  const actParam = toStr(query.act).trim();
  const logParam = toStr(query.log).trim();
  const rpParam = toStr(query.rp).trim();

  const selectedApps = new Set();
  const selectedTweaks = new Set();
  const unknownIds = [];

  // 1) 프리셋 적용 (있을 경우)
  if (presetParam) {
    const presetObj = PRESET_BY_ID.get(presetParam);
    if (presetObj) {
      presetObj.apps.forEach((id) => {
        if (APP_BY_ID.has(id)) selectedApps.add(id);
      });
      presetObj.tweaks.forEach((id) => {
        if (TWEAK_BY_ID.has(id)) selectedTweaks.add(id);
      });
    } else {
      unknownIds.push(`preset:${presetParam}`);
    }
  }

  // 2) 개별 앱/트윅 화이트리스트 검증 (등록된 ID만 허용 -> 명령 주입 방지)
  if (appsParam) {
    appsParam
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean)
      .forEach((id) => {
        if (APP_BY_ID.has(id)) selectedApps.add(id);
        else unknownIds.push(`app:${id}`);
      });
  }

  if (tweaksParam) {
    tweaksParam
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean)
      .forEach((id) => {
        if (TWEAK_BY_ID.has(id)) selectedTweaks.add(id);
        else unknownIds.push(`tweak:${id}`);
      });
  }

  const includeActivation = actParam === '1';
  const hasAnyValid =
    includeActivation || selectedApps.size > 0 || selectedTweaks.size > 0;

  if (!hasAnyValid) {
    const lines = [
      '# How to Setting my Windows · 잘못된 또는 비어 있는 요청입니다.',
      'Write-Host "[오류] 유효한 preset, apps, tweaks 또는 act=1 파라미터가 없습니다." -ForegroundColor Red'
    ];
    if (unknownIds.length > 0) {
      lines.push(
        `Write-Host ("무시된 알 수 없는 항목: " + ${psQuote(unknownIds.join(', '))}) -ForegroundColor Yellow`
      );
    }
    return res.status(400).send(lines.join('\r\n'));
  }

  let script = buildSetupScript({
    selectedApps,
    selectedTweaks,
    includeActivation,
    appById: APP_BY_ID,
    tweakById: TWEAK_BY_ID,
    enableRestorePoint: rpParam !== '0',
    enableTranscriptLog: logParam !== '0'
  });

  const sanitizeUnknown = (raw) =>
    String(raw).replace(/[\r\n]+/g, ' ').trim().slice(0, 40);

  if (unknownIds.length > 0) {
    const safeList = unknownIds.slice(0, 10).map(sanitizeUnknown).join(', ');
    const warnLine = `Write-Host ("[경고] 알 수 없는 항목을 무시했습니다: " + ${psQuote(safeList)}) -ForegroundColor Yellow`;
    script = `# [경고] 알 수 없는 항목 무시: ${unknownIds.length}개\r\n${warnLine}\r\n\r\n${script}`;
  }

  return res.status(200).send(script);
}
