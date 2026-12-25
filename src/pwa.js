// 注册 Service Worker：启用离线访问与「添加到主屏幕」能力
// 注意：register 的路径必须是相对路径，部署到子目录（如 GitHub Pages 项目站）时才不会 404
// 仅在生产构建注册：开发模式下缓存会挡住热更新
if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch((err) => {
      console.warn('[pwa] Service Worker 注册失败：', err)
    })
  })
}
