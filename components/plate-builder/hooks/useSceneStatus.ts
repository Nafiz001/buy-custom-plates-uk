import { create } from 'zustand';

export type SceneStatus = 'loading' | 'ready' | 'failed' | 'lost';

interface SceneStatusStore {
  status: SceneStatus;
  set: (status: SceneStatus) => void;
}

export const useSceneStatus = create<SceneStatusStore>((set) => ({
  status: 'loading',
  set: (status) => set({ status }),
}));
