/**
 * 记忆碎片 — 时间轴 / 回忆之书
 */
(function (global) {
  function getPet() {
    return typeof RBApp !== "undefined" ? RBApp.getCurrentPet() : null;
  }

  function load(petId) {
    const map = RBStorage.getFragments();
    return map[petId] || [];
  }

  function save(petId, list) {
    const map = RBStorage.getFragments();
    map[petId] = list;
    RBStorage.saveFragments(map);
  }

  const RB_Fragments = {
    mount(root) {
      const pet = getPet();
      if (!pet) {
        root.innerHTML = `<div class="empty-hint">先创建宠物，再收集属于你们的碎片吧。</div>`;
        return;
      }

      let items = load(pet.id).sort((a, b) => b.ts - a.ts);

      function render() {
        const tl = root.querySelector("[data-timeline]");
        tl.innerHTML = items.length
          ? `<div class="timeline">${items
              .map(
                (it) => `
            <div class="timeline-node">
              <div class="timeline-card">
                <div style="font-size:0.72rem;color:var(--text-soft);margin-bottom:6px">${RBUtils.formatDate(it.ts)}</div>
                ${RBUtils.escapeHtml(it.text).replace(/\n/g, "<br>")}
              </div>
            </div>`
              )
              .join("")}</div>`
          : `<div class="empty-hint">突然想起的小事，都值得被收藏。写一条碎片吧。</div>`;
      }

      root.innerHTML = `
        <div class="card">
          <h3 style="margin:0 0 8px;font-size:1rem">新的记忆碎片</h3>
          <form data-frag-form>
            <textarea class="textarea" style="min-height:88px" placeholder="例如：今天路过公园，闻到和你身上一样的草香…" required></textarea>
            <button type="submit" class="btn btn--primary" style="width:100%;margin-top:10px">放进回忆之书</button>
          </form>
        </div>
        <h3 style="margin:16px 4px 8px;font-size:0.95rem;color:var(--text-soft)">时间轴</h3>
        <div data-timeline></div>
      `;

      render();

      root.querySelector("[data-frag-form]").addEventListener("submit", (e) => {
        e.preventDefault();
        const ta = root.querySelector("[data-frag-form] textarea");
        const text = ta.value.trim();
        if (!text) return;
        items.unshift({ id: RBUtils.uid(), ts: Date.now(), text });
        save(pet.id, items);
        ta.value = "";
        render();
        RBUtils.toast("碎片已拼进你们的故事里 📖");
      });
    },
  };

  global.RB_Fragments = RB_Fragments;
})(typeof window !== "undefined" ? window : globalThis);
