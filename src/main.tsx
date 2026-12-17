import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import App from './App'
import { ManagerAuthProvider } from './features/manager/auth/ManagerAuthProvider'
import './index.css'

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <BrowserRouter>
      <ManagerAuthProvider>
        <App />
      </ManagerAuthProvider>
    </BrowserRouter>
  </React.StrictMode>,
)
