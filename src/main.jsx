import { createRoot } from 'react-dom/client';
import { expireLocal } from './lib/wipe.js';
expireLocal(30);
import App from './App.jsx';
import './styles.css';
import './lib/install.js';
createRoot(document.getElementById('root')).render(<App />);
// no accidental text selection (long-press on phones) except in text fields
document.addEventListener('selectstart', e => { const el = e.target.nodeType === 1 ? e.target : e.target.parentElement; if (!el || !el.closest('input, textarea, [contenteditable]')) e.preventDefault(); });
