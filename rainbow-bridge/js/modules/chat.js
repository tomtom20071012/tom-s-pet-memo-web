/**
 * AI 宠物聊天 — 微信风界面，调用 RBApi.sendChatMessage
 */
(function (global) {
  function getPet() {
    return typeof RBApp !== "undefined" ? RBApp.getCurrentPet() : null;
  }

  function loadMessages(petId) {
    const map = RBStorage.getChats();
    if (!map[petId] || !map[petId].length) {
      return [
        {
          id: RBUtils.uid(),
          role: "assistant",
          content:
            "主人主人！我在这里哦～今天有没有好好喝水？我在云朵上看着你笑呢。",
          ts: Date.now(),
        },
      ];
    }
    return map[petId];
  }

  function saveMessages(petId, list) {
    const map = RBStorage.getChats();
    map[petId] = list;
    RBStorage.saveChats(map);
  }

  const RB_Chat = {
    mount(root) {
      const pet = getPet();
      if (!pet) {
        root.innerHTML = `<div class="empty-hint">创建宠物档案后，就可以和 Ta 说说话啦。</div>`;
        return;
      }

      let messages = loadMessages(pet.id);

      function renderList() {
        const listEl = root.querySelector(".chat-list");
        listEl.innerHTML = messages
          .map((m) => {
            const isUser = m.role === "user";
            return `
            <div class="bubble-row ${isUser ? "bubble-row--user" : ""}">
              <div class="bubble ${isUser ? "bubble--user" : "bubble--pet"}">${RBUtils.escapeHtml(m.content).replace(/\n/g, "<br>")}</div>
            </div>`;
          })
          .join("");
        listEl.scrollTop = listEl.scrollHeight;
      }

      root.innerHTML = `
        <div class="chat-shell">
          <div class="chat-top">
            <div class="chat-avatar">🐾</div>
            <div>
              <div style="font-weight:800">${RBUtils.escapeHtml(pet.name)}</div>
              <div style="font-size:0.75rem;color:var(--text-soft)">彩虹桥 · 陪伴聊天</div>
            </div>
          </div>
          <div class="chat-list"></div>
          <form class="chat-input-bar" data-chat-form>
            <input type="text" placeholder="想对 Ta 说什么…" maxlength="500" autocomplete="off" data-chat-input />
            <button type="submit" class="btn btn--primary btn--sm">发送</button>
          </form>
        </div>
        <p style="font-size:0.72rem;color:var(--text-soft);margin:10px 4px 0;text-align:center">对话由 RBApi.sendChatMessage 接入，当前为模拟回复。</p>
      `;

      renderList();

      const form = root.querySelector("[data-chat-form]");
      const input = root.querySelector("[data-chat-input]");

      form.addEventListener("submit", async (e) => {
        e.preventDefault();
        const text = (input.value || "").trim();
        if (!text) return;
        input.value = "";
        const userMsg = {
          id: RBUtils.uid(),
          role: "user",
          content: text,
          ts: Date.now(),
        };
        messages.push(userMsg);
        saveMessages(pet.id, messages);
        renderList();

        const typingRow = document.createElement("div");
        typingRow.className = "bubble-row";
        typingRow.innerHTML = `<div class="bubble bubble--pet bubble--typing">Ta 正在输入…</div>`;
        root.querySelector(".chat-list").appendChild(typingRow);
        root.querySelector(".chat-list").scrollTop =
          root.querySelector(".chat-list").scrollHeight;

        const apiMsgs = messages.map((m) => ({
          role: m.role === "user" ? "user" : "assistant",
          content: m.content,
        }));

        const res = await RBApi.sendChatMessage({
          pet,
          messages: apiMsgs,
        });

        typingRow.remove();
        messages.push({
          id: RBUtils.uid(),
          role: "assistant",
          content: res.content,
          ts: Date.now(),
        });
        saveMessages(pet.id, messages);
        renderList();
      });
    },
  };

  global.RB_Chat = RB_Chat;
})(typeof window !== "undefined" ? window : globalThis);
