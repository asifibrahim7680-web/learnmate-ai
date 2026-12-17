import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";

export type Theme = "light" | "dark" | "system";

export interface Profile {
  name: string;
  email: string;
  course: string;
  year: string;
}

interface AppState {
  theme: Theme;
  setTheme: (t: Theme) => void;
  profile: Profile;
  setProfile: (p: Profile) => void;
}

const defaultProfile: Profile = {
  name: "Aasif",
  email: "aasif@college.edu",
  course: "B.Tech Computer Science",
  year: "3rd Year",
};

const Ctx = createContext<AppState | null>(null);

function read<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function applyTheme(theme: Theme) {
  const dark = theme === "dark" || (theme === "system" && window.matchMedia("(prefers-color-scheme: dark)").matches);
  document.documentElement.classList.toggle("dark", dark);
}

export function AppProvider({ children }: { children: ReactNode }) {
  const [theme, setThemeState] = useState<Theme>(() => (localStorage.getItem("lm-theme") as Theme) || "light");
  const [profile, setProfileState] = useState<Profile>(() => read("lm-profile", defaultProfile));

  useEffect(() => {
    applyTheme(theme);
    if (theme !== "system") return;
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const handler = () => applyTheme("system");
    mq.addEventListener("change", handler);
    return () => mq.removeEventListener("change", handler);
  }, [theme]);

  const setTheme = useCallback((t: Theme) => {
    localStorage.setItem("lm-theme", t);
    setThemeState(t);
  }, []);

  const setProfile = useCallback((p: Profile) => {
    localStorage.setItem("lm-profile", JSON.stringify(p));
    setProfileState(p);
  }, []);

  const value = useMemo(() => ({ theme, setTheme, profile, setProfile }), [theme, setTheme, profile, setProfile]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useApp() {
  const v = useContext(Ctx);
  if (!v) throw new Error("useApp must be used inside AppProvider");
  return v;
}

export function greeting() {
  const h = new Date().getHours();
  if (h < 12) return "Good morning";
  if (h < 17) return "Good afternoon";
  return "Good evening";
}
