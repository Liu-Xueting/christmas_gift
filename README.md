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

### 部署到 Cloudflare Pages（推荐：免费、无需域名、国内可直连）

⚠️ **必须部署到 Pages，不能用 Workers。** `workers.dev` 整个根域被 GFW DNS 污染，国内解析到投毒 IP 后 TLS 握手超时；`pages.dev` 未被污染，实测可直连。`wrangler.toml` 里的 `pages_build_output_dir` 会让 `wrangler deploy`（Workers）直接报错拦截，防止误部署。

命令行部署：

```bash
npm install
npx wrangler login
npx wrangler pages project create aurora-christmas-tree --production-branch main
npm run deploy        # = vite build && wrangler pages deploy
```

拖拽部署（不用命令行）：Cloudflare 控制台 → Workers & Pages → Create application → Get started → **Drag and drop your files**，项目名填 `aurora-christmas-tree`，把 `dist/` 拖进去。地址同样是 `*.pages.dev`。

其他免费 HTTPS 托管选项：

- **Cloudflare Pages**：`*.pages.dev`，国内实测可直连 ← 推荐
- **Netlify**：`*.netlify.app`，实测可直连
- **Vercel**：`*.vercel.app` ❌ 国内被封，但**绑自有域名并把 CNAME 指向 `cname-china.vercel-dns.com` 后可用**（不需要备案）
- **腾讯云 EdgeOne Pages**：默认 `*.edgeone.app` 在大陆受限（需 3 小时有效的预览链接），要长期稳定访问必须绑自定义域名，且境内加速需 ICP 备案
- **GitHub Pages**：`*.github.io`，部分线路不通

部署在子目录时（GitHub Pages 项目站、`/gift/` 这类路径）已经处理好了：`vite.config.js` 里 `base: './'` 用相对路径产出，`sw.js` 也是相对路径注册，manifest 里全是 `./` 开头的相对地址。`public/_headers` 给 wasm/模型设了长缓存、给 `sw.js` 设了不缓存。

装成 App：iOS Safari「分享 → 添加到主屏幕」，Android Chrome「⋮ → 添加到主屏幕」。Service Worker 会缓存应用外壳，wasm 和模型走缓存优先，二次打开不用重新下载。

## 已知限制

- 摄像头手势依赖 `document.baseURI` 解析 `./wasm` 和 `./models`，所以只能部署在网站根目录或用相对路径的子目录
- 微信内置浏览器不给摄像头权限，会提示换用系统浏览器
- 识别是几何规则判定（关节角度 + 指尖距离），不是训练出来的分类器，只有上表这 6 种固定手势
