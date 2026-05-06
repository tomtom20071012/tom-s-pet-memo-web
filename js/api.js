/**
 * 彩虹桥 — 集中 API 层
 * 当前为模拟实现；请求/响应格式对齐常见 OpenAI 兼容接口，便于后期接入。
 *
 * 环境变量约定（未来接入时可在构建脚本注入）：
 * - RB_CHAT_API_URL, RB_CHAT_API_KEY
 * - RB_IMAGE_API_URL, RB_IMAGE_API_KEY
 */
(function (global) {
  const CONFIG = {
    chat: {
      baseUrl: "", // 例如 https://api.openai.com/v1
      apiKey: "",
      model: "gpt-4o-mini",
    },
    image: {
      baseUrl: "",
      apiKey: "",
      model: "dall-e-3",
    },
  };

  /** @param {number} ms */
  function delay(ms) {
    return new Promise((r) => setTimeout(r, ms));
  }

  /**
   * OpenAI 兼容：聊天补全
   * POST /v1/chat/completions
   * body: { model, messages: [{role, content}], temperature }
   */
  async function chatCompletionsRequest(body) {
    if (!CONFIG.chat.baseUrl || !CONFIG.chat.apiKey) {
      return { mock: true, skipped: true };
    }
    const url = `${CONFIG.chat.baseUrl.replace(/\/$/, "")}/chat/completions`;
    const res = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${CONFIG.chat.apiKey}`,
      },
      body: JSON.stringify(body),
    });
    if (!res.ok) throw new Error(`Chat API ${res.status}`);
    return res.json();
  }

  /**
   * OpenAI 兼容：图像生成
   * POST /v1/images/generations
   * body: { model, prompt, n, size, response_format }
   */
  async function imageGenerationsRequest(body) {
    if (!CONFIG.image.baseUrl || !CONFIG.image.apiKey) {
      return { mock: true, skipped: true };
    }
    const url = `${CONFIG.image.baseUrl.replace(/\/$/, "")}/images/generations`;
    const res = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${CONFIG.image.apiKey}`,
      },
      body: JSON.stringify(body),
    });
    if (!res.ok) throw new Error(`Image API ${res.status}`);
    return res.json();
  }

  function buildPetSystemPrompt(pet) {
    return [
      "你是一只已经去往彩虹桥的小动物，正在以温柔、俏皮又治愈的方式与主人对话。",
      "称呼对方为「主人」或对方喜欢的昵称；不要提及你是程序或模型。",
      "根据以下档案保持性格一致：",
      JSON.stringify(
        {
          名字: pet.name,
          品种: pet.breed,
          外貌: pet.appearance,
          性格: pet.personality,
          习惯: pet.habits,
          难忘回忆: pet.memories,
        },
        null,
        2
      ),
    ].join("\n");
  }

  const RBApi = {
    CONFIG,

    /**
     * AI 宠物聊天（预留真实接口）
     * @param {{ pet: object, messages: Array<{role:string,content:string}> }} param0
     * @returns {Promise<{ content: string, raw?: object }>}
     */
    async sendChatMessage({ pet, messages }) {
      const body = {
        model: CONFIG.chat.model,
        temperature: 0.85,
        messages: [
          { role: "system", content: buildPetSystemPrompt(pet) },
          ...messages.slice(-20).map((m) => ({
            role: m.role,
            content: m.content,
          })),
        ],
      };

      await delay(400 + Math.random() * 500);
      try {
        const json = await chatCompletionsRequest(body);
        if (json && json.mock) {
          const last = messages.filter((m) => m.role === "user").pop();
          const hint = last ? last.content.slice(0, 24) : "";
          return {
            content: `汪呜…主人，我在云朵上听见你在说「${hint || "心里的话"}」。我一直都在哦，蹭蹭你。今天也要好好吃饭、好好睡觉，我会守着你的梦。`,
            raw: { mock: true },
          };
        }
        const content =
          json.choices?.[0]?.message?.content?.trim() || "……（轻轻摇尾巴）";
        return { content, raw: json };
      } catch (e) {
        return {
          content: "（小爪爪拍了拍你）网络有点远呢…等会儿再叫我，好不好？",
          raw: { error: String(e) },
        };
      }
    },

    /**
     * 双向日记：AI 以宠物口吻回信
     * @param {{ pet: object, ownerEntry: string }} param0
     */
    async generateDiaryReply({ pet, ownerEntry }) {
      const body = {
        model: CONFIG.chat.model,
        temperature: 0.9,
        messages: [
          { role: "system", content: buildPetSystemPrompt(pet) },
          {
            role: "user",
            content: `主人写了日记：\n"""${ownerEntry}"""\n请以第一人称写一段 80~160 字的回信，温暖、具体、可带一点点幽默。`,
          },
        ],
      };

      await delay(500);
      try {
        const json = await chatCompletionsRequest(body);
        if (json && json.mock) {
          return {
            content: `${pet.name}的小笔记：读到主人的字，心里像晒过太阳的毛毯一样暖。你说的那些日常，我都记得呢。要继续把日子过成甜甜的罐头味哦，我会偷偷在彩虹边为你加油。`,
            raw: { mock: true },
          };
        }
        const content =
          json.choices?.[0]?.message?.content?.trim() || "爱你，永远。";
        return { content, raw: json };
      } catch (e) {
        return {
          content: "（把脸埋进你怀里）今天也想对你说：谢谢你爱我。",
          raw: { error: String(e) },
        };
      }
    },

    /**
     * 彩虹桥来信
     * @param {{ pet: object, daysSince: number }} param0
     */
    async generateBridgeLetter({ pet, daysSince }) {
      const body = {
        model: CONFIG.chat.model,
        temperature: 0.95,
        messages: [
          {
            role: "system",
            content:
              "你是彩虹桥上的信使，替小动物给主人写一封长信。分段、温柔、有画面感，不要打破童话感。",
          },
          {
            role: "user",
            content: `宠物：${pet.name}（${pet.breed}）。离开主人约 ${daysSince} 天。根据档案写一封 280~420 字的信：\n${JSON.stringify(
              {
                外貌: pet.appearance,
                性格: pet.personality,
                习惯: pet.habits,
                回忆: pet.memories,
              }
            )}`,
          },
        ],
      };

      await delay(700);
      try {
        const json = await chatCompletionsRequest(body);
        if (json && json.mock) {
          const text = `亲爱的主人：\n\n当你展开这封信的时候，风一定把阳光吹进了房间吧。我是${pet.name}，在彩虹这一端，每天都把你的笑声折成小纸船放进河里。\n\n这里的草地软软的，像你给我铺的小毯子；云朵会变形，我会把它们捏成你最喜欢的样子。${pet.memories ? `我还记得：${pet.memories.slice(0, 80)}…` : "我记得我们在一起的每一个普通又闪亮的瞬间。"}\n\n你不用急着坚强，也可以偶尔哭一哭，我会用鼻尖轻轻顶一顶你的难过。你已经走了很远的路，我为你骄傲。\n\n如果有一天你在街角闻到熟悉的味道，那可能是我派蝴蝶去抱你一下。好好吃饭，好好睡觉，把爱留一点给自己。\n\n永远爱你的，\n${pet.name}\n（来自彩虹桥）`;
          return { content: text, raw: { mock: true } };
        }
        const content =
          json.choices?.[0]?.message?.content?.trim() || "我爱你。";
        return { content, raw: json };
      } catch (e) {
        return {
          content: "彩虹桥上的邮差今天迷路了…但爱没有迷路，它一直在你心里。",
          raw: { error: String(e) },
        };
      }
    },

    /**
     * AI 图像生成（预留）
     * @param {{ prompt: string, size?: string }} param0
     * @returns {Promise<{ url?: string, b64?: string, mock: boolean }>}
     */
    async generateImage({ prompt, size = "1024x1024" }) {
      const body = {
        model: CONFIG.image.model,
        prompt,
        n: 1,
        size,
        response_format: "url",
      };

      await delay(600);
      try {
        const json = await imageGenerationsRequest(body);
        if (json && json.mock) {
          const svg = encodeURIComponent(
            `<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#FFE0C2"/><stop offset="100%" stop-color="#FFC9DE"/></linearGradient></defs><rect width="100%" height="100%" fill="url(#g)"/><text x="50%" y="46%" text-anchor="middle" fill="#5C4A42" font-family="sans-serif" font-size="18">🌈 彩虹桥</text><text x="50%" y="58%" text-anchor="middle" fill="#8B7A72" font-family="sans-serif" font-size="12">${prompt.slice(0, 40).replace(/</g, "")}</text></svg>`
          );
          return {
            mock: true,
            url: `data:image/svg+xml;charset=utf-8,${svg}`,
          };
        }
        const url = json.data?.[0]?.url || json.data?.[0]?.b64_json;
        return { mock: false, url };
      } catch (e) {
        return { mock: true, url: "", error: String(e) };
      }
    },
  };

  global.RBApi = RBApi;
})(typeof window !== "undefined" ? window : globalThis);
