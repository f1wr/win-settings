import { RAW_APPS, RAW_TWEAKS, PRESETS } from '../src/data/apps.js';
import { buildSetupScript } from '../src/utils/scriptGenerator.js';

const APP_BY_ID = new Map(RAW_APPS.map((a) => [a.id, a]));
const TWEAK_BY_ID = new Map(RAW_TWEAKS.map((t) => [t.id, t]));
const PRESET_BY_ID = new Map(PRESETS.map((p) => [p.id, p]));

function toStr(value) {
  if (Array.isArray(value)) return value.join(',');
  return typeof value === 'string' ? value : '';
}

export default function handler(req, res) {
  const query = req.query || {};
  const appsParam = toStr(query.apps);
  const tweaksParam = toStr(query.tweaks);
  const presetParam = toStr(query.preset).trim();
  const actParam = toStr(query.act).trim();
  const logParam = toStr(query.log).trim();
  const rpParam = toStr(query.rp).trim();

  const selectedApps = new Set();
  const selectedTweaks = new Set();

  // 1) 프리셋 적용 (있을 경우)
  const presetObj = PRESET_BY_ID.get(presetParam);
  if (presetObj) {
    presetObj.apps.forEach((id) => {
      if (APP_BY_ID.has(id)) selectedApps.add(id);
    });
    presetObj.tweaks.forEach((id) => {
      if (TWEAK_BY_ID.has(id)) selectedTweaks.add(id);
    });
  }

  // 2) 개별 앱/트윅 화이트리스트 검증 (등록된 ID만 허용 -> 명령 주입 방지)
  if (appsParam) {
    appsParam
      .split(',')
      .map((s) => s.trim())
      .filter((id) => APP_BY_ID.has(id))
      .forEach((id) => selectedApps.add(id));
  }

  if (tweaksParam) {
    tweaksParam
      .split(',')
      .map((s) => s.trim())
      .filter((id) => TWEAK_BY_ID.has(id))
      .forEach((id) => selectedTweaks.add(id));
  }

  const script = buildSetupScript({
    selectedApps,
    selectedTweaks,
    includeActivation: actParam === '1',
    appById: APP_BY_ID,
    tweakById: TWEAK_BY_ID,
    enableRestorePoint: rpParam !== '0',
    enableTranscriptLog: logParam !== '0'
  });

  res.setHeader('Content-Type', 'text/plain; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.status(200).send(script);
}
