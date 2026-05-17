import { useState, useCallback } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';
import { Stage, StageData, StageNames, StageColors } from '@/types';
import { StageForm } from './StageForm';

interface StagePanelProps {
  stage: Stage;
  projectId: string;
  data?: StageData;
  isCurrentStage: boolean;
}

export function StagePanel({ stage, projectId, data, isCurrentStage }: StagePanelProps) {
  const [expanded, setExpanded] = useState(isCurrentStage);
  const color = StageColors[stage];

  return (
    <div className="border border-gray-200 rounded-lg overflow-hidden">
      <button
        onClick={() => setExpanded(!expanded)}
        className="w-full flex items-center justify-between px-4 py-3 text-left"
        style={{ backgroundColor: color.bg }}
      >
        <div className="flex items-center gap-2">
          <span className="font-semibold text-sm" style={{ color: color.text }}>
            [阶段{stage}] {StageNames[stage]}
          </span>
          {isCurrentStage && (
            <span className="text-xs px-1.5 py-0.5 rounded-full bg-white/80" style={{ color: color.text }}>
              当前
            </span>
          )}
        </div>
        {expanded ? <ChevronUp size={16} style={{ color: color.text }} /> : <ChevronDown size={16} style={{ color: color.text }} />}
      </button>
      {expanded && (
        <div className="p-4 bg-white">
          <StageForm stage={stage} projectId={projectId} data={data} />
        </div>
      )}
    </div>
  );
}
