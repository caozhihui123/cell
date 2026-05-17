import { useEffect } from 'react';
import { useStorageStore } from '@/stores/storageStore';
import { StagingArea } from './StagingArea';
import { BoxList } from './BoxList';
import { GridView } from './GridView';

export function StoragePage() {
  const { fetchBoxes, fetchStaging } = useStorageStore();

  useEffect(() => {
    fetchBoxes();
    fetchStaging();
  }, [fetchBoxes, fetchStaging]);

  return (
    <div className="h-full flex flex-col space-y-4">
      <StagingArea />
      <div className="flex gap-4 flex-1 min-h-0">
        <BoxList />
        <GridView />
      </div>
    </div>
  );
}
