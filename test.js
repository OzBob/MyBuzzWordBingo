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

test("word-list parsing normalizes whitespace and ignores blank and duplicate lines", () => {
  const words = Array.from({ length: 25 }, (_, index) => `Term ${index + 1}`);
  const text = ` \r\n ${words.join(" \r\n ")} \r\nterm 1\r\nTerm   2\n\n`;
  assert.deepEqual(card.parseWordList(text), words);
  assert.deepEqual(card.parseWordList(words.join("\n")), words);
});

test("word-list parsing accepts the boundaries and rejects out-of-range distinct counts", () => {
  const list = (count) => Array.from({ length: count }, (_, index) => `Term ${index + 1}`).join("\n");
  assert.equal(card.parseWordList(list(25)).length, 25);
  assert.equal(card.parseWordList(list(500)).length, 500);
  for (const text of ["", " \n\n", list(24), list(501), `${list(24)}\nTERM 1`]) {
    assert.throws(() => card.parseWordList(text), /between 25 and 500 distinct/);
  }
});

function loadApp(clipboard = { writeText: async () => {} }) {
  class Element {
    constructor() {
      this.children = [];
      this.attributes = {};
      this.listeners = {};
      this.value = "";
      this.textContent = "";
      const classes = new Set();
      this.classList = {
        add: (value) => classes.add(value),
        remove: (value) => classes.delete(value),
        contains: (value) => classes.has(value),
      };
    }
    setAttribute(name, value) { this.attributes[name] = value; }
    removeAttribute(name) { delete this.attributes[name]; }
    addEventListener(name, callback) { this.listeners[name] = callback; }
    appendChild(child) { this.children.push(child); }
    replaceChildren() { this.children = []; }
    focus() { this.focused = true; }
    fire(name, event = {}) { return this.listeners[name](event); }
  }
  const html = fs.readFileSync("./index.html", "utf8");
  const elements = Object.fromEntries(
    [...html.matchAll(/id="([^"]+)"/g)].map((match) => [match[1], new Element()])
  );
  const page = new Element();
  const prompts = [];
  const context = {
    BingoCard: card,
    RangeError,
    navigator: { clipboard },
    document: {
      getElementById: (id) => elements[id],
      querySelector: () => page,
      createElement: () => new Element(),
      addEventListener() {},
    },
    prompt: (...args) => prompts.push(args),
    location: { href: "https://example.test/?words=private#custom" },
  };
  context.window = context;
  vm.createContext(context);
  vm.runInContext(fs.readFileSync("./words.js", "utf8"), context);
  vm.runInContext(fs.readFileSync("./app.js", "utf8"), context);
  return {
    elements, page, prompts, words: context.BUZZ_WORDS,
    generate(text) {
      elements["word-list"].value = text;
      let prevented = false;
      elements["word-form"].fire("submit", { preventDefault() { prevented = true; } });
      assert.equal(prevented, true);
    },
  };
}

test("editor starts with all 500 default entries and a playable card", () => {
  const { elements, words } = loadApp();
  assert.equal(elements["word-list"].value, words.join("\n"));
  const buttons = elements["bingo-grid"].children;
  assert.equal(buttons.length, 25);
  assert.equal(new Set(buttons.map((button) => button.textContent)).size, 25);
  assert.ok(buttons.every((button) => words.includes(button.textContent)));
  buttons[0].fire("click");
  assert.equal(buttons[0].attributes["aria-pressed"], "true");
  buttons[0].fire("click");
  assert.equal(buttons[0].attributes["aria-pressed"], "false");
});

test("Generate disables below 25 distinct entries and re-enables as the list is edited", () => {
  const { elements } = loadApp();
  const editor = elements["word-list"];
  const button = elements["generate-button"];
  const list = (count) => Array.from({ length: count }, (_, index) => `Term ${index + 1}`).join("\n");
  assert.equal(button.disabled, false);
  for (const [text, disabled] of [
    ["", true],
    [" \n\t\n", true],
    [list(24), true],
    [`${list(24)}\nTERM 1\nTerm   2\n`, true],
    [list(25), false],
    [list(24), true],
    [list(500), false],
  ]) {
    editor.value = text;
    editor.fire("input");
    assert.equal(button.disabled, disabled);
  }
});

test("Generate uses edited words and resets marks, bingo announcements, and modal state", () => {
  const app = loadApp();
  const { elements, page } = app;
  const win = () => {
    elements["bingo-grid"].children.slice(0, 5).forEach((button) => button.fire("click"));
    assert.equal(elements["bingo-overlay"].classList.contains("is-visible"), true);
    assert.equal(page.inert, true);
    elements["bingo-dismiss"].fire("click");
    assert.equal(page.inert, false);
  };
  win();
  const custom = Array.from({ length: 25 }, (_, index) => `<Custom ${index}>`);
  app.generate(custom.join("\n"));
  assert.equal(elements["bingo-grid"].children.length, 25);
  assert.ok(elements["bingo-grid"].children.every((button) => custom.includes(button.textContent)));
  assert.ok(elements["bingo-grid"].children.every((button) => button.attributes["aria-pressed"] === "false"));
  assert.equal(elements["bingo-overlay"].attributes["aria-hidden"], "true");
  assert.equal(elements["word-status"].textContent, "New card generated from 25 distinct entries. All squares are unmarked.");
  assert.equal(elements["word-error"].textContent, "");
  win();
});

