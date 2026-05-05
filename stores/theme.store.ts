import { create } from "zustand";
import { persist } from "zustand/middleware";

type Theme = "light" | "dark";

interface ThemeState {
  theme: Theme;
  setTheme: (theme: Theme) => void;
  toggleTheme: () => void;
  forceDark: () => void;
  restoreTheme: () => void;
  _savedTheme: Theme | null;
}

export const useThemeStore = create<ThemeState>()(
  persist(
    (set, get) => ({
      theme: "light",
      _savedTheme: null,

      setTheme: (theme) => {
        set({ theme });
        applyThemeToDocument(theme);
      },

      toggleTheme: () => {
        const next = get().theme === "light" ? "dark" : "light";
        set({ theme: next });
        applyThemeToDocument(next);
      },

      forceDark: () => {
        const current = get().theme;
        set({ _savedTheme: current, theme: "dark" });
        applyThemeToDocument("dark");
      },

      restoreTheme: () => {
        const saved = get()._savedTheme ?? "light";
        set({ theme: saved, _savedTheme: null });
        applyThemeToDocument(saved);
      },
    }),
    {
      name: "self-affirmation-theme",
      partialize: (state) => ({ theme: state.theme }),
    }
  )
);

function applyThemeToDocument(theme: Theme) {
  if (typeof document === "undefined") return;
  if (theme === "dark") {
    document.documentElement.classList.add("dark");
  } else {
    document.documentElement.classList.remove("dark");
  }
}
