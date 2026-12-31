import test from 'node:test';
import assert from 'node:assert/strict';
import handler from './install.js';

function invoke(query) {
  let body = '';
  let statusCode = 0;
  const headers = {};
  handler(
    { query },
    {
      setHeader(k, v) {
        headers[k] = v;
      },
      status(c) {
        statusCode = c;
        return this;
      },
      send(s) {
        body = s;
        return this;
      }
    }
  );
  return { statusCode, headers, body };
}

test('api/install returns plain text script for preset', () => {
  const res = invoke({ preset: 'gaming' });
  assert.equal(res.statusCode, 200);
  assert.match(res.headers['Content-Type'], /text\/plain/);
  assert.equal(res.headers['Cache-Control'], 'no-store');
  assert.ok(res.body.includes('Steam'));
});

test('api/install filters out unknown/injected IDs', () => {
  const res = invoke({ apps: 'google-chrome,__EVIL__;whoami', tweaks: 'fileExt,bad' });
  assert.equal(res.statusCode, 200);
  assert.ok(res.body.includes('Google.Chrome'));
  assert.ok(res.body.includes('파일 확장명 표시'));
  assert.ok(!res.body.includes('__EVIL__'));
  assert.ok(!res.body.includes('whoami'));
});

test('api/install handles empty query safely', () => {
  const res = invoke({});
  assert.equal(res.statusCode, 200);
  assert.ok(res.body.includes('선택해 주세요'));
});
