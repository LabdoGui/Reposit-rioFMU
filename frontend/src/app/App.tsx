import { RouterProvider } from 'react-router-dom';
import { AccessibilityBar } from '@/components/accessibility/AccessibilityBar';
import { AppProviders } from './providers';
import { router } from './router';

export function App() {
  return (
    <AppProviders>
      {/* Antes das páginas no DOM: quem navega por teclado chega à barra logo no início. */}
      <AccessibilityBar />
      <RouterProvider router={router} />
    </AppProviders>
  );
}
