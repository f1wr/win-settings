import test from 'node:test';
import assert from 'node:assert/strict';
import { extractChosung, matchesSearch } from './search.js';

test('extractChosung extracts Korean initial consonants', () => {
  assert.equal(extractChosung('카카오톡'), 'ㅋㅋㅇㅌ');
  assert.equal(extractChosung('크롬 Browser'), 'ㅋㄹ browser');
});

test('matchesSearch matches Korean alias, chosung, and English', () => {
  const item = {
    _searchKey: 'google chrome 크롬 구글크롬 웹 브라우저',
    _chosungKey: extractChosung('Google Chrome 크롬').replace(/\s+/g, '')
  };
  assert.equal(matchesSearch(item, 'chrome'), true);
  assert.equal(matchesSearch(item, '크롬'), true);
  assert.equal(matchesSearch(item, 'ㅋㄹ'), true);
  assert.equal(matchesSearch(item, 'firefox'), false);
  assert.equal(matchesSearch(item, ''), true);
});
