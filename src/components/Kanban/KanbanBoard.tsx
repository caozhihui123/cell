import { useEffect, useState } from 'react';
import { useProjectStore } from '@/stores/projectStore';
import { Stage, Status, StageNames, StageColors } from '@/types';
import { KanbanColumn } from './KanbanColumn';
import { ProjectDetailModal } from '../ProjectDetail/ProjectDetailModal';

export function KanbanBoard() {
  const { projects, fetchProjects } = useProjectStore();
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null);

  useEffect(() => {
    fetchProjects(Status.Active);
  }, [fetchProjects]);

  const stages = Object.values(Stage).filter(v => typeof v === 'number') as number[];

  return (
    <div className="h-full flex flex-col">
      <div className="flex gap-4 overflow-x-auto pb-2 scrollbar-thin h-full">
        {stages.map(stage => (
          <KanbanColumn
            key={stage}
            stage={stage}
            stageName={StageNames[stage]}
            stageColor={StageColors[stage]}
            projects={projects.filter(p => p.currentStage === stage)}
            onProjectClick={setSelectedProjectId}
          />
        ))}
      </div>
      {selectedProjectId && (
        <ProjectDetailModal
          projectId={selectedProjectId}
          onClose={() => setSelectedProjectId(null)}
        />
      )}
    </div>
  );
}
