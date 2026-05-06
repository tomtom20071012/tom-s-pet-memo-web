/**
 * 社群广场 — 本地帖子，互相鼓励
 */
(function (global) {
  function seedIfEmpty() {
    let posts = RBStorage.getCommunity();
    if (!posts.length) {
      posts = [
        {
          id: RBUtils.uid(),
          author: "小橘灯",
          ts: Date.now() - 86400000 * 2,
          body: "我的毛毛走了一个月了，还是会哭。但在这里看到大家的留言，好像没那么孤单了。我们一起慢慢好起来，好吗？",
        },
        {
          id: RBUtils.uid(),
          author: "云朵糖",
          ts: Date.now() - 86400000,
          body: "今天第一次试着给Ta写日记，写着写着就笑了。原来思念也可以是甜甜的。",
        },
      ];
      RBStorage.saveCommunity(posts);
    }
  }

  const RB_Community = {
    mount(root) {
      seedIfEmpty();
      let posts = RBStorage.getCommunity().sort((a, b) => b.ts - a.ts);

      function render() {
        const list = root.querySelector("[data-posts]");
        list.innerHTML = posts
          .map(
            (p) => `
          <article class="post">
            <div class="post__meta">${RBUtils.escapeHtml(p.author)} · ${RBUtils.formatDate(p.ts)}</div>
            <div class="post__body">${RBUtils.escapeHtml(p.body).replace(/\n/g, "<br>")}</div>
          </article>`
          )
          .join("");
      }

      root.innerHTML = `
        <div class="card">
          <h3 style="margin:0 0 8px;font-size:1rem">说一句温暖的话</h3>
          <form data-com-form>
            <div class="form-row">
              <label class="label">昵称</label>
              <input class="input" name="nick" maxlength="16" placeholder="例如：追星星的人" required />
            </div>
            <div class="form-row">
              <label class="label">分享 / 鼓励</label>
              <textarea class="textarea" name="body" placeholder="你的故事、想对陌生同路人说的鼓励…" required></textarea>
            </div>
            <button type="submit" class="btn btn--primary" style="width:100%">发布到广场</button>
          </form>
        </div>
        <h3 style="margin:16px 4px 8px;font-size:0.95rem;color:var(--text-soft)">大家的留言</h3>
        <div data-posts></div>
      `;

      render();

      root.querySelector("[data-com-form]").addEventListener("submit", (e) => {
        e.preventDefault();
        const fd = new FormData(e.target);
        const author = String(fd.get("nick") || "").trim();
        const body = String(fd.get("body") || "").trim();
        if (!author || !body) return;
        posts.unshift({
          id: RBUtils.uid(),
          author,
          ts: Date.now(),
          body,
        });
        RBStorage.saveCommunity(posts);
        e.target.reset();
        render();
        RBUtils.toast("你的光已抵达广场 ✨");
      });
    },
  };

  global.RB_Community = RB_Community;
})(typeof window !== "undefined" ? window : globalThis);
