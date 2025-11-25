import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';

export default defineConfig({
  plugins: [vue()],
  base: '/bangkok-traveler/', // 替換為你的 GitHub 儲存庫名稱
});