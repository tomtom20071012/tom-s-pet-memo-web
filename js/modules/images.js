/**
 * AI 图片生成 — RBApi.generateImage（预留绘图接口）
 */
(function (global) {
  function getPet() {
    return typeof RBApp !== "undefined" ? RBApp.getCurrentPet() : null;
  }

  function load(petId) {
    const map = RBStorage.getImages();
    return map[petId] || [];
  }

  function save(petId, list) {
    const map = RBStorage.getImages();
    map[petId] = list;
    RBStorage.saveImages(map);
  }

  const RB_Images = {
    mount(root) {
      const pet = getPet();
      if (!pet) {
        root.innerHTML = `<div class="empty-hint">创建档案后可生成插画风的纪念图（当前为 SVG 占位）。</div>`;
        return;
      }

      let imgs = load(pet.id).sort((a, b) => b.ts - a.ts);

      function renderGallery() {
        const g = root.querySelector("[data-gallery]");
        g.innerHTML = imgs.length
          ? imgs
              .map(
                (im) => `
            <div class="card" style="padding:12px;margin-bottom:10px">
              <div style="font-size:0.72rem;color:var(--text-soft);margin-bottom:8px">${RBUtils.formatDate(im.ts)} · ${RBUtils.escapeHtml(im.kind)}</div>
              <img class="img-preview" src="${RBUtils.escapeHtml(im.url)}" alt="" />
              <div style="font-size:0.78rem;color:var(--text-soft);margin-top:8px;line-height:1.45">${RBUtils.escapeHtml(im.prompt)}</div>
            </div>`
              )
              .join("")
          : `<div class="empty-hint">还没有生成记录。</div>`;
      }

      root.innerHTML = `
        <div class="card">
          <p style="margin:0 0 12px;font-size:0.88rem;line-height:1.55;color:var(--text-soft)">
            调用 <code style="font-size:0.75rem">RBApi.generateImage</code>，提示词会自动带上档案信息。未配置 Key 时返回可爱占位图。
          </p>
          <div style="display:flex;flex-direction:column;gap:8px">
            <button type="button" class="btn btn--primary" data-gen="pet">生成 Ta 的肖像画 🎨</button>
            <button type="button" class="btn btn--ghost" data-gen="together">生成「主人与 Ta」的合照 🖼️</button>
          </div>
        </div>
        <h3 style="margin:16px 4px 8px;font-size:0.95rem;color:var(--text-soft)">画廊</h3>
        <div data-gallery></div>
      `;

      renderGallery();

      async function run(kind) {
        const base = [
          "治愈系水彩插画",
          "奶黄浅橘柔粉配色",
          "柔和光线",
          "可爱动物",
          `宠物名字：${pet.name}`,
          `品种：${pet.breed}`,
          pet.appearance ? `外貌：${pet.appearance}` : "",
        ]
          .filter(Boolean)
          .join("，");

        const prompt =
          kind === "together"
            ? `${base}，主人与宠物温馨相拥或并肩坐在夕阳草地，手游感圆角可爱风`
            : `${base}，单独肖像，大眼睛温柔微笑，背景有小彩虹与小花`;

        const btn = root.querySelector(`[data-gen="${kind}"]`);
        btn.disabled = true;
        const res = await RBApi.generateImage({ prompt });
        const url =
          res.url ||
          "data:image/svg+xml," +
          encodeURIComponent(
            `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="300"><rect fill="#FFE8F0" width="100%" height="100%"/><text x="50%" y="50%" text-anchor="middle" fill="#8B7A72" font-family="sans-serif" font-size="14">图片生成失败，请稍后重试</text></svg>`
          );
        imgs.unshift({
          id: RBUtils.uid(),
          ts: Date.now(),
          kind: kind === "together" ? "合照" : "肖像",
          prompt,
          url,
        });
        save(pet.id, imgs);
        renderGallery();
        btn.disabled = false;
        RBUtils.toast(res.mock ? "已生成占位图（接入 API 后为真实图片）" : "图片已生成");
      }

      root.querySelector('[data-gen="pet"]').addEventListener("click", () => run("pet"));
      root
        .querySelector('[data-gen="together"]')
        .addEventListener("click", () => run("together"));
    },
  };

  global.RB_Images = RB_Images;
})(typeof window !== "undefined" ? window : globalThis);
