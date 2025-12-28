import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@features': '/src/features',
      '@components': '/src/components',
      '@hooks': '/src/hooks',
      '@utils': '/src/utils',
      '@services': '/src/services',
      '@types': '/src/types',
      '@constants': '/src/constants',
      '@context': '/src/context',
      '@pages': '/src/pages'
    }
  }
})
