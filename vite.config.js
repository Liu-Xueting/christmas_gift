import vue from '@vitejs/plugin-vue'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  // 相对路径产出：同一份 dist 可直接部署到根目录或任意子目录（GitHub Pages 项目站等）
  base: './',
  plugins: [vue()],
})
