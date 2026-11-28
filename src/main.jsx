import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import './index.css'
import { RestaurantConfigProvider } from './config/RestaurantConfigContext.jsx'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <RestaurantConfigProvider>
      <App />
    </RestaurantConfigProvider>
  </React.StrictMode>,
)
