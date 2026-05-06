/**
 * 回忆模块壳：记忆碎片 + 彩虹桥来信 + AI 绘忆
 */
(function (global) {
  const RB_Memory = {
    mount(root) {
      let sub = "fragments";

      root.innerHTML = `
        <div class="sub-tabs" role="tablist">
          <button type="button" class="sub-tab sub-tab--active" data-sub="fragments">碎片</button>
          <button type="button" class="sub-tab" data-sub="letters">来信</button>
          <button type="button" class="sub-tab" data-sub="images">绘忆</button>
        </div>
        <div data-memory-panel></div>
      `;

      const panel = root.querySelector("[data-memory-panel]");

      function setActive(name) {
        sub = name;
        root.querySelectorAll(".sub-tab").forEach((b) => {
          b.classList.toggle("sub-tab--active", b.dataset.sub === name);
        });
        panel.innerHTML = "";
        if (name === "fragments") RB_Fragments.mount(panel);
        else if (name === "letters") RB_Letters.mount(panel);
        else if (name === "images") RB_Images.mount(panel);
      }

      root.querySelectorAll(".sub-tab").forEach((btn) => {
        btn.addEventListener("click", () => setActive(btn.dataset.sub));
      });

      setActive(sub);
    },
  };

  global.RB_Memory = RB_Memory;
})(typeof window !== "undefined" ? window : globalThis);
