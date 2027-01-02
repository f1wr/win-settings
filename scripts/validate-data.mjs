import assert from 'node:assert/strict';
import { CATEGORIES, RAW_APPS, RAW_TWEAKS, PRESETS } from '../src/data/apps.js';
import {
  INSTALL_METHODS,
  DRIVER_ESSENTIALS,
  MOTHERBOARD_VENDORS,
  DRIVER_UTILITIES
} from '../src/data/guides.js';
import { buildSetupScript } from '../src/utils/scriptGenerator.js';

const catIds = new Set(CATEGORIES.map((c) => c.id));
const appIds = new Set();
const wingetIds = new Set();
const tweakIds = new Set();
const presetIds = new Set();
const ALLOWED_RISK_LEVELS = new Set(['low', 'medium', 'high']);

function assertValidUrl(url, label) {
  assert.ok(url && typeof url === 'string', `${label}: URL missing`);
  let parsed;
  try {
    parsed = new URL(url);
  } catch {
    throw new Error(`${label}: Invalid URL "${url}"`);
  }
  assert.ok(
    parsed.protocol === 'https:' || parsed.protocol === 'http:',
    `${label}: URL must be http(s), got "${url}"`
  );
}

function assertUniqueIds(items, label) {
  const seen = new Set();
  for (const item of items) {
    assert.ok(item.id && typeof item.id === 'string', `${label}: missing id`);
    assert.ok(!seen.has(item.id), `${label}: duplicate id "${item.id}"`);
    seen.add(item.id);
  }
}

for (const app of RAW_APPS) {
  assert.ok(app.id && app.name && app.category, `App missing required fields: ${JSON.stringify(app)}`);
  assert.ok(!appIds.has(app.id), `Duplicate app id: ${app.id}`);
  appIds.add(app.id);
  assert.ok(catIds.has(app.category), `App ${app.id} has unknown category: ${app.category}`);
  assertValidUrl(app.url, `App ${app.id}`);

  if (app.type === 'direct') {
    assert.ok(app.url, `Direct app ${app.id} must have url`);
  } else {
    assert.ok(app.wingetId, `App ${app.id} missing wingetId`);
    assert.ok(!wingetIds.has(app.wingetId), `Duplicate wingetId: ${app.wingetId}`);
    wingetIds.add(app.wingetId);
  }
}

for (const tweak of RAW_TWEAKS) {
  assert.ok(tweak.id && tweak.title, `Tweak missing required fields: ${JSON.stringify(tweak)}`);
  assert.ok(!tweakIds.has(tweak.id), `Duplicate tweak id: ${tweak.id}`);
  assert.ok(Array.isArray(tweak.commands) && tweak.commands.length > 0, `Tweak ${tweak.id} has empty commands`);
  if (tweak.riskLevel !== undefined) {
    assert.ok(ALLOWED_RISK_LEVELS.has(tweak.riskLevel), `Tweak ${tweak.id} invalid riskLevel: ${tweak.riskLevel}`);
  }
  if (tweak.requiresReboot !== undefined) {
    assert.equal(typeof tweak.requiresReboot, 'boolean', `Tweak ${tweak.id} requiresReboot must be boolean`);
  }
  tweakIds.add(tweak.id);
}

for (const preset of PRESETS) {
  assert.ok(preset.id && typeof preset.id === 'string', 'Preset missing id');
  assert.ok(!presetIds.has(preset.id), `Duplicate preset id: ${preset.id}`);
  presetIds.add(preset.id);
  for (const id of preset.apps) {
    assert.ok(appIds.has(id), `Preset ${preset.id} references unknown app: ${id}`);
  }
  for (const id of preset.tweaks) {
    assert.ok(tweakIds.has(id), `Preset ${preset.id} references unknown tweak: ${id}`);
  }
}

assertUniqueIds(DRIVER_ESSENTIALS, 'DRIVER_ESSENTIALS');
assertUniqueIds(MOTHERBOARD_VENDORS, 'MOTHERBOARD_VENDORS');
assertUniqueIds(DRIVER_UTILITIES, 'DRIVER_UTILITIES');

for (const method of INSTALL_METHODS) {
  for (const link of method.links) assertValidUrl(link.url, `InstallMethod ${method.id}`);
}
for (const drv of DRIVER_ESSENTIALS) assertValidUrl(drv.url, `Driver ${drv.id}`);
for (const mb of MOTHERBOARD_VENDORS) assertValidUrl(mb.url, `Vendor ${mb.id}`);
for (const util of DRIVER_UTILITIES) assertValidUrl(util.url, `DriverUtil ${util.id}`);

// Representative preset script generation smoke test
const appById = new Map(RAW_APPS.map((a) => [a.id, a]));
const tweakById = new Map(RAW_TWEAKS.map((t) => [t.id, t]));
for (const preset of PRESETS) {
  const script = buildSetupScript({
    selectedApps: new Set(preset.apps),
    selectedTweaks: new Set(preset.tweaks),
    includeActivation: false,
    appById,
    tweakById
  });
  assert.ok(script.includes('$isAdmin ='), `Preset ${preset.id} script missing admin check`);
  assert.ok(script.includes('$stats = @{ Ok = 0; Skipped = 0; Manual = 0; Failed = 0 }'), `Preset ${preset.id} script missing stats`);
  assert.ok(script.includes('Start-Transcript'), `Preset ${preset.id} script missing transcript`);
}

console.log(
  `Validation passed: ${CATEGORIES.length} categories, ${RAW_APPS.length} apps, ${RAW_TWEAKS.length} tweaks, ${PRESETS.length} presets.`
);
