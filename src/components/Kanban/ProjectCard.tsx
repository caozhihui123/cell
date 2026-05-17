import { useDrag } from 'react-dnd';
import { Project } from '@/types';
import { format } from 'date-fns';
import { zhCN } from 'date-fns/locale';

interface ProjectCardProps {
  project: Project;
  stageColor: { bg: string; text: string };
  onClick: () => void;
}

export function ProjectCard({ project, stageColor, onClick }: ProjectCardProps) {
  const [{ isDragging }, drag] = useDrag(() => ({
    type: 'PROJECT_CARD',
    item: { id: project.id, currentStage: project.currentStage },
    collect: monitor => ({
      isDragging: !!monitor.isDragging()
    })
  }));

  return (
    <div
      ref={drag}
      onClick={onClick}
      className={`bg-white rounded-lg border p-3 cursor-pointer shadow-sm hover:shadow-md transition-shadow ${
        isDragging ? 'opacity-50' : ''
      }`}
      style={{ borderColor: stageColor.text + '25' }}
    >
      <div className="font-medium text-sm text-gray-900 mb-1 truncate">
        {project.name}
      </div>
      <div className="text-xs text-gray-500">
        {format(new Date(project.createdAt), 'MM-dd', { locale: zhCN })}
      </div>
      {project.stages[project.currentStage]?.preservationId && (
        <div className="mt-1.5 inline-block text-xs px-1.5 py-0.5 rounded bg-gray-100 text-gray-600">
          {project.stages[project.currentStage]?.preservationId}
        </div>
      )}
    </div>
  );
}
