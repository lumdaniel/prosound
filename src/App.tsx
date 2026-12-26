import { lazy, Suspense, useEffect, useState } from 'react';
import { HashRouter, Route, Routes, useLocation } from 'react-router-dom';
import { AnimatePresence, MotionConfig } from 'framer-motion';
import { AppShell } from '@/components/layout/AppShell';
import { ErrorBoundary } from '@/components/layout/ErrorBoundary';
import { FeedbackProvider, Spinner } from '@/components/ui';
import { SettingsProvider, useSettings } from '@/lib/hooks';
import { ensureSeeded } from '@/lib/seed';

const DashboardPage = lazy(() => import('@/features/dashboard/DashboardPage'));
const M32Page = lazy(() => import('@/features/m32/M32Page'));
const FxPage = lazy(() => import('@/features/fx/FxPage'));
const FxDetailPage = lazy(() => import('@/features/fx/FxDetailPage'));
const EqPage = lazy(() => import('@/features/eq/EqPage'));
const EventsPage = lazy(() => import('@/features/events/EventsPage'));
const EventDetailPage = lazy(() => import('@/features/events/EventDetailPage'));
const InputListsPage = lazy(() => import('@/features/inputlists/InputListsPage'));
const InputListEditorPage = lazy(() => import('@/features/inputlists/InputListEditorPage'));
const SoundcheckPage = lazy(() => import('@/features/soundcheck/SoundcheckPage'));
const KnowledgePage = lazy(() => import('@/features/knowledge/KnowledgePage'));
const CalculatorsPage = lazy(() => import('@/features/calculators/CalculatorsPage'));
const InventoryPage = lazy(() => import('@/features/inventory/InventoryPage'));
const AssistantPage = lazy(() => import('@/features/assistant/AssistantPage'));
const NotesPage = lazy(() => import('@/features/notes/NotesPage'));
const SettingsPage = lazy(() => import('@/features/settings/SettingsPage'));
const NotFoundPage = lazy(() => import('@/features/NotFoundPage'));

function AnimatedRoutes() {
  const location = useLocation();
  useEffect(() => {
    document.getElementById('main-scroll')?.scrollTo({ top: 0 });
  }, [location.pathname]);
  return (
    <ErrorBoundary resetKey={location.pathname}>
      <Suspense fallback={<Spinner label="Loading module…" className="py-32" />}>
        <AnimatePresence mode="wait">
          <Routes location={location} key={location.pathname}>
            <Route path="/" element={<DashboardPage />} />
            <Route path="/m32" element={<M32Page />} />
            <Route path="/fx" element={<FxPage />} />
            <Route path="/fx/:id" element={<FxDetailPage />} />
            <Route path="/eq" element={<EqPage />} />
            <Route path="/events" element={<EventsPage />} />
            <Route path="/events/:id" element={<EventDetailPage />} />
            <Route path="/input-lists" element={<InputListsPage />} />
            <Route path="/input-lists/:id" element={<InputListEditorPage />} />
            <Route path="/soundcheck" element={<SoundcheckPage />} />
            <Route path="/knowledge" element={<KnowledgePage />} />
            <Route path="/knowledge/:topicId" element={<KnowledgePage />} />
            <Route path="/calculators" element={<CalculatorsPage />} />
            <Route path="/inventory" element={<InventoryPage />} />
            <Route path="/assistant" element={<AssistantPage />} />
            <Route path="/notes" element={<NotesPage />} />
            <Route path="/settings" element={<SettingsPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </AnimatePresence>
      </Suspense>
    </ErrorBoundary>
  );
}

function Boot() {
  const { settings } = useSettings();
  const [ready, setReady] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    ensureSeeded()
      .then(() => setReady(true))
      .catch((e) => {
        console.error(e);
        setError(e instanceof Error ? e.message : String(e));
        setReady(true);
      });
  }, []);

  if (!ready) {
    return (
      <div className="app-backdrop grid h-full place-items-center">
        <Spinner label="Starting ProSound…" />
      </div>
    );
  }

  return (
    <MotionConfig reducedMotion={settings.animations ? 'user' : 'always'}>
      <HashRouter>
        <AppShell>
          {error && (
            <div className="m-4 rounded-xl border border-danger/40 bg-danger/10 p-4 text-sm text-danger">
              Local database could not be opened: {error}. Data will not be saved in this browser session (private mode or storage blocked?).
            </div>
          )}
          <AnimatedRoutes />
        </AppShell>
      </HashRouter>
    </MotionConfig>
  );
}

export default function App() {
  return (
    <SettingsProvider>
      <FeedbackProvider>
        <Boot />
      </FeedbackProvider>
    </SettingsProvider>
  );
}
