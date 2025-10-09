import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";

const noopStorage = {
  getItem: () => null,
  setItem: () => undefined,
  removeItem: () => undefined,
};

const storageCreator = () =>
  typeof window !== "undefined" ? window.localStorage : noopStorage;

const useAuthStore = create(
  persist(
    (set) => ({
      user: null,
      setUser: (user) => set({ user }),
      clearUser: () => set({ user: null }),
    }),
    {
      name: "gobi-auth-store",
      storage: createJSONStorage(storageCreator),
      partialize: (state) => ({ user: state.user }),
    }
  )
);

export default useAuthStore;
