import { useDrop, useDrag } from 'react-dnd';
import { useStorageStore } from '@/stores/storageStore';
import { useUIStore } from '@/stores/uiStore';
import { Search } from 'lucide-react';
import { useState, useEffect } from 'react';

function GridCell({ boxId, wellId, occupant, onDropToWell, onRemoveFromWell }: {
  boxId: string;
  wellId: string;
  occupant?: { projectId: string; projectName: string; stage: number };
  onDropToWell: (boxId: string, wellId: string, projectId: string) => void;
  onRemoveFromWell: (boxId: string, wellId: string) => void;
}) {
  const [{ isOver }, drop] = useDrop(() => ({
    accept: ['STAGING_CARD', 'WELL_OCCUPANT'],
    drop: (item: { projectId: string; type: string; sourceBoxId?: string; sourceWellId?: string }) => {
      if (item.type === 'staging') {
        onDropToWell(boxId, wellId, item.projectId);
      } else if (item.type === 'well' && item.sourceBoxId && item.sourceWellId) {
        // Move within box or between boxes
        onRemoveFromWell(item.sourceBoxId, item.sourceWellId);
        onDropToWell(boxId, wellId, item.projectId);
      }
    },
    collect: monitor => ({ isOver: !!monitor.isOver() })
  }), [boxId, wellId]);

  const [{ isDragging }, drag] = useDrag(() => ({
    type: 'WELL_OCCUPANT',
    item: occupant ? { projectId: occupant.projectId, type: 'well', sourceBoxId: boxId, sourceWellId: wellId } : undefined,
    canDrag: !!occupant,
    collect: monitor => ({ isDragging: !!monitor.isDragging() })
  }), [occupant, boxId, wellId]);

  const cellRef = (el: HTMLDivElement | null) => {
    if (occupant) drag(el);
    else drop(el);
  };

  return (
    <div
      ref={cellRef}
      className={`
        aspect-square border border-gray-200 flex items-center justify-center text-[10px] font-medium
        ${occupant ? 'bg-blue-100 cursor-grab text-blue-800' : 'bg-white hover:bg-gray-50'}
        ${isOver ? 'ring-2 ring-green-400 ring-inset' : ''}
        ${isDragging ? 'opacity-50' : ''}
      `}
      title={occupant ? `${occupant.projectName} - 阶段${occupant.stage}` : `${wellId} 空闲`}
    >
      {occupant ? (
        <span className="truncate px-0.5 w-full text-center">{occupant.projectName.slice(0, 3)}</span>
      ) : (
        <span className="text-gray-300">{wellId}</span>
      )}
    </div>
  );
}

export function GridView() {
  const { boxes, selectedBoxId, assignToWell, removeFromWell, setSelectedBox } = useStorageStore();
  const { highlightStorage, clearNavigate } = useUIStore();
  const [search, setSearch] = useState('');

  const selectedBox = boxes.find(b => b.id === selectedBoxId);

  useEffect(() => {
    if (highlightStorage) {
      const targetBox = boxes.find(b => b.id === highlightStorage.boxId);
      if (targetBox) {
        setSelectedBox(targetBox.id);
        setSearch(highlightStorage.wellId);
      }
      clearNavigate();
    }
  }, [highlightStorage, boxes, setSelectedBox, clearNavigate]);

  const rows = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I'];
  const cols = [1, 2, 3, 4, 5, 6, 7, 8, 9];

  const filteredWells = new Set<string>();
  if (search && selectedBox) {
    for (const [wellId, well] of Object.entries(selectedBox.wells)) {
      if (well.projectName.toLowerCase().includes(search.toLowerCase())) {
        filteredWells.add(wellId);
      }
    }
  }

  if (!selectedBox) {
    return (
      <div className="flex-1 bg-white border border-gray-200 rounded-lg flex items-center justify-center text-gray-400">
        请选择一个菌种盒
      </div>
    );
  }

  return (
    <div className="flex-1 bg-white border border-gray-200 rounded-lg flex flex-col overflow-hidden">
      <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100">
        <div className="flex items-center gap-2">
          <h3 className="font-semibold text-sm">{selectedBox.name}</h3>
          <span className={`text-xs px-1.5 py-0.5 rounded ${
            selectedBox.type === 'ecoli' ? 'bg-blue-100 text-blue-700' :
            selectedBox.type === 'aspergillus' ? 'bg-green-100 text-green-700' :
            'bg-gray-100 text-gray-600'
          }`}>
            {selectedBox.type === 'ecoli' ? '大肠杆菌' : selectedBox.type === 'aspergillus' ? '曲霉' : '其他'}
          </span>
        </div>
        <div className="relative">
          <Search size={14} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="搜索项目..."
            className="pl-8 pr-3 py-1.5 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 w-48"
          />
        </div>
      </div>

      <div className="flex-1 overflow-auto p-4 scrollbar-thin">
        <div className="grid grid-cols-[auto_repeat(9,1fr)] gap-0.5 max-w-2xl mx-auto">
          <div className="w-8" />
          {cols.map(c => (
            <div key={c} className="text-center text-xs text-gray-400 py-1 font-medium">{c}</div>
          ))}

          {rows.map(row => (
            <>
              <div key={`${row}-label`} className="text-xs text-gray-400 flex items-center justify-center font-medium">{row}</div>
              {cols.map(col => {
                const wellId = `${row}${col}`;
                const occupant = selectedBox.wells[wellId];
                const isHighlighted = filteredWells.has(wellId);
                return (
                  <div key={wellId} className={isHighlighted ? 'ring-2 ring-yellow-400 rounded-sm' : ''}>
                    <GridCell
                      boxId={selectedBox.id}
                      wellId={wellId}
                      occupant={occupant}
                      onDropToWell={assignToWell}
                      onRemoveFromWell={removeFromWell}
                    />
                  </div>
                );
              })}
            </>
          ))}
        </div>
      </div>
    </div>
  );
}
