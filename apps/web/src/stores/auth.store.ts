import { create } from "zustand";
import { UserSession } from "@portfolio/types";

interface AuthState {
  user: UserSession | null;
  token: string | null;
  setAuth: (user: UserSession, token: string) => void;
  logout: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  token: typeof window !== "undefined" ? localStorage.getItem("access_token") : null,
  setAuth: (user, token) => {
    localStorage.setItem("access_token", token);
    set({ user, token });
  },
  logout: () => {
    localStorage.removeItem("access_token");
    set({ user: null, token: null });
  }
}));
