(function () {
  "use strict";

  const grid = document.getElementById("bingo-grid");
  const page = document.querySelector(".app-shell");
  const overlay = document.getElementById("bingo-overlay");
  const dismissButton = document.getElementById("bingo-dismiss");
  const xShare = document.getElementById("x-share");
  const instagramShare = document.getElementById("instagram-share");
  const card = BingoCard.sampleWords(window.BUZZ_WORDS, 25);
  const state = Array(25).fill(false);
  let announcedCompletedLines = new Set();
  let announcementTrigger = null;

  const shareMessage = "Checkon Github Fusion created MyBuzzWordBingo #CopilotFusionSweepstakes";
  const demoUrl = "https://ozbob.github.io/MyBuzzWordBingo/";
  const shareText = `${shareMessage} ${demoUrl}`;

  xShare.href = `https://twitter.com/intent/tweet?text=${encodeURIComponent(shareText)}`;

  instagramShare.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(shareText);
      instagramShare.title = "Post text copied - paste it into Instagram";
      instagramShare.setAttribute("aria-label", "Post text copied - paste it into Instagram");
      window.open("https://www.instagram.com/", "_blank", "noopener,noreferrer");
    } catch {
      window.prompt("Copy this message for your Instagram post:", shareText);
      window.open("https://www.instagram.com/", "_blank", "noopener,noreferrer");
    }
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
