import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

// Vite 配置保持最小化，便于课程演示环境快速启动与构建。
export default defineConfig({
  plugins: [vue()],
  server: {
    port: 5173,
    open: true
  }
})
