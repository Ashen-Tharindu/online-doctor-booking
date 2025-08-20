import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import './index.css'; // optional if you have Tailwind

const root = createRoot(document.getElementById('root'));
root.render(<App />);
