import { LayoutDashboard, CheckCircle, Archive, PauseCircle, Database, Settings } from 'lucide-react';
import { PageType } from '@/App';

interface SidebarProps {
  currentPage: PageType;
  onNavigate: (page: PageType) => void;
}

const navItems: Array<{ page: PageType; label: string; icon: React.ElementType }> = [
  { page: 'dashboard', label: '看板', icon: LayoutDashboard },
  { page: 'completed', label: '已完成', icon: CheckCircle },
  { page: 'archived', label: '已归档', icon: Archive },
  { page: 'deferred', label: '已延期', icon: PauseCircle },
  { page: 'storage', label: '存储', icon: Database },
  { page: 'settings', label: '设置', icon: Settings },
];

export function Sidebar({ currentPage, onNavigate }: SidebarProps) {
  return (
    <aside className="w-56 bg-white border-r border-gray-200 flex flex-col shrink-0">
      <div className="p-4 border-b border-gray-200">
        <h1 className="text-lg font-bold text-gray-800">Strain Manager</h1>
        <p className="text-xs text-gray-500 mt-1">菌株构建管理系统</p>
      </div>
      <nav className="flex-1 p-2 space-y-1">
        {navItems.map((item) => {
          const isActive = currentPage === item.page;
          const Icon = item.icon;
          return (
            <button
              key={item.page}
              onClick={() => onNavigate(item.page)}
              className={`
                w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors
                ${isActive
                  ? 'bg-blue-50 text-blue-700'
                  : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'}
              `}
            >
              <Icon size={18} />
              {item.label}
            </button>
          );
        })}
      </nav>
      <div className="p-4 border-t border-gray-200 text-xs text-gray-400">
        v1.0.0
      </div>
    </aside>
  );
}
