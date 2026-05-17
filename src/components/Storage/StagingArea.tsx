import { useDrag, useDrop } from 'react-dnd';
import { Package, Trash2 } from 'lucide-react';
import { useStorageStore } from '@/stores/storageStore';
import { StagingItem } from '@/types';

function StagingCard({ item }: { item: StagingItem }) {
  const removeFromStaging = useStorageStore(s => s.removeFromStaging);
  const [{ isDragging }, drag] = useDrag(() => ({
    type: 'STAGING_CARD',
    item: { projectId: item.projectId, projectName: item.projectName, currentStage: item.currentStage, type: 'staging' },
    collect: monitor => ({ isDragging: !!monitor.isDragging() })
  }));

  return (
    <div
      ref={drag}
      className={`relative bg-white border rounded-lg p-3 shadow-sm cursor-grab w-40 ${isDragging ? 'opacity-50' : ''}`}
    >
      <div className="font-medium text-sm truncate">{item.projectName}</div>
      <div className="text-xs text-gray-500 mt-1">阶段 {item.currentStage}</div>
      <button
        onClick={() => removeFromStaging(item.projectId)}
        className="absolute top-1 right-1 p-1 text-gray-300 hover:text-red-500 opacity-0 hover:opacity-100 transition-opacity"
      >
        <Trash2 size={12} />
      </button>
    </div>
  );
}

export function StagingArea() {
  const { stagingItems, removeFromWell } = useStorageStore();

  const [{ isOver }, drop] = useDrop(() => ({
    accept: 'WELL_OCCUPANT',
    drop: (item: { sourceBoxId?: string; sourceWellId?: string }) => {
      if (item.sourceBoxId && item.sourceWellId) {
        removeFromWell(item.sourceBoxId, item.sourceWellId);
      }
    },
    collect: monitor => ({ isOver: !!monitor.isOver() })
  }), [removeFromWell]);

  return (
    <div ref={drop} className={`bg-white border rounded-lg p-4 transition-colors ${isOver ? 'border-green-400 bg-green-50 ring-2 ring-green-200' : 'border-gray-200'}`}>
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <Package size={18} className="text-blue-500" />
          <h3 className="font-semibold text-sm">暂存栏 (Staging)</h3>
          <span className="text-xs text-gray-400">{stagingItems.length} 个项目</span>
        </div>
      </div>
      <div className="flex gap-3 overflow-x-auto pb-2 scrollbar-thin">
        {stagingItems.length === 0 && (
          <div className="text-sm text-gray-400 py-4">暂无暂存项目，可将孔位中的项目拖回此处</div>
        )}
        {stagingItems.map(item => (
          <StagingCard key={item.projectId} item={item} />
        ))}
      </div>
    </div>
  );
}
