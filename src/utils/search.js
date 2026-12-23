const CHOSUNG = [
  'ㄱ', 'ㄲ', 'ㄴ', 'ㄷ', 'ㄸ', 'ㄹ', 'ㅁ', 'ㅂ', 'ㅃ',
  'ㅅ', 'ㅆ', 'ㅇ', 'ㅈ', 'ㅉ', 'ㅊ', 'ㅋ', 'ㅌ', 'ㅍ', 'ㅎ'
];

export function extractChosung(text) {
  if (!text) return '';
  let result = '';
  for (let i = 0; i < text.length; i += 1) {
    const code = text.charCodeAt(i);
    if (code >= 0xac00 && code <= 0xd7a3) {
      const idx = Math.floor((code - 0xac00) / 588);
      result += CHOSUNG[idx];
    } else {
      result += text[i].toLowerCase();
    }
  }
  return result;
}

export function isChosungOnly(query) {
  return /^[ㄱ-ㅎ\s]+$/.test(query);
}

export function matchesSearch(item, rawQuery) {
  const q = rawQuery.trim().toLowerCase();
  if (!q) return true;
  if (item._searchKey && item._searchKey.includes(q)) return true;
  if (isChosungOnly(q) && item._chosungKey) {
    return item._chosungKey.includes(q.replace(/\s+/g, ''));
  }
  return false;
}
