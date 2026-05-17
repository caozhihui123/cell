import { useDrop } from 'react-dnd';
import { Stage, Project } from '@/types';
import { useProjectStore } from '@/stores/projectStore';
import { ProjectCard } from './ProjectCard';

interface KanbanColumnProps {
  stage: number;
  stageName: string;
  stageColor: { bg: string; text: string };
  projects: Project[];
  onProjectClick: (id: string) => void;
}

export function KanbanColumn({ stage, stageName, stageColor, projects, onProjectClick }: KanbanColumnProps) {
  const moveProjectStage = useProjectStore(s => s.moveProjectStage);

  const [{ isOver }, drop] = useDrop(() => ({
    accept: 'PROJECT_CARD',
    drop: (item: { id: string; currentStage: number }) => {
      if (item.currentStage !== stage) {
        moveProjectStage(item.id, stage as Stage);
      }
    },
    collect: monitor => ({
      isOver: !!monitor.isOver()
    })
  }), [stage, moveProjectStage]);

  return (
    <div
      ref={drop}
      className="flex flex-col w-72 shrink-0 h-full"
    >
      <div
        className="flex items-center justify-between px-3 py-2 rounded-t-lg border-t border-x"
        style={{ backgroundColor: stageColor.bg, borderColor: stageColor.text + '30' }}
      >
        <span className="font-semibold text-sm" style={{ color: stageColor.text }}>
          {stageName}
        </span>
        <span
          className="text-xs font-medium px-2 py-0.5 rounded-full"
          style={{ backgroundColor: stageColor.text + '20', color: stageColor.text }}
        >
          {projects.length}
        </span>
      </div>
      <div
        className={`flex-1 bg-gray-50 border-x border-b rounded-b-lg p-2 space-y-2 overflow-y-auto scrollbar-thin transition-colors ${
          isOver ? 'bg-blue-50/50 ring-2 ring-blue-300 ring-inset' : ''
        }`}
      >
        {projects.map(project => (
          <ProjectCard
            key={project.id}
            project={project}
            stageColor={stageColor}
            onClick={() => onProjectClick(project.id)}
          />
        ))}
      </div>
    </div>
  );
}
