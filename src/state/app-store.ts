import AsyncStorage from "@react-native-async-storage/async-storage";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

export type AppMode = "customer" | "business";

type AppStore = {
  hydrated: boolean;
  mode: AppMode | null;
  setHydrated: (hydrated: boolean) => void;
  setMode: (mode: AppMode) => void;
  clearMode: () => void;
};

export const useAppStore = create<AppStore>()(
  persist(
    (set) => ({
      hydrated: false,
      mode: null,
      setHydrated: (hydrated) => set({ hydrated }),
      setMode: (mode) => set({ mode }),
      clearMode: () => set({ mode: null }),
    }),
    {
      name: "bookflow.app.mode",
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({ mode: state.mode }),
      onRehydrateStorage: () => (state) => {
        state?.setHydrated(true);
      },
    },
  ),
);
