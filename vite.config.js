import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { resolve } from 'path'

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  // Library build: npm run build:lib
  if (mode === 'lib') {
    return {
      plugins: [react({ jsxRuntime: 'automatic' })],
      build: {
        lib: {
          entry: resolve(__dirname, 'src/index.js'),
          name: 'BracketForge',
          formats: ['es', 'cjs'],
          fileName: (format) => `bracket-forge.${format}.js`,
        },
        rollupOptions: {
          external: ['react', 'react-dom', 'react/jsx-runtime'],
          output: {
            globals: {
              react: 'React',
              'react-dom': 'ReactDOM',
              'react/jsx-runtime': 'jsxRuntime',
            },
          },
        },
        cssFileName: 'bracket-forge',
        outDir: 'dist',
        emptyOutDir: true,
        copyPublicDir: false,
      },
    }
  }

  // Default: demo app build
  return {
    plugins: [react()],
  }
})
