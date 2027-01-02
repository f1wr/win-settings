import test from 'node:test';
import assert from 'node:assert/strict';
import { RAW_APPS, RAW_TWEAKS } from '../data/apps.js';
import { buildSetupScript, psQuote } from './scriptGenerator.js';

const APP_BY_ID = new Map(RAW_APPS.map((a) => [a.id, a]));
const TWEAK_BY_ID = new Map(RAW_TWEAKS.map((t) => [t.id, t]));

test('psQuote safely wraps single-quoted PowerShell strings', () => {
  assert.equal(psQuote('hello'), "'hello'");
  assert.equal(psQuote("it's"), "'it''s'");
  assert.equal(psQuote('$env:TEMP'), "'$env:TEMP'");
});

test('buildSetupScript includes Invoke-WingetInstallAttempt, standard user wait, and Manual stats', () => {
  const script = buildSetupScript({
    selectedApps: new Set(['google-chrome', 'steam']),
    selectedTweaks: new Set(['fileExt', 'classicContextMenu']),
    includeActivation: false,
    appById: APP_BY_ID,
    tweakById: TWEAK_BY_ID
  });
  assert.ok(script.includes('function Invoke-WingetInstallAttempt'));
  assert.ok(script.includes('function Invoke-StandardUserWinget'));
  assert.ok(script.includes('-Wait -PassThru'));
  assert.ok(script.includes('Manual = 0'));
  assert.ok(script.includes('$errBefore = $Error.Count'));
  assert.ok(script.includes('finally {'));
  assert.ok(script.includes('Start-Process explorer.exe'));
  assert.ok(!script.includes('$Name:'), 'unsafe $Name: variable reference detected');
});

test('buildSetupScript warns on high-risk and reboot-required tweaks', () => {
  const script = buildSetupScript({
    selectedApps: new Set(),
    selectedTweaks: new Set(['hvciEnable']),
    includeActivation: false,
    appById: APP_BY_ID,
    tweakById: TWEAK_BY_ID
  });
  assert.ok(script.includes('Read-Host "복원 지점 없이 계속 진행하려면 Enter'));
  assert.ok(script.includes('재부팅이 필요한 항목이 있습니다'));
});
