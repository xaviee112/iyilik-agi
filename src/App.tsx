/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { RouterProvider, useRouter } from './context/RouterContext';
import { AccessibilityProvider } from './context/AccessibilityContext';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { ChatbotWidget } from './components/ChatbotWidget';
import { HomePage } from './pages/HomePage';
import { DonatePage } from './pages/DonatePage';
import { TrackingPage } from './pages/TrackingPage';
import { ContactPage } from './pages/ContactPage';
import { CommunityPage } from './pages/CommunityPage';
import { AdminPage } from './pages/AdminPage';
import { NotFoundPage } from './pages/NotFoundPage';
import { Analytics } from '@vercel/analytics/react';

function AppRoutes() {
  const { pathname } = useRouter();
  const normalized = pathname !== '/' ? pathname.replace(/\/+$/, '') : '/';

  let content = <NotFoundPage />;
  if (normalized === '/') {
    content = <HomePage />;
  } else if (normalized === '/donate') {
    content = <DonatePage />;
  } else if (normalized === '/tracking') {
    content = <TrackingPage />;
  } else if (normalized === '/sizin-sayenizde') {
    content = <CommunityPage />;
  } else if (normalized === '/contact') {
    content = <ContactPage />;
  } else if (normalized === '/admin') {
    content = <AdminPage />;
  }

  return (
    <div className="flex min-h-screen flex-col bg-white text-[#18181B]">
      <Header />
      <main className="flex-1">{content}</main>
      <Footer />
      <ChatbotWidget />
    </div>
  );
}

export default function App() {
  return (
    <AccessibilityProvider>
      <RouterProvider>
        <AppRoutes />
        <Analytics />
      </RouterProvider>
    </AccessibilityProvider>
  );
}
