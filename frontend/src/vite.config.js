import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path'

export default defineConfig({
  plugins: [
    react({
      // Enable Fast Refresh
      fastRefresh: true,
      // Include CSS files in HMR
      include: '**/*.{jsx,js}',
      // Babel configuration
      babel: {
        plugins: [],
        // Use React automatic runtime
        presets: [
          ['@babel/preset-react', { runtime: 'automatic' }]
        ]
      }
    })
  ],

  // Resolve aliases
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
      '@components': path.resolve(__dirname, './src/components'),
      '@pages': path.resolve(__dirname, './src/pages'),
      '@redux': path.resolve(__dirname, './src/redux'),
      '@services': path.resolve(__dirname, './src/services'),
      '@hooks': path.resolve(__dirname, './src/hooks'),
      '@utils': path.resolve(__dirname, './src/utils'),
      '@styles': path.resolve(__dirname, './src/styles'),
      '@assets': path.resolve(__dirname, './src/assets')
    }
  },

  // Development server
  server: {
    port: 3000,
    host: true,
    open: true,
    // Hot Module Replacement
    hmr: {
      overlay: true
    },
    // Proxy API requests to backend
    proxy: {
      '/api': {
        target: 'http://localhost:8080',
        changeOrigin: true,
        secure: false,
        // Don't rewrite path
        rewrite: (path) => path,
        // Handle errors
        configure: (proxy, options) => {
          proxy.on('error', (err, req, res) => {
            console.log('Proxy error:', err)
          })
          proxy.on('proxyReq', (proxyReq, req, res) => {
            console.log('Proxying request:', req.method, req.url)
          })
          proxy.on('proxyRes', (proxyRes, req, res) => {
            console.log('Proxy response:', proxyRes.statusCode, req.url)
          })
        }
      }
    }
  },

  // Build configuration
  build: {
    // Output directory
    outDir: 'dist',
    // Enable source maps for production
    sourcemap: false,
    // Minify with Terser
    minify: 'terser',
    // Terser options
    terserOptions: {
      compress: {
        drop_console: true,
        drop_debugger: true
      }
    },
    // Chunk splitting
    rollupOptions: {
      output: {
        manualChunks: {
          // Split vendor chunks
          vendor: ['react', 'react-dom', 'react-router-dom'],
          redux: ['@reduxjs/toolkit', 'react-redux'],
          ui: ['@mui/material', '@mui/icons-material', '@emotion/react', '@emotion/styled'],
          utils: ['axios', 'react-hook-form', 'react-hot-toast', 'react-icons']
        }
      }
    },
    // Increase chunk size warning limit
    chunkSizeWarningLimit: 1000
  },

  // CSS options
  css: {
    // CSS modules
    modules: {
      localsConvention: 'camelCaseOnly'
    },
    // PostCSS
    postcss: {
      plugins: []
    },
    // Preprocessor options
    preprocessorOptions: {
      scss: {
        additionalData: ''
      }
    },
    // Dev sourcemap
    devSourcemap: true
  },

  // Environment variables
  envPrefix: 'VITE_',
  envDir: './',

  // Optimization
  optimizeDeps: {
    include: [
      'react',
      'react-dom',
      'react-router-dom',
      '@reduxjs/toolkit',
      'react-redux',
      'axios',
      'react-hot-toast'
    ],
    exclude: []
  },

  // Preview server
  preview: {
    port: 4173,
    host: true,
    open: true
  },

  // Esbuild options
  esbuild: {
    // Drop console in production
    drop: process.env.NODE_ENV === 'production' ? ['console', 'debugger'] : [],
    // JSX factory
    jsxFactory: 'React.createElement',
    jsxFragment: 'React.Fragment'
  },

  // Log level
  logLevel: 'info',

  // Clear screen on rebuild
  clearScreen: false
})