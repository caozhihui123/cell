import { useState, useEffect, useRef, useCallback } from 'react';
import { Search, FileText, MapPin, X } from 'lucide-react';
import { useUIStore } from '@/stores/uiStore';

interface GlobalSearchProps {
  onClose: () => void;
}

export function GlobalSearch({ onClose }: GlobalSearchProps) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<any>({ projects: [], storageLocations: [] });
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const isElectron = !!window.electronAPI;
  const { requestNavigate } = useUIStore();

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  const performSearch = useCallback(async () => {
    if (!query.trim()) {
      setResults({ projects: [], storageLocations: [] });
      return;
    }
    if (isElectron) {
      const data = await window.electronAPI.searchProjects(query);
      setResults(data);
    }
  }, [query, isElectron]);

  useEffect(() => {
    const timer = setTimeout(performSearch, 200);
    return () => clearTimeout(timer);
  }, [performSearch]);

  const allItems = [
    ...results.projects.map((p: any) => ({ type: 'project' as const, data: p })),
    ...results.storageLocations.map((s: any) => ({ type: 'location' as const, data: s }))
  ];

  const handleSelect = (item: typeof allItems[number]) => {
    if (item.type === 'project') {
      requestNavigate('dashboard', { projectId: item.data.id });
    } else {
      requestNavigate('storage', {
        highlightStorage: {
          boxId: item.data.box_id,
          wellId: item.data.well_id
        }
      });
    }
    onClose();
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex(i => Math.min(i + 1, allItems.length - 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex(i => Math.max(i - 1, 0));
    } else if (e.key === 'Enter') {
      const item = allItems[selectedIndex];
      if (item) {
        handleSelect(item);
      }
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-start justify-center z-50 pt-[15vh]" onClick={onClose}>
      <div
        className="bg-white rounded-xl shadow-2xl w-full max-w-xl overflow-hidden"
        onClick={e => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 px-4 py-3 border-b border-gray-100">
          <Search size={18} className="text-gray-400" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={e => { setQuery(e.target.value); setSelectedIndex(0); }}
            onKeyDown={handleKeyDown}
            placeholder="搜索项目或菌种..."
            className="flex-1 text-sm outline-none"
          />
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
            <X size={16} />
          </button>
        </div>
        <div className="max-h-[50vh] overflow-y-auto">
          {allItems.length === 0 && query.trim() && (
            <div className="p-4 text-sm text-gray-400 text-center">未找到结果</div>
          )}
          {allItems.map((item, idx) => (
            <div
              key={`${item.type}-${idx}`}
              onClick={() => handleSelect(item)}
              className={`px-4 py-2.5 flex items-center gap-3 cursor-pointer text-sm ${
                idx === selectedIndex ? 'bg-blue-50' : 'hover:bg-gray-50'
              }`}
            >
              {item.type === 'project' ? (
                <>
                  <FileText size={16} className="text-blue-500 shrink-0" />
                  <div className="flex-1 min-w-0">
                    <div className="font-medium truncate">{item.data.name}</div>
                    <div className="text-xs text-gray-400">阶段 {item.data.currentStage}</div>
                  </div>
                </>
              ) : (
                <>
                  <MapPin size={16} className="text-green-500 shrink-0" />
                  <div className="flex-1 min-w-0">
                    <div className="font-medium truncate">{item.data.project_name}</div>
                    <div className="text-xs text-gray-400">{item.data.box_name} / {item.data.well_id}</div>
                  </div>
                </>
              )}
            </div>
          ))}
        </div>
        <div className="px-4 py-2 bg-gray-50 text-xs text-gray-400 flex items-center justify-between">
          <span>↑↓ 选择，Enter 跳转</span>
          <span>ESC 关闭</span>
        </div>
      </div>
    </div>
  );
}
