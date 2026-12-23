import React from 'react'
import ReactDOM from 'react-dom/client'
import { Provider } from 'react-redux'
import { BrowserRouter } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import { store } from './redux/store'
import App from './App'
import './index.css'
import './styles/global.css'

// Import fonts
const fontLink = document.createElement('link')
fontLink.href = 'https://fonts.googleapis.com/css2?family=Roboto:wght@300;400;500;700&family=Poppins:wght@400;500;600;700&display=swap'
fontLink.rel = 'stylesheet'
document.head.appendChild(fontLink)

// Set app title
document.title = 'Flipkart Clone - Online Shopping'

// Add meta tags
const metaCharset = document.createElement('meta')
metaCharset.setAttribute('charset', 'UTF-8')

const metaViewport = document.createElement('meta')
metaViewport.name = 'viewport'
metaViewport.content = 'width=device-width, initial-scale=1.0'

const metaDescription = document.createElement('meta')
metaDescription.name = 'description'
metaDescription.content = 'Flipkart Clone - Your one-stop destination for online shopping. Best deals on electronics, fashion, home essentials and more.'

const metaTheme = document.createElement('meta')
metaTheme.name = 'theme-color'
metaTheme.content = '#2874f0'

document.head.appendChild(metaCharset)
document.head.appendChild(metaViewport)
document.head.appendChild(metaDescription)
document.head.appendChild(metaTheme)

// Add favicon
const favicon = document.createElement('link')
favicon.rel = 'icon'
favicon.type = 'image/svg+xml'
favicon.href = '/vite.svg'
document.head.appendChild(favicon)

// Render App
ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <Provider store={store}>
      <BrowserRouter>
        <App />
        <Toaster
          position="top-right"
          reverseOrder={false}
          gutter={8}
          containerClassName=""
          containerStyle={{}}
          toastOptions={{
            // Default options
            duration: 3000,
            style: {
              background: '#363636',
              color: '#fff',
              fontSize: '14px',
              borderRadius: '8px',
              padding: '12px 16px',
              boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)'
            },
            // Success toast
            success: {
              duration: 3000,
              iconTheme: {
                primary: '#4ade80',
                secondary: '#fff'
              },
              style: {
                background: '#f0fdf4',
                color: '#166534',
                border: '1px solid #bbf7d0'
              }
            },
            // Error toast
            error: {
              duration: 4000,
              iconTheme: {
                primary: '#f87171',
                secondary: '#fff'
              },
              style: {
                background: '#fef2f2',
                color: '#991b1b',
                border: '1px solid #fecaca'
              }
            },
            // Loading toast
            loading: {
              duration: Infinity,
              style: {
                background: '#eff6ff',
                color: '#1e40af',
                border: '1px solid #bfdbfe'
              }
            }
          }}
        />
      </BrowserRouter>
    </Provider>
  </React.StrictMode>
)

// Remove loading spinner if exists
const loader = document.getElementById('initial-loader')
if (loader) {
  loader.style.display = 'none'
}

// Log app info
console.log(`
  🛒 Flipkart Clone
  📦 Version: 1.0.0
  ⚛️ React: ${React.version}
  🔗 API: ${import.meta.env.VITE_API_URL || 'http://localhost:8080/api'}
`)