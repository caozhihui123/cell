import { useEffect, useState } from 'react';
import { X, CheckCircle, PauseCircle, Archive } from 'lucide-react';
import { Stage, Status, Project } from '@/types';
import { useProjectStore } from '@/stores/projectStore';
import { StagePanel } from './StagePanel';

interface ProjectDetailModalProps {
  projectId: string;
  onClose: () => void;
}

export function ProjectDetailModal({ projectId, onClose }: ProjectDetailModalProps) {
  const { projects, fetchProjects, updateProjectStatus } = useProjectStore();
  const [project, setProject] = useState<Project | null>(null);

  useEffect(() => {
    const p = projects.find(p => p.id === projectId);
    if (p) setProject(p);
    else fetchProjects();
  }, [projectId, projects, fetchProjects]);

  if (!project) return null;

  const handleStatusChange = async (status: Status) => {
    await updateProjectStatus(project.id, status);
    if (status === Status.Archived || status === Status.Deferred) {
      onClose();
    }
  };

  const stages = Object.values(Stage).filter(v => typeof v === 'number') as number[];

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div
        className="bg-white rounded-xl shadow-xl w-full max-w-4xl max-h-[90vh] flex flex-col"
        onClick={e => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200 shrink-0">
          <div className="flex items-center gap-3">
            <h2 className="text-lg font-bold text-gray-900">{project.name}</h2>
            <span className={`text-xs px-2 py-0.5 rounded-full ${
              project.status === 'active' ? 'bg-green-100 text-green-700' :
              project.status === 'completed' ? 'bg-blue-100 text-blue-700' :
              project.status === 'deferred' ? 'bg-yellow-100 text-yellow-700' :
              'bg-gray-100 text-gray-600'
            }`}>
              {project.status === 'active' ? '进行中' :
               project.status === 'completed' ? '已完成' :
               project.status === 'deferred' ? '已延期' : '已归档'}
            </span>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
            <X size={20} />
          </button>
        </div>

        <div className="flex items-center gap-2 px-6 py-2 border-b border-gray-100 shrink-0 bg-gray-50">
          {project.status === Status.Active && (
            <>
              <button
                onClick={() => handleStatusChange(Status.Completed)}
                className="flex items-center gap-1 px-3 py-1.5 text-sm bg-blue-100 text-blue-700 rounded-lg hover:bg-blue-200"
              >
                <CheckCircle size={14} /> 标记完成
              </button>
              <button
                onClick={() => handleStatusChange(Status.Deferred)}
                className="flex items-center gap-1 px-3 py-1.5 text-sm bg-yellow-100 text-yellow-700 rounded-lg hover:bg-yellow-200"
              >
                <PauseCircle size={14} /> 延期
              </button>
              <button
                onClick={() => handleStatusChange(Status.Archived)}
                className="flex items-center gap-1 px-3 py-1.5 text-sm bg-gray-100 text-gray-600 rounded-lg hover:bg-gray-200"
              >
                <Archive size={14} /> 归档
              </button>
            </>
          )}
          {(project.status === Status.Completed || project.status === Status.Deferred || project.status === Status.Archived) && (
            <button
              onClick={() => handleStatusChange(Status.Active)}
              className="flex items-center gap-1 px-3 py-1.5 text-sm bg-green-100 text-green-700 rounded-lg hover:bg-green-200"
            >
              <CheckCircle size={14} /> 恢复为进行中
            </button>
          )}
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-4 scrollbar-thin">
          {stages.map(stage => (
            <StagePanel
              key={stage}
              stage={stage}
              projectId={project.id}
              data={project.stages[stage]}
              isCurrentStage={project.currentStage === stage}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
