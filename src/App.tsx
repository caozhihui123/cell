import { useState, useEffect } from 'react';
import { MainLayout } from './components/Layout/MainLayout';
import { KanbanBoard } from './components/Kanban/KanbanBoard';
import { StoragePage } from './components/Storage/StoragePage';
import { CompletedView } from './components/Views/CompletedView';
import { ArchivedView } from './components/Views/ArchivedView';
import { DeferredView } from './components/Views/DeferredView';
import { SettingsPage } from './components/Settings/SettingsPage';
import { ProjectDetailModal } from './components/ProjectDetail/ProjectDetailModal';
import { useUIStore } from './stores/uiStore';

export type PageType = 'dashboard' | 'completed' | 'archived' | 'deferred' | 'storage' | 'settings';

function App() {
  const [currentPage, setCurrentPage] = useState<PageType>('dashboard');
  const [detailProjectId, setDetailProjectId] = useState<string | null>(null);
  const { navigateTo, openProjectId, clearNavigate } = useUIStore();

  useEffect(() => {
    if (navigateTo) {
      setCurrentPage(navigateTo);
      if (openProjectId) {
        setDetailProjectId(openProjectId);
      }
      clearNavigate();
    }
  }, [navigateTo, openProjectId, clearNavigate]);

  const renderPage = () => {
    switch (currentPage) {
      case 'dashboard': return <KanbanBoard />;
      case 'completed': return <CompletedView />;
      case 'archived': return <ArchivedView />;
      case 'deferred': return <DeferredView />;
      case 'storage': return <StoragePage />;
      case 'settings': return <SettingsPage />;
      default: return <KanbanBoard />;
    }
  };

  return (
    <MainLayout currentPage={currentPage} onNavigate={setCurrentPage}>
      {renderPage()}
      {detailProjectId && (
        <ProjectDetailModal
          projectId={detailProjectId}
          onClose={() => setDetailProjectId(null)}
        />
      )}
    </MainLayout>
  );
}

export default App;
