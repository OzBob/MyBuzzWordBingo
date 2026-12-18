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