test("invalid edited lists preserve the current card and marks, with accessible feedback", () => {
  const app = loadApp();
  const { elements } = app;
  const buttons = elements["bingo-grid"].children;
  buttons[0].fire("click");
  for (const count of [0, 24, 501]) {
    app.generate(Array.from({ length: count }, (_, index) => `Custom ${index}`).join("\n"));
    assert.equal(elements["bingo-grid"].children, buttons);
    assert.equal(buttons[0].attributes["aria-pressed"], "true");
    assert.equal(elements["word-list"].attributes["aria-invalid"], "true");
    assert.equal(elements["word-list"].focused, true);
    assert.match(elements["word-error"].textContent, /between 25 and 500 distinct/);
  }
  app.generate(app.words.join("\n"));
  assert.equal(elements["word-list"].attributes["aria-invalid"], undefined);
  assert.equal(elements["word-error"].textContent, "");
  assert.notEqual(elements["bingo-grid"].children, buttons);
});

test("email, Facebook, and X always share the default URL, including after edits", () => {
  const app = loadApp();
  const { elements } = app;
  app.generate(Array.from({ length: 25 }, (_, index) => `Private ${index}`).join("\n"));
  const base = "https://ozbob.github.io/MyBuzzWordBingo/";
  const email = new URL(elements["email-share"].href);
  assert.equal(email.protocol, "mailto:");
  assert.equal(email.searchParams.get("subject"), "My Buzz Word Bingo");
  assert.equal(email.searchParams.get("body").split(" ").at(-1), base);
  const facebook = new URL(elements["facebook-share"].href);
  assert.equal(facebook.origin + facebook.pathname, "https://www.facebook.com/sharer/sharer.php");
  assert.equal(facebook.searchParams.get("u"), base);
  const x = new URL(elements["x-share"].href);
  assert.equal(x.origin + x.pathname, "https://twitter.com/intent/tweet");
  assert.equal(x.searchParams.get("text").split(" ").at(-1), base);
  for (const id of ["email-share", "facebook-share", "x-share"]) {
    assert.doesNotMatch(decodeURIComponent(elements[id].href), /Private|example\.test|words=/);
  }
});

test("Instagram opens via a native link and copies only default-page post text", async () => {
  let copied;
  const app = loadApp({ writeText: async (text) => { copied = text; } });
  app.generate(Array.from({ length: 25 }, (_, index) => `Private ${index}`).join("\n"));
  await app.elements["instagram-share"].fire("click");
  assert.match(copied, /https:\/\/ozbob\.github\.io\/MyBuzzWordBingo\/$/);
  assert.doesNotMatch(copied, /Private|example\.test/);
  assert.match(app.elements["share-status"].textContent, /Post text copied/);
  const html = fs.readFileSync("./index.html", "utf8");
  assert.match(html, /<a id="instagram-share"[^>]*href="https:\/\/www\.instagram\.com\/"[^>]*target="_blank"[^>]*rel="noopener noreferrer"/s);
});

test("Instagram provides manual copy feedback when clipboard access fails or is missing", async () => {
  for (const clipboard of [undefined, { writeText: async () => { throw new Error("Permission denied"); } }]) {
    const app = loadApp(clipboard === undefined ? null : clipboard);
    await app.elements["instagram-share"].fire("click");
    assert.equal(app.prompts.length, 1);
    assert.match(app.prompts[0][1], /https:\/\/ozbob\.github\.io\/MyBuzzWordBingo\/$/);
    assert.match(app.elements["share-status"].textContent, /Clipboard unavailable/);
  }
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

test("title includes an accessible, square Copilot Fusion attribution", () => {
  const html = fs.readFileSync("./index.html", "utf8");
  const css = fs.readFileSync("./styles.css", "utf8");
  const heading = html.match(/<h1>([\s\S]*?)<\/h1>/)[1];
  assert.match(heading, /My Buzz Word Bingo\s*<a class="fusion-attribution"/);
  assert.match(heading, /href="https:\/\/docs\.github\.com\/en\/copilot\/concepts\/models\/copilot-fusion"/);
  assert.match(heading, /title="generated with Copilot fusion"/);
  assert.match(heading, /aria-label="generated with Copilot fusion"/);
  assert.match(heading, /<svg viewBox="0 0 16 16" aria-hidden="true">/);
  const attribution = css.match(/\.fusion-attribution\s*\{([^}]*)\}/s)[1];
  assert.match(attribution, /width:\s*\.55em/);
  assert.match(attribution, /height:\s*\.55em/);
  assert.match(css, /\.fusion-attribution:focus-visible/);
});
