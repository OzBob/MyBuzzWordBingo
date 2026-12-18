(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  root.BingoCard = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  function normalizeWords(words) {
    if (!Array.isArray(words)) throw new TypeError("Words must be an array");
    const seen = new Set();
    const unique = [];
    for (const word of words) {
      const normalized = typeof word === "string" ? word.trim().replace(/\s+/g, " ") : "";
      const key = normalized.toLocaleLowerCase();
      if (normalized && !seen.has(key)) {
        seen.add(key);
        unique.push(normalized);
      }
    }
    return unique;
  }

  function parseWordList(text) {
    const words = normalizeWords(text.split(/\r?\n/));
    if (words.length < 25 || words.length > 500) {
      throw new RangeError("Enter between 25 and 500 distinct words or phrases, one per line.");
    }
    return words;
  }

  function sampleWords(words, count, random = Math.random) {
    const pool = normalizeWords(words).slice();
    if (pool.length < count) throw new RangeError("Not enough distinct entries");
    for (let index = pool.length - 1; index > 0; index -= 1) {
      const swapIndex = Math.floor(random() * (index + 1));
      [pool[index], pool[swapIndex]] = [pool[swapIndex], pool[index]];
    }
    return pool.slice(0, count);
  }

  function completedLines(state) {
    if (!Array.isArray(state) || state.length !== 25) {
      throw new TypeError("Bingo state must contain 25 entries");
    }

    const lines = [];
    for (let row = 0; row < 5; row += 1) {
      const line = [];
      for (let column = 0; column < 5; column += 1) line.push(row * 5 + column);
      lines.push(line);
    }
    for (let column = 0; column < 5; column += 1) {
      const line = [];
      for (let row = 0; row < 5; row += 1) line.push(row * 5 + column);
      lines.push(line);
    }
    lines.push([0, 6, 12, 18, 24], [4, 8, 12, 16, 20]);
    return lines.filter((line) => line.every((index) => Boolean(state[index])));
  }

  return { normalizeWords, parseWordList, sampleWords, completedLines };
});
