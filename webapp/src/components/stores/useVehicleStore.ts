'use client';

import { create } from 'zustand';
import type { Object3D } from 'three';

type VehicleState = {
  chassis: Object3D | null;
  setChassis: (object: Object3D | null) => void;
};

export const useVehicleStore = create<VehicleState>((set) => ({
  chassis: null,
  setChassis: (object) => set({ chassis: object }),
}));
