import '../css/app.css';
import { createInertiaApp, type ResolvedComponent } from '@inertiajs/react';
import { createRoot } from 'react-dom/client';

type PageModule = {
    default: ResolvedComponent;
};

const appName = import.meta.env.VITE_APP_NAME || 'HRIS System';

createInertiaApp({
    title: (title) => (title ? `${title} - ${appName}` : appName),
    resolve: async (name) => {
        const pages = import.meta.glob<PageModule>('./Pages/**/*.tsx');
        const loader = pages[`./Pages/${name}.tsx`];

        if (!loader) {
            throw new Error(`Halaman Inertia tidak ditemukan: ./Pages/${name}.tsx`);
        }

        const mod = await loader();
        return mod.default;
    },
    setup({ el, App, props }) {
        if (el) {
            createRoot(el).render(<App {...props} />);
        }
    },
    progress: {
        color: '#059669',
    },
});
