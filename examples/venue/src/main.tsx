import { createRoot } from 'react-dom/client';
import { fixture } from './fixture';
import Studio from './studio/Studio';

createRoot(document.getElementById('root')!).render(<Studio data={fixture()} />);
