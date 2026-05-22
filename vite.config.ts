import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { imageApiPlugin } from './server/imagePlugin'

export default defineConfig({
  plugins: [react(), imageApiPlugin()],
})
