import { defineConfig } from 'vite'
import uni from '@dcloudio/vite-plugin-uni'
import pkg from './package.json'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [uni()],
  define: {
    // App version shown in UI, sourced from package.json
    __APP_VERSION__: JSON.stringify(pkg.version),
  },
})
