/**
 * 宠物小窝 / 纪念馆
 */
(function (global) {
  function getPet() {
    return typeof RBApp !== "undefined" ? RBApp.getCurrentPet() : null;
  }

  function diaryCount(petId) {
    const d = RBStorage.getDiaries()[petId] || [];
    return d.length;
  }

  function renderDecor(pet) {
    const defs = [
      { key: "collar", icon: "📿", name: "星光项圈", need: "离开第 7 天" },
      { key: "toy", icon: "🧸", name: "云朵小玩具", need: "离开第 30 天" },
      { key: "wreath", icon: "💐", name: "彩虹花环", need: "离开第 365 天" },
    ];
    return defs
      .map((d) => {
        const ok = pet.decorations?.[d.key];
        return `
        <div class="decor-item ${ok ? "decor-item--unlocked" : ""}">
          <div class="decor-item__icon">${ok ? d.icon : "🔒"}</div>
          <div class="decor-item__name">${d.name}</div>
          <div class="decor-item__name" style="font-weight:500;font-size:0.68rem;margin-top:4px">${ok ? "已解锁" : d.need}</div>
        </div>`;
      })
      .join("");
  }

  function bindCandle(root, pet) {
    const wrap = root.querySelector("[data-candle-wrap]");
    if (!wrap) return;
    const btn = wrap.querySelector(".candle-btn");
    btn.classList.add("candle-btn--lit");
    btn.addEventListener("click", () => {
      btn.classList.remove("candle-btn--pulse");
      void btn.offsetWidth;
      btn.classList.add("candle-btn--pulse");
      RB_Candles.renderBurst(wrap);
      const updated = RB_Candles.lightPetCandle(pet.id);
      RBUtils.toast("烛光已点亮，思念会传到彩虹桥 ✨");
      const num = wrap.closest(".panel").querySelector("[data-candle-num]");
      if (num && updated) num.textContent = String(updated.candleCount);
      if (typeof RBApp !== "undefined") RBApp.refreshHeader?.();
    });
  }

  const RB_Memorial = {
    mount(root) {
      const pet = getPet();
      if (!pet) {
        root.innerHTML = `<div class="empty-hint">还没有小宠物档案，点右上角「+」创建吧。</div>`;
        return;
      }

      const days = RB_Milestones.getDaysSince(pet.passedAt);
      const photo =
        pet.photos && pet.photos[0]
          ? `<img class="den-hero__photo" src="${RBUtils.escapeHtml(pet.photos[0])}" alt="">`
          : `<div class="den-hero__placeholder">🐾</div>`;

      root.innerHTML = `
        <div class="den-hero card--glow">
          ${photo}
          <div class="den-hero__meta">
            <h2 class="den-hero__name">${RBUtils.escapeHtml(pet.name)}</h2>
            <p class="den-hero__breed">${RBUtils.escapeHtml(pet.breed || "")}</p>
          </div>
        </div>
        <div class="den-stats">
          <div class="den-stat">
            <div class="den-stat__num" data-candle-num>${pet.candleCount || 0}</div>
            <div class="den-stat__label">点亮蜡烛</div>
          </div>
          <div class="den-stat">
            <div class="den-stat__num">${days}</div>
            <div class="den-stat__label">离开天数</div>
          </div>
          <div class="den-stat">
            <div class="den-stat__num">${diaryCount(pet.id)}</div>
            <div class="den-stat__label">日记篇数</div>
          </div>
        </div>
        <div class="card">
          <h3 style="margin:0 0 12px;font-size:1rem">思念蜡烛</h3>
          <p style="margin:0 0 8px;font-size:0.85rem;color:var(--text-soft)">轻轻点一下，让温暖的光陪陪你。</p>
          <div class="candle-zone" data-candle-wrap>
            <button type="button" class="candle-btn candle-btn--lit" aria-label="点亮思念蜡烛">
              <span class="candle-glow-ring"></span>
              <span class="candle-btn__flame">🔥</span>
            </button>
          </div>
        </div>
        <div class="card">
          <h3 style="margin:0 0 12px;font-size:1rem">虚拟小装饰</h3>
          <div class="decor-grid">${renderDecor(pet)}</div>
        </div>
        <div class="card">
          <h3 style="margin:0 0 8px;font-size:1rem">思念里程碑</h3>
          <p style="margin:0;font-size:0.88rem;line-height:1.55;color:var(--text-soft)">
            ${RBUtils.escapeHtml(RB_Milestones.nextMilestoneHint(pet))}
          </p>
        </div>
        <div class="card">
          <h3 style="margin:0 0 8px;font-size:1rem">纪念馆寄语</h3>
          <p style="margin:0;font-size:0.88rem;line-height:1.55;color:var(--text-soft)">
            ${RBUtils.escapeHtml(pet.memories || "把你们的故事慢慢写进日记与回忆里吧。")}
          </p>
        </div>
      `;

      bindCandle(root, pet);
    },
  };

  global.RB_Memorial = RB_Memorial;
})(typeof window !== "undefined" ? window : globalThis);
