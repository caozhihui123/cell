import { create } from 'zustand';
import { Project, Stage, Status, CreateProjectInput, UpdateStageInput } from '@/types';

interface ProjectState {
  projects: Project[];
  loading: boolean;
  fetchProjects: (status?: Status) => Promise<void>;
  createProject: (input: CreateProjectInput) => Promise<Project | null>;
  moveProjectStage: (projectId: string, newStage: Stage) => Promise<void>;
  updateProjectStatus: (projectId: string, status: Status) => Promise<void>;
  updateStageData: (input: UpdateStageInput) => Promise<void>;
  deleteProject: (projectId: string) => Promise<void>;
}

export const useProjectStore = create<ProjectState>((set, get) => ({
  projects: [],
  loading: false,

  fetchProjects: async (status?: Status) => {
    set({ loading: true });
    try {
      const data = await window.electronAPI.getProjects(status);
      set({ projects: data, loading: false });
    } catch (e) {
      set({ loading: false });
    }
  },

  createProject: async (input) => {
    const project = await window.electronAPI.createProject(input);
    await get().fetchProjects();
    return project;
  },

  moveProjectStage: async (projectId, newStage) => {
    await window.electronAPI.updateProjectStage(projectId, newStage);
    await get().fetchProjects();
  },

  updateProjectStatus: async (projectId, status) => {
    await window.electronAPI.updateProjectStatus(projectId, status);
    await get().fetchProjects();
  },

  updateStageData: async (input) => {
    await window.electronAPI.updateStageData(input.projectId, input.stage, input.data);
    await get().fetchProjects();
  },

  deleteProject: async (projectId) => {
    await window.electronAPI.deleteProject(projectId);
    await get().fetchProjects();
  }
}));
