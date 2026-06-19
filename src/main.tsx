import { createRoot } from 'react-dom/client'
import { Toaster } from '@/components/ui/sonner'
import './index.css'
import App from './App'

createRoot(document.getElementById('root')!).render(
  <>
    <Toaster position="top-center" richColors closeButton />
    <App />
  </>,
)
