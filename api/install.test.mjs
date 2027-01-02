import test from 'node:test';
import assert from 'node:assert/strict';
import handler from './install.js';

function invoke(query, method = 'GET') {
  let body = '';
  let statusCode = 0;
  const headers = {};
  handler(
    { query, method },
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

test('api/install filters out unknown/injected IDs and emits warning', () => {
  const res = invoke({ apps: 'google-chrome,__EVIL__;whoami', tweaks: 'fileExt,bad' });
  assert.equal(res.statusCode, 200);
  assert.ok(res.body.includes('Google.Chrome'));
  assert.ok(res.body.includes('파일 확장명 표시'));
  assert.ok(res.body.includes('[경고] 알 수 없는 항목을 무시했습니다'));
  // 실제 명령으로 삽입되지 않고 단일 따옴표 문자열 안으로만 안전하게 격리되는지 확인
  assert.ok(!res.body.includes('\n__EVIL__'));
});

test('api/install returns 400 on empty or all-invalid query', () => {
  const emptyRes = invoke({});
  assert.equal(emptyRes.statusCode, 400);
  assert.ok(emptyRes.body.includes('유효한'));

  const badRes = invoke({ preset: 'nope', apps: 'missing' });
  assert.equal(badRes.statusCode, 400);
  assert.ok(badRes.body.includes('preset:nope'));
});

test('api/install rejects non-GET/HEAD methods with 405', () => {
  const res = invoke({ preset: 'gaming' }, 'POST');
  assert.equal(res.statusCode, 405);
  assert.equal(res.headers.Allow, 'GET, HEAD');
});
