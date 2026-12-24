import React from 'react'
import ReactDOM from 'react-dom/client'
import { Provider } from 'react-redux'
import { BrowserRouter } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import { store } from './redux/store'
import App from './App'
import './index.css'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <Provider store={store}>
      <BrowserRouter>
        <App />
        <Toaster
          position="top-center"
          gutter={10}
          toastOptions={{
            duration: 3000,
            className: '!rounded-xl !bg-ink-900 !px-4 !py-3 !text-sm !font-medium !text-white !shadow-pop',
            success: { iconTheme: { primary: '#34d399', secondary: '#171523' } },
            error: { duration: 4000, iconTheme: { primary: '#f87171', secondary: '#171523' } }
          }}
        />
      </BrowserRouter>
    </Provider>
  </React.StrictMode>
)
