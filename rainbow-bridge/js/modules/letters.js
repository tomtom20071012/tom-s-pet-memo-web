/**
 * 彩虹桥来信 — RBApi.generateBridgeLetter
 */
(function (global) {
  function getPet() {
    return typeof RBApp !== "undefined" ? RBApp.getCurrentPet() : null;
  }

  function loadLetters(petId) {
    const map = RBStorage.getLetters();
    return map[petId] || [];
  }

  function saveLetters(petId, list) {
    const map = RBStorage.getLetters();
    map[petId] = list;
    RBStorage.saveLetters(map);
  }

  const RB_Letters = {
    mount(root) {
      const pet = getPet();
      if (!pet) {
        root.innerHTML = `<div class="empty-hint">创建档案后，就能收到来自彩虹桥的长信。</div>`;
        return;
      }

      const days = RB_Milestones.getDaysSince(pet.passedAt);
      let letters = loadLetters(pet.id).sort((a, b) => b.ts - a.ts);

      function render() {
        const box = root.querySelector("[data-letters]");
        box.innerHTML = letters.length
          ? letters
              .map(
                (L) => `
            <div class="card" style="margin-bottom:12px">
              <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px">
                <span class="badge">彩虹桥来信</span>
                <span style="font-size:0.72rem;color:var(--text-soft)">${RBUtils.formatDate(L.ts)}</span>
              </div>
              <div class="letter-paper">${RBUtils.escapeHtml(L.content)}</div>
            </div>`
              )
              .join("")
          : `<div class="empty-hint">还没有来信。点击下方按钮，让信使为你捎一段话吧。</div>`;
      }

      root.innerHTML = `
        <div class="card">
          <p style="margin:0 0 12px;font-size:0.9rem;line-height:1.55;color:var(--text-soft)">
            离开 <strong>${days}</strong> 天的思念，会被风写成信。你可以不定期请求一封温暖长信（接口：<code style="font-size:0.75rem">RBApi.generateBridgeLetter</code>）。
          </p>
          <button type="button" class="btn btn--primary" style="width:100%" data-btn-letter>请彩虹桥捎一封信 ✉️</button>
        </div>
        <div data-letters></div>
      `;

      render();

      root.querySelector("[data-btn-letter]").addEventListener("click", async () => {
        const btn = root.querySelector("[data-btn-letter]");
        btn.disabled = true;
        btn.textContent = "信使飞行中…";
        const res = await RBApi.generateBridgeLetter({
          pet,
          daysSince: days,
        });
        letters.unshift({
          id: RBUtils.uid(),
          ts: Date.now(),
          content: res.content,
        });
        saveLetters(pet.id, letters);
        render();
        btn.disabled = false;
        btn.textContent = "请彩虹桥捎一封信 ✉️";
        RBUtils.toast("一封长信已轻轻落在你的手心");
      });
    },
  };

  global.RB_Letters = RB_Letters;
})(typeof window !== "undefined" ? window : globalThis);
