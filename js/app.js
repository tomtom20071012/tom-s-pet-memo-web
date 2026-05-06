/**
 * 彩虹桥 SPA — 路由、宠物档案、里程碑提示
 */
(function () {
  const TABS = [
    { id: "memorial", label: "小窝", emoji: "🏠" },
    { id: "chat", label: "聊天", emoji: "💬" },
    { id: "diary", label: "日记", emoji: "📔" },
    { id: "memory", label: "回忆", emoji: "🌈" },
    { id: "community", label: "广场", emoji: "🫶" },
  ];

  const state = {
    tab: "memorial",
    /** @type {string|null} */
    petId: RBStorage.getCurrentPetId(),
  };

  function getPets() {
    return RBStorage.getPets();
  }

  function savePets(list) {
    RBStorage.savePets(list);
  }

  function getCurrentPet() {
    const pets = getPets();
    if (!pets.length) return null;
    let p = pets.find((x) => x.id === state.petId) || pets[0];
    p = RB_Milestones.syncDecorUnlocks(p);
    return p;
  }

  function persistPetDecorations(pet) {
    const pets = getPets();
    const i = pets.findIndex((x) => x.id === pet.id);
    if (i >= 0) {
      pets[i] = pet;
      savePets(pets);
    }
  }

  function checkMilestones() {
    const pet = getCurrentPet();
    if (!pet) return;
    const synced = RB_Milestones.syncDecorUnlocks(pet);
    persistPetDecorations(synced);

    const seenMap = RBStorage.getMilestonesSeen();
    const hit = RB_Milestones.getTriggeredMilestone(synced, seenMap[pet.id] || {});
    if (hit) {
      RBUtils.toast(`${hit.title}：${hit.message}`, 5200);
      RB_Milestones.markSeen(pet.id, hit.key);
    }
  }

  function renderHeader() {
    const title = document.getElementById("rb-header-title");
    const sub = document.getElementById("rb-header-sub");
    const sel = document.getElementById("rb-pet-select");
    const pets = getPets();
    if (!pets.length) {
      title.textContent = "彩虹桥";
      sub.textContent = "为 Ta 建一座温暖的小窝";
      sel.innerHTML = `<option value="">暂无档案</option>`;
      sel.disabled = true;
      return;
    }
    sel.disabled = false;
    const p = getCurrentPet();
    title.textContent = "彩虹桥";
    sub.textContent = p ? `${p.name} · 永远在心里` : "";
    sel.innerHTML = pets
      .map(
        (x) =>
          `<option value="${RBUtils.escapeHtml(x.id)}" ${x.id === p.id ? "selected" : ""}>${RBUtils.escapeHtml(x.name)}</option>`
      )
      .join("");
    state.petId = p.id;
    RBStorage.setCurrentPetId(p.id);
  }

  function renderTabBar() {
    const nav = document.getElementById("rb-bottom-nav");
    nav.innerHTML = TABS.map(
      (t) => `
      <button type="button" class="bottom-nav__item ${state.tab === t.id ? "bottom-nav__item--active" : ""}" data-tab="${t.id}">
        <span class="emoji">${t.emoji}</span>
        <span>${t.label}</span>
      </button>`
    ).join("");

    nav.querySelectorAll("[data-tab]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.tab = btn.dataset.tab;
        renderTabBar();
        renderPanel();
      });
    });
  }

  function renderPanel() {
    const panel = document.getElementById("rb-panel");
    panel.innerHTML = "";
    const pet = getCurrentPet();
    if (!pet && state.tab !== "community") {
      panel.innerHTML = `<div class="panel"><div class="empty-hint">请先创建一只宝贝的档案，小窝、聊天、日记等功能就会点亮。</div></div>`;
      return;
    }

    const wrap = document.createElement("div");
    wrap.className = "panel";
    panel.appendChild(wrap);

    if (state.tab === "memorial") RB_Memorial.mount(wrap);
    else if (state.tab === "chat") RB_Chat.mount(wrap);
    else if (state.tab === "diary") RB_Diary.mount(wrap);
    else if (state.tab === "memory") RB_Memory.mount(wrap);
    else if (state.tab === "community") RB_Community.mount(wrap);
  }

  function openOnboarding() {
    const overlay = document.createElement("div");
    overlay.className = "modal-overlay";
    overlay.innerHTML = `
      <div class="modal">
        <h2 class="modal__title">为 Ta 建档案</h2>
        <p style="margin:-8px 0 14px;font-size:0.85rem;color:var(--text-soft)">这些信息会用于 AI 聊天、日记回信与来信内容。仅保存在本机。</p>
        <form id="rb-onboard-form">
          <div class="form-row"><label class="label">名字 *</label><input class="input" name="name" required maxlength="20" placeholder="例如：豆豆" /></div>
          <div class="form-row"><label class="label">品种 *</label><input class="input" name="breed" required maxlength="32" placeholder="例如：柯基" /></div>
          <div class="form-row"><label class="label">外貌</label><textarea class="textarea" name="appearance" style="min-height:72px" maxlength="300" placeholder="毛色、眼睛、小特征…"></textarea></div>
          <div class="form-row"><label class="label">性格</label><textarea class="textarea" name="personality" style="min-height:72px" maxlength="300"></textarea></div>
          <div class="form-row"><label class="label">习惯</label><textarea class="textarea" name="habits" style="min-height:72px" maxlength="300"></textarea></div>
          <div class="form-row"><label class="label">难忘回忆</label><textarea class="textarea" name="memories" style="min-height:88px" maxlength="500"></textarea></div>
          <div class="form-row"><label class="label">离开的日子 *</label><input class="input" name="passedAt" type="date" required /></div>
          <div class="form-row"><label class="label">照片 URL（可选）</label><input class="input" name="photoUrl" type="url" placeholder="https://… 或先留空" /></div>
          <div style="display:flex;gap:10px;margin-top:6px">
            <button type="button" class="btn btn--ghost" style="flex:1" data-cancel>稍后再说</button>
            <button type="submit" class="btn btn--primary" style="flex:2">保存并开始</button>
          </div>
        </form>
      </div>`;
    document.body.appendChild(overlay);

    const today = new Date();
    const iso = RBUtils.formatDay(today.getTime());
    overlay.querySelector('input[name="passedAt"]').value = iso;

    overlay.querySelector("[data-cancel]").addEventListener("click", () => {
      overlay.remove();
    });
    overlay.addEventListener("click", (e) => {
      if (e.target === overlay) overlay.remove();
    });

    overlay.querySelector("#rb-onboard-form").addEventListener("submit", (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const pet = {
        id: RBUtils.uid(),
        name: String(fd.get("name") || "").trim(),
        breed: String(fd.get("breed") || "").trim(),
        appearance: String(fd.get("appearance") || "").trim(),
        personality: String(fd.get("personality") || "").trim(),
        habits: String(fd.get("habits") || "").trim(),
        memories: String(fd.get("memories") || "").trim(),
        passedAt: RBUtils.parsePassedDate(String(fd.get("passedAt") || "")),
        photos: [],
        candleCount: 0,
        decorations: { collar: false, toy: false, wreath: false },
      };
      const url = String(fd.get("photoUrl") || "").trim();
      if (url) pet.photos.push(url);
      const finalPet = RB_Milestones.syncDecorUnlocks(pet);
      const pets = getPets();
      pets.push(finalPet);
      savePets(pets);
      state.petId = finalPet.id;
      RBStorage.setCurrentPetId(finalPet.id);
      overlay.remove();
      RBUtils.toast(`欢迎 ${finalPet.name} 的小窝落成 🏡`);
      refreshAll();
    });
  }

  function refreshAll() {
    checkMilestones();
    renderHeader();
    renderTabBar();
    renderPanel();
  }

  const RBApp = {
    state,
    getCurrentPet,
    refreshHeader: renderHeader,
    refresh: refreshAll,
  };

  window.RBApp = RBApp;

  document.getElementById("rb-btn-add-pet").addEventListener("click", openOnboarding);

  document.getElementById("rb-pet-select").addEventListener("change", (e) => {
    const id = e.target.value;
    state.petId = id;
    RBStorage.setCurrentPetId(id);
    refreshAll();
  });

  function init() {
    checkMilestones();
    renderHeader();
    renderTabBar();
    renderPanel();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
