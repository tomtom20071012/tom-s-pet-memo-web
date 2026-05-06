# 彩虹桥（Rainbow Bridge）

悼念逝去宠物的纯前端单页应用：奶黄 / 浅橘 / 柔粉治愈风，数据保存在浏览器 `localStorage`，AI 相关接口集中在 `js/api.js`（当前为模拟，可对接 OpenAI 兼容 API）。

## 本地运行

```bash
cd rainbow-bridge
python3 -m http.server 8080
```

浏览器打开 `http://localhost:8080/`。

## 接入 AI（可选）

编辑 `js/api.js` 中的 `RBApi.CONFIG`：填写 `chat.baseUrl`、`chat.apiKey`、`image.baseUrl`、`image.apiKey` 等，请求格式与常见 `/v1/chat/completions`、`/v1/images/generations` 一致。

## 目录结构

- `index.html` — 入口
- `css/` — 全局样式与模块样式
- `js/app.js` — SPA 壳与建档
- `js/api.js` — 统一 API
- `js/storage.js` — 本地存储键名与读写
- `js/modules/` — 各功能模块

## 许可

可按需自行添加许可证文件。
