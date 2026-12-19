import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { createRouter, RouterProvider } from '@tanstack/react-router';
import { lazy, StrictMode, Suspense } from 'react';
import { createRoot } from 'react-dom/client';
import { Toaster } from 'sonner';
import { routeTree } from './routeTree.gen';
import './index.css';

const Devtools = import.meta.env.DEV ? lazy(() => import('./devtools')) : null;

const queryClient = new QueryClient();
const router = createRouter({ routeTree });

declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router;
  }
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
      <Toaster position="top-right" containerAriaLabel="通知" />
      {Devtools && (
        <Suspense fallback={null}>
          <Devtools router={router} />
        </Suspense>
      )}
    </QueryClientProvider>
  </StrictMode>,
);
