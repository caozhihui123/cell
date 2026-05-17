import { useState } from 'react';
import { Plus, Trash2, Database } from 'lucide-react';
import { useStorageStore } from '@/stores/storageStore';
import { CreateBoxModal } from './CreateBoxModal';

export function BoxList() {
  const { boxes, selectedBoxId, setSelectedBox, deleteBox } = useStorageStore();
  const [createOpen, setCreateOpen] = useState(false);

  const typeBadge = (type: string) => {
    switch (type) {
      case 'ecoli': return <span className="text-xs px-1.5 py-0.5 rounded bg-blue-100 text-blue-700">大肠杆菌</span>;
      case 'aspergillus': return <span className="text-xs px-1.5 py-0.5 rounded bg-green-100 text-green-700">曲霉</span>;
      default: return <span className="text-xs px-1.5 py-0.5 rounded bg-gray-100 text-gray-600">其他</span>;
    }
  };

  return (
    <div className="w-64 bg-white border border-gray-200 rounded-lg flex flex-col">
      <div className="flex items-center justify-between p-3 border-b border-gray-100">
        <h3 className="font-semibold text-sm flex items-center gap-2">
          <Database size={16} /> 菌种盒
        </h3>
        <button
          onClick={() => setCreateOpen(true)}
          className="p-1.5 text-blue-600 hover:bg-blue-50 rounded-lg"
        >
          <Plus size={16} />
        </button>
      </div>
      <div className="flex-1 overflow-y-auto p-2 space-y-1 scrollbar-thin">
        {boxes.map(box => {
          const wellCount = Object.keys(box.wells).length;
          const isSelected = selectedBoxId === box.id;
          return (
            <div
              key={box.id}
              onClick={() => setSelectedBox(box.id)}
              className={`relative group p-3 rounded-lg border cursor-pointer transition-colors ${
                isSelected
                  ? 'border-blue-300 bg-blue-50'
                  : 'border-gray-100 hover:border-gray-200 hover:bg-gray-50'
              }`}
            >
              <div className="flex items-center justify-between mb-1">
                <span className="font-medium text-sm truncate">{box.name}</span>
                <button
                  onClick={e => { e.stopPropagation(); deleteBox(box.id); }}
                  className="p-1 text-gray-300 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  <Trash2 size={14} />
                </button>
              </div>
              <div className="flex items-center justify-between">
                {typeBadge(box.type)}
                <span className="text-xs text-gray-400">{wellCount} / 81</span>
              </div>
            </div>
          );
        })}
      </div>
      {createOpen && <CreateBoxModal onClose={() => setCreateOpen(false)} />}
    </div>
  );
}
