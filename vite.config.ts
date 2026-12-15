import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Relative base: the build can be hosted from any sub-folder.
export default defineConfig({ base: './', plugins: [react()] })
