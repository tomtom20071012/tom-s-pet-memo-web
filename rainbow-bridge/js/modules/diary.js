/**
 * 双向日记：主人书写 + AI 宠物回信（RBApi.generateDiaryReply）
 */
(function (global) {
  function getPet() {
    return typeof RBApp !== "undefined" ? RBApp.getCurrentPet() : null;
  }

  function loadEntries(petId) {
    const map = RBStorage.getDiaries();
    return map[petId] || [];
  }

  function saveEntries(petId, list) {
    const map = RBStorage.getDiaries();
    map[petId] = list;
    RBStorage.saveDiaries(map);
  }

  const RB_Diary = {
    mount(root) {
      const pet = getPet();
      if (!pet) {
        root.innerHTML = `<div class="empty-hint">先创建宠物档案，再记录你们的心情吧。</div>`;
        return;
      }

      let entries = loadEntries(pet.id).sort((a, b) => b.ts - a.ts);

      function render() {
        const list = root.querySelector("[data-diary-list]");
        list.innerHTML = entries.length
          ? entries
              .map(
                (e) => `
          <article class="diary-item">
            <div class="diary-item__date">${RBUtils.formatDate(e.ts)}</div>
            <div class="diary-item__owner">${RBUtils.escapeHtml(e.ownerText).replace(/\n/g, "<br>")}</div>
            <div class="diary-item__reply"><strong>${RBUtils.escapeHtml(pet.name)}：</strong>${RBUtils.escapeHtml(e.replyText).replace(/\n/g, "<br>")}</div>
          </article>`
              )
              .join("")
          : `<div class="empty-hint">还没有日记，写第一篇给 Ta 吧。</div>`;
      }

      root.innerHTML = `
        <div class="card">
          <h3 style="margin:0 0 10px;font-size:1rem">写一篇日记</h3>
          <form data-diary-form>
            <textarea class="textarea" placeholder="今天的心情、想对 Ta 说的话…" required data-diary-body></textarea>
            <button type="submit" class="btn btn--primary" style="width:100%;margin-top:10px">保存并生成回信</button>
          </form>
        </div>
        <h3 style="margin:16px 4px 8px;font-size:0.95rem;color:var(--text-soft)">日记本</h3>
        <div data-diary-list></div>
      `;

      render();

      root.querySelector("[data-diary-form]").addEventListener("submit", async (e) => {
        e.preventDefault();
        const body = root.querySelector("[data-diary-body]").value.trim();
        if (!body) return;
        const btn = root.querySelector("[data-diary-form] button");
        btn.disabled = true;
        btn.textContent = "正在请 Ta 回信…";
        const reply = await RBApi.generateDiaryReply({
          pet,
          ownerEntry: body,
        });
        entries.unshift({
          id: RBUtils.uid(),
          ts: Date.now(),
          ownerText: body,
          replyText: reply.content,
        });
        saveEntries(pet.id, entries);
        root.querySelector("[data-diary-body]").value = "";
        render();
        btn.disabled = false;
        btn.textContent = "保存并生成回信";
        RBUtils.toast("回信已轻轻落在你的日记里 💌");
        if (typeof RBApp !== "undefined") RBApp.refreshHeader?.();
      });
    },
  };

  global.RB_Diary = RB_Diary;
})(typeof window !== "undefined" ? window : globalThis);
