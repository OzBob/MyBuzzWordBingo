(function () {
  "use strict";

  const grid = document.getElementById("bingo-grid");
  const page = document.querySelector(".app-shell");
  const overlay = document.getElementById("bingo-overlay");
  const dismissButton = document.getElementById("bingo-dismiss");
  const xShare = document.getElementById("x-share");
  const emailShare = document.getElementById("email-share");
  const facebookShare = document.getElementById("facebook-share");
  const instagramShare = document.getElementById("instagram-share");
  const wordForm = document.getElementById("word-form");
  const wordList = document.getElementById("word-list");
  const generateButton = document.getElementById("generate-button");
  const wordError = document.getElementById("word-error");
  const wordStatus = document.getElementById("word-status");
  const shareStatus = document.getElementById("share-status");
  const state = Array(25).fill(false);
  let announcedCompletedLines = new Set();
  let announcementTrigger = null;

  const shareMessage = "Checkon Github Fusion created MyBuzzWordBingo #CopilotFusionSweepstakes";
  const demoUrl = "https://ozbob.github.io/MyBuzzWordBingo/";
  const shareText = `${shareMessage} ${demoUrl}`;

  emailShare.href = `mailto:?subject=${encodeURIComponent("My Buzz Word Bingo")}&body=${encodeURIComponent(shareText)}`;
  facebookShare.href = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(demoUrl)}`;
  xShare.href = `https://twitter.com/intent/tweet?text=${encodeURIComponent(shareText)}`;

  instagramShare.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(shareText);
      shareStatus.textContent = "Post text copied. Paste it into Instagram to share the default bingo page.";
    } catch {
      shareStatus.textContent = "Clipboard unavailable. Copy the message from the prompt and paste it into Instagram.";
      window.prompt("Copy this message for your Instagram post:", shareText);
    }
  });

  wordList.value = window.BUZZ_WORDS.join("\n");
  function updateGenerateButton() {
    generateButton.disabled = BingoCard.normalizeWords(wordList.value.split(/\r?\n/)).length < 25;
  }
  wordList.addEventListener("input", updateGenerateButton);
  updateGenerateButton();

  wordForm.addEventListener("submit", (event) => {
    event.preventDefault();
    let words;
    try {
      words = BingoCard.parseWordList(wordList.value);
    } catch (error) {
      if (!(error instanceof RangeError)) throw error;
      wordError.textContent = error.message;
      wordStatus.textContent = "";
      wordList.setAttribute("aria-invalid", "true");
      wordList.focus();
      return;
    }
    wordError.textContent = "";
    wordList.removeAttribute("aria-invalid");
    renderCard(words);
    wordStatus.textContent = `New card generated from ${words.length} distinct entries. All squares are unmarked.`;
  });

  function dismissOverlay() {
    overlay.classList.remove("is-visible");
    overlay.setAttribute("aria-hidden", "true");
    page.inert = false;
    announcementTrigger?.focus();
    announcementTrigger = null;
  }

  function announceBingo(completedKeys, trigger) {
    const newKeys = completedKeys.filter((key) => !announcedCompletedLines.has(key));
    if (newKeys.length === 0) return;
    newKeys.forEach((key) => announcedCompletedLines.add(key));

    announcementTrigger = trigger;
    overlay.classList.remove("is-visible");
    void overlay.offsetWidth;
    overlay.classList.add("is-visible");
    overlay.setAttribute("aria-hidden", "false");
    page.inert = true;
    dismissButton.focus();
  }

  function renderCard(words) {
    const card = BingoCard.sampleWords(words, 25);
    state.fill(false);
    announcedCompletedLines.clear();
    dismissOverlay();
    grid.replaceChildren();
    card.forEach((word, index) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "bingo-cell";
      button.setAttribute("aria-pressed", "false");
      button.textContent = word;

      button.addEventListener("click", () => {
        state[index] = !state[index];
        button.setAttribute("aria-pressed", String(state[index]));

        const completed = BingoCard.completedLines(state);
        const completedKeys = completed.map((line) => line.join("-"));
        announceBingo(completedKeys, button);
      });

      grid.appendChild(button);
    });
  }

  renderCard(window.BUZZ_WORDS);

  dismissButton.addEventListener("click", dismissOverlay);
  overlay.addEventListener("click", (event) => {
    if (event.target === overlay) dismissOverlay();
  });
  document.addEventListener("keydown", (event) => {
    if (!overlay.classList.contains("is-visible")) return;
    if (event.key === "Escape") {
      dismissOverlay();
    } else if (event.key === "Tab") {
      event.preventDefault();
      dismissButton.focus();
    }
  });
})();
