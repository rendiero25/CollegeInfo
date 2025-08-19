import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
export default defineConfig({
    plugins: [
        react(),
        tailwindcss(),
    ],
    build: {
        outDir: 'dist',
        assetsDir: 'assets'
    },
    // Important: Configure for SPA routing
    base: '/',
    // Add this for development server
    server: {
        historyApiFallback: true
    }
})