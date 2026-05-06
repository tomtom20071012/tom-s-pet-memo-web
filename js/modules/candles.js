/**
 * 思念蜡烛：点亮、计数、动画
 */
(function (global) {
  const RB_Candles = {
    lightPetCandle(petId) {
      const pets = RBStorage.getPets();
      const idx = pets.findIndex((p) => p.id === petId);
      if (idx < 0) return null;
      pets[idx] = {
        ...pets[idx],
        candleCount: (pets[idx].candleCount || 0) + 1,
      };
      RBStorage.savePets(pets);
      return pets[idx];
    },

    renderBurst(container) {
      const sparks = document.createElement("div");
      sparks.className = "sparkles";
      for (let i = 0; i < 10; i++) {
        const sp = document.createElement("span");
        sp.className = "sparkle";
        const ang = (Math.PI * 2 * i) / 10;
        const dist = 36 + Math.random() * 24;
        sp.style.setProperty("--dx", `${Math.cos(ang) * dist}px`);
        sp.style.setProperty("--dy", `${Math.sin(ang) * dist}px`);
        sp.style.left = "50%";
        sp.style.top = "50%";
        sparks.appendChild(sp);
      }
      container.appendChild(sparks);
      const btn = container.querySelector(".candle-btn");
      if (btn) {
        btn.classList.add("candle-btn--burst");
        setTimeout(() => {
          btn.classList.remove("candle-btn--burst");
          sparks.remove();
        }, 850);
      }
    },
  };

  global.RB_Candles = RB_Candles;
})(typeof window !== "undefined" ? window : globalThis);
