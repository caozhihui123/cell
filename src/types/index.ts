export enum Stage {
  PrimerOrdering = 1,
  EColiTransformation = 2,
  AspergillusTransformation = 3,
  FermentationDetection = 4,
  Preservation = 5,
  SingleColonyDetection = 6,
  SingleColonyPreservation = 7
}

export enum Status {
  Active = 'active',
  Completed = 'completed',
  Archived = 'archived',
  Deferred = 'deferred'
}

export const StageNames: Record<number, string> = {
  [Stage.PrimerOrdering]: '引物订购',
  [Stage.EColiTransformation]: '大肠杆菌转化',
  [Stage.AspergillusTransformation]: '曲霉转化',
  [Stage.FermentationDetection]: '发酵检测',
  [Stage.Preservation]: '保种',
  [Stage.SingleColonyDetection]: '单菌落检测',
  [Stage.SingleColonyPreservation]: '单菌落保种'
};

export const StageColors: Record<number, { bg: string; text: string }> = {
  [Stage.PrimerOrdering]: { bg: '#E3F2FD', text: '#0D47A1' },
  [Stage.EColiTransformation]: { bg: '#F3E5F5', text: '#4A148C' },
  [Stage.AspergillusTransformation]: { bg: '#FFFDE7', text: '#BF360C' },
  [Stage.FermentationDetection]: { bg: '#E8F5E9', text: '#1B5E20' },
  [Stage.Preservation]: { bg: '#FFEBEE', text: '#B71C1C' },
  [Stage.SingleColonyDetection]: { bg: '#E0F7FA', text: '#006064' },
  [Stage.SingleColonyPreservation]: { bg: '#EDE7F6', text: '#311B92' }
};

export interface StageData {
  method?: string;
  description?: string;
  preservationId?: string;
  date?: string;
  images?: string[];
}

export interface Project {
  id: string;
  name: string;
  originalFilePath?: string;
  currentStage: Stage;
  status: Status;
  createdAt: string;
  updatedAt: string;
  stages: Partial<Record<Stage, StageData>>;
}

export interface StorageBox {
  id: string;
  name: string;
  type: 'ecoli' | 'aspergillus' | 'other';
  createdAt: string;
  wells: Record<string, WellData>;
}

export interface WellData {
  projectId: string;
  projectName: string;
  stage: number;
}

export interface StagingItem {
  projectId: string;
  projectName: string;
  currentStage: number;
}

export interface Preferences {
  startupPage: string;
  autoSave: boolean;
  theme: 'light' | 'dark' | 'system';
  fontSize: number;
  kanbanColumnWidth: number;
  gridSize: '8x12' | '9x9' | '10x10';
  dataDirectory: string;
  backupEnabled: boolean;
  backupInterval: 'daily' | 'weekly' | 'none';
  backupDirectory: string;
}

export interface SearchResult {
  projects: Project[];
  storageLocations: Array<{
    projectId: string;
    projectName: string;
    boxName: string;
    wellId: string;
  }>;
}

export interface CreateProjectInput {
  name: string;
  originalFilePath?: string;
}

export interface UpdateStageInput {
  projectId: string;
  stage: Stage;
  data: StageData;
}

export interface CreateBoxInput {
  name: string;
  type: 'ecoli' | 'aspergillus' | 'other';
}

export interface AssignWellInput {
  boxId: string;
  wellId: string;
  projectId: string;
}
