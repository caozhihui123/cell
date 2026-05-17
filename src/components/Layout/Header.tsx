import { useState, useEffect, useCallback } from 'react';
import { Search, Plus } from 'lucide-react';
import { GlobalSearch } from '../Search/GlobalSearch';
import { CreateProjectModal } from '../Kanban/CreateProjectModal';

export function Header() {
  const [searchOpen, setSearchOpen] = useState(false);
  const [createOpen, setCreateOpen] = useState(false);

  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
      e.preventDefault();
      setSearchOpen(true);
    }
  }, []);

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown]);

  return (
    <>
      <header className="h-14 bg-white border-b border-gray-200 flex items-center justify-between px-4 shrink-0">
        <div className="flex items-center gap-2 text-gray-400">
          <Search size={16} />
          <span className="text-sm">按 Ctrl+K 搜索</span>
        </div>
        <button
          onClick={() => setCreateOpen(true)}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors"
        >
          <Plus size={16} />
          新建项目
        </button>
      </header>
      {searchOpen && <GlobalSearch onClose={() => setSearchOpen(false)} />}
      {createOpen && <CreateProjectModal onClose={() => setCreateOpen(false)} />}
    </>
  );
}
