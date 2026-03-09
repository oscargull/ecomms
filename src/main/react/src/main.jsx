import {DevSupport} from "@react-buddy/ide-toolbox";
import {ComponentPreviews, useInitial} from "./dev/index";
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
// Import Bootstrap first, then our custom styles (so overrides work)
import 'bootstrap/dist/css/bootstrap.min.css';
import './styles/index.css'
import './styles/toast.css'
import 'bootstrap/dist/js/bootstrap.bundle.min.js';
import App from './App'
import { AuthProvider } from './context/AuthContext'
import { ToastProvider } from './context/ToastContext'
import { BusinessProvider } from './context/BusinessContext'
import { ClienteProvider } from './context/ClienteContext'
import ToastContainer from './components/ui/ToastContainer'

const rootElement = document.getElementById('root')
if (!rootElement) throw new Error('Failed to find the root element')

createRoot(rootElement).render(
    <StrictMode>
        <AuthProvider>
            <ToastProvider>
                <BusinessProvider>
                    <ClienteProvider>
                        <App/>
                        <ToastContainer />
                    </ClienteProvider>
                </BusinessProvider>
            </ToastProvider>
        </AuthProvider>
    </StrictMode>,
)


