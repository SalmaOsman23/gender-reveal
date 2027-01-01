import { createRoot } from 'react-dom/client';
import { App } from './App';
import { config } from './config';
import './styles.css';

const container = document.getElementById('root');
if (!container) throw new Error('Root element #root is missing from index.html');

createRoot(container).render(<App config={config} />);
