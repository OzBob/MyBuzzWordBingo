const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");

const card = require("./card.js");

test("word list contains exactly 500 unique usable entries", () => {
  const context = {};
  vm.runInNewContext(fs.readFileSync("./words.js", "utf8"), context);
  const words = context.BUZZ_WORDS;
  assert.equal(words.length, 500);
  assert.equal(card.normalizeWords(words).length, 500);
  assert.ok(words.every((word) => typeof word === "string" && word.trim().length > 0));
});

test("card generation selects 25 distinct entries", () => {
  const words = Array.from({ length: 500 }, (_, index) => `Term ${index + 1}`);
  assert.equal(card.sampleWords(words, 25).length, 25);
  assert.equal(new Set(card.sampleWords(words, 25)).size, 25);
});

test("all rows and columns complete", () => {
  for (let line = 0; line < 5; line += 1) {
    const row = Array(25).fill(false);
    for (let column = 0; column < 5; column += 1) row[line * 5 + column] = true;
    assert.ok(card.completedLines(row).some((cells) => cells.every((index) => row[index])));

    const column = Array(25).fill(false);
    for (let rowIndex = 0; rowIndex < 5; rowIndex += 1) column[rowIndex * 5 + line] = true;
    assert.ok(card.completedLines(column).some((cells) => cells.every((index) => column[index])));
  }
});

test("both diagonals complete", () => {
  const descending = Array(25).fill(false);
  [0, 6, 12, 18, 24].forEach((index) => { descending[index] = true; });
  assert.equal(card.completedLines(descending).length, 1);

  const ascending = Array(25).fill(false);
  [4, 8, 12, 16, 20].forEach((index) => { ascending[index] = true; });
  assert.equal(card.completedLines(ascending).length, 1);
});

test("incomplete and overfilled states do not falsely win", () => {
  const incomplete = Array(25).fill(false);
  for (let index = 0; index < 4; index += 1) incomplete[index] = true;
  assert.equal(card.completedLines(incomplete).length, 0);

  const all = Array(25).fill(true);
  assert.equal(card.completedLines(all).length, 12);
});

test("bingo cells retain native toggle-button semantics", () => {
  const html = fs.readFileSync("./index.html", "utf8");
  const app = fs.readFileSync("./app.js", "utf8");
  assert.doesNotMatch(html, /role="grid"/);
  assert.doesNotMatch(app, /role", "gridcell"/);
  assert.match(app, /aria-pressed", String\(state\[index\]\)/);
});

test("selected cells meet normal-text contrast requirements", () => {
  const css = fs.readFileSync("./styles.css", "utf8");
  const green = css.match(/--color-6:\s*#([0-9a-f]{6})/i)[1];
  const channels = green.match(/../g).map((value) => {
    const channel = parseInt(value, 16) / 255;
    return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
  });
  const luminance = channels[0] * 0.2126 + channels[1] * 0.7152 + channels[2] * 0.0722;
  assert.ok(1.05 / (luminance + 0.05) >= 4.5);
});

test("page header uses an opaque theme surface", () => {
  const css = fs.readFileSync("./styles.css", "utf8");
  const header = css.match(/\.page-header\s*\{([^}]*)\}/s)[1];
  assert.match(header, /background:\s*var\(--surface\)/);
});
