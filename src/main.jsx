import React from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import App from './App.jsx';
import './index.css';
import './styles/Wonder.css';
// Keep local placeholders available if a remote photograph cannot load.
window.addEventListener('error', event => {
    const img = event.target;
    if (!(img instanceof HTMLImageElement))
        return;
    const fallback = img.src.split('#fallback=')[1];
    if (fallback)
        img.src = decodeURIComponent(fallback);
}, true);
createRoot(document.getElementById('root')).render(<React.StrictMode>
    <BrowserRouter>
        <App />
        <Toaster
            position="top-center"
            containerStyle={{ top: '50%', bottom: 'auto', transform: 'translateY(-50%)', zIndex: 10000 }}
            toastOptions={{
                className: 'woodland-toast',
                duration: 2400,
                success: { duration: 2400, iconTheme: { primary: '#647D65', secondary: '#FAF6ED' } },
                error: { duration: 4200, iconTheme: { primary: '#A74D40', secondary: '#FAF6ED' } },
            }}
        />
    </BrowserRouter>
</React.StrictMode>);
import './styles/Premium.css';
