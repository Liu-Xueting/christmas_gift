# 极光圣诞树 · 手势交互粒子圣诞树

用 three.js 做的粒子圣诞树，配合 MediaPipe 手部关键点识别，可以用摄像头手势控制它。

| 手势 | 效果 |
| --- | --- |
| 🖐️ 张开 | 粒子绽放，跟随手掌移动旋转 |
| ✊ 握拳 | 聚合成树 |
| 👌 捏合 | 抓取悬浮的照片 |
| 🫰 比心 | 下爱心雨 |
| ☝️ 食指 | 切换配色主题 |
| ✌️ 剪刀 | 大雪 / 小雪 |

无摄像头时可用鼠标拖拽旋转、滚轮缩放、点击照片放大。

## 开发

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # 产出 dist/
npm run preview  # 预览构建产物
```

首次进入点「先用鼠标 / 触屏体验」可直接玩；要用手势则点「开启摄像头 · 手势唤醒」，会下载识别模型（约 7.5MB）与 wasm 运行时（13.8MB），两者都在 `public/` 下已内置。

## 目录

```
public/
  wasm/          MediaPipe wasm 运行时（从 node_modules/@mediapipe/tasks-vision/wasm 复制）
  models/        hand_landmarker.task 手势识别模型
  photos/        照片清单 manifest.json，文件名数组；图片放同目录
  sw.js          Service Worker，离线缓存
  manifest.webmanifest   PWA 清单
src/
  main.js        入口：装配场景、手势、UI 事件
  tree.js        three.js 场景：粒子树、极光天空、照片拍立得、爱心雨
  gestures.js    MediaPipe 手部关键点 → 手势判定（几何规则，非模型分类）
  themes.js      配色主题
  music.js       WebAudio 音效
  pwa.js         Service Worker 注册
```

## 部署与分享

站点是纯静态资源，`npm run build` 产出的 `dist/` 直接丢到任意静态托管即可。

**必须用 HTTPS**（或 `localhost`）。摄像头 API 只在安全上下文可用，明文 HTTP 下 `navigator.mediaDevices` 为 `undefined`，手势功能会被禁用——这只影响摄像头，鼠标/触屏模式仍然可用。

免费 HTTPS 托管选项：

- **Cloudflare Pages**：连仓库 → 构建命令 `npm run build` → 输出目录 `dist`
- **Vercel**：导入仓库 → 框架选 Vite → 输出目录 `dist`
- **Netlify**：导入仓库 → 构建 `npm run build` → 发布目录 `dist`
- **GitHub Pages**：仓库 Settings → Pages → 来源选 GitHub Actions，构建产物推到 `gh-pages` 分支

部署在子目录时（GitHub Pages 项目站、`/gift/` 这类路径）已经处理好了：`vite.config.js` 里 `base: './'` 用相对路径产出，`sw.js` 也是相对路径注册，manifest 里全是 `./` 开头的相对地址。

装成 App：iOS Safari「分享 → 添加到主屏幕」，Android Chrome「⋮ → 添加到主屏幕」。Service Worker 会缓存应用外壳，wasm 和模型走缓存优先，二次打开不用重新下载。

## 已知限制

- 摄像头手势依赖 `document.baseURI` 解析 `./wasm` 和 `./models`，所以只能部署在网站根目录或用相对路径的子目录
- 微信内置浏览器不给摄像头权限，会提示换用系统浏览器
- 识别是几何规则判定（关节角度 + 指尖距离），不是训练出来的分类器，只有上表这 6 种固定手势
