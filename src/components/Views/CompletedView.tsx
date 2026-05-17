import { useEffect, useState } from 'react';
import { CheckCircle, RotateCcw, Eye } from 'lucide-react';
import { Project, Status } from '@/types';
import { useProjectStore } from '@/stores/projectStore';
import { ProjectDetailModal } from '../ProjectDetail/ProjectDetailModal';

export function CompletedView() {
  const { fetchProjects, updateProjectStatus } = useProjectStore();
  const [projects, setProjects] = useState<Project[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  useEffect(() => {
    loadProjects();
  }, []);

  const loadProjects = async () => {
    const data = await window.electronAPI.getProjects(Status.Completed);
    setProjects(data);
  };

  const handleRestore = async (id: string) => {
    await updateProjectStatus(id, Status.Active);
    await loadProjects();
  };

  return (
    <div className="h-full flex flex-col">
      <div className="flex items-center gap-2 mb-4">
        <CheckCircle size={20} className="text-blue-500" />
        <h2 className="text-lg font-bold text-gray-900">已完成项目</h2>
        <span className="text-sm text-gray-400">({projects.length})</span>
      </div>
      <div className="bg-white border border-gray-200 rounded-lg flex-1 overflow-auto">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 sticky top-0">
            <tr>
              <th className="text-left px-4 py-3 font-medium text-gray-600">项目名称</th>
              <th className="text-left px-4 py-3 font-medium text-gray-600">当前阶段</th>
              <th className="text-left px-4 py-3 font-medium text-gray-600">更新时间</th>
              <th className="text-left px-4 py-3 font-medium text-gray-600">保种编号</th>
              <th className="text-right px-4 py-3 font-medium text-gray-600">操作</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {projects.map(p => (
              <tr key={p.id} className="hover:bg-gray-50">
                <td className="px-4 py-3 font-medium text-gray-900">{p.name}</td>
                <td className="px-4 py-3 text-gray-600">阶段 {p.currentStage}</td>
                <td className="px-4 py-3 text-gray-500">{new Date(p.updatedAt).toLocaleDateString()}</td>
                <td className="px-4 py-3 text-gray-500">
                  {p.stages[p.currentStage]?.preservationId || '-'}
                </td>
                <td className="px-4 py-3 text-right">
                  <div className="flex items-center justify-end gap-2">
                    <button onClick={() => setSelectedId(p.id)} className="p-1.5 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded">
                      <Eye size={14} />
                    </button>
                    <button onClick={() => handleRestore(p.id)} className="p-1.5 text-gray-400 hover:text-green-600 hover:bg-green-50 rounded" title="恢复">
                      <RotateCcw size={14} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
            {projects.length === 0 && (
              <tr>
                <td colSpan={5} className="px-4 py-8 text-center text-gray-400">暂无已完成项目</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      {selectedId && <ProjectDetailModal projectId={selectedId} onClose={() => setSelectedId(null)} />}
    </div>
  );
}
