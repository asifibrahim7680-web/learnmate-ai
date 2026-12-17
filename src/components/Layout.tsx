import { useEffect, useRef, useState } from "react";
import { NavLink, Outlet, useLocation } from "react-router-dom";
import {
  BarChart3,
  Bell,
  BookOpen,
  CalendarDays,
  FileText,
  GraduationCap,
  HelpCircle,
  History,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquareText,
  Search,
  Settings,
  Sparkles,
  X,
} from "lucide-react";
import { useApp } from "../lib/app-context";
import { notifications } from "../lib/data";

const nav = [
  { to: "/", label: "Dashboard", icon: LayoutDashboard },
  { to: "/tutor", label: "AI Tutor", icon: MessageSquareText },
  { to: "/notes", label: "My Notes", icon: FileText },
  { to: "/quiz", label: "Quiz Generator", icon: BookOpen },
  { to: "/planner", label: "Study Planner", icon: CalendarDays },
  { to: "/history", label: "Learning History", icon: History },
  { to: "/analytics", label: "Progress Analytics", icon: BarChart3 },
  { to: "/settings", label: "Settings", icon: Settings },
];

function Avatar({ name, size = 32 }: { name: string; size?: number }) {
  return (
    <div
      className="flex shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-primary to-secondary font-semibold text-white"
      style={{ width: size, height: size, fontSize: size * 0.4 }}
    >
      {name.trim().charAt(0).toUpperCase() || "A"}
    </div>
  );
}

function Sidebar({ onNavigate }: { onNavigate?: () => void }) {
  const { profile } = useApp();
  return (
    <div className="flex h-full flex-col bg-surface">
      <div className="flex h-16 items-center gap-2.5 px-5">
        <div className="flex h-9 w-9 items-center justify-center rounded-[10px] bg-gradient-to-br from-primary to-secondary text-white shadow-card">
          <GraduationCap size={20} />
        </div>
        <div className="leading-tight">
          <div className="text-[15px] font-semibold tracking-tight">LearnMate AI</div>
          <div className="text-[11px] text-muted">Your AI study partner</div>
        </div>
      </div>

      <nav className="scroll-thin flex-1 space-y-0.5 overflow-y-auto px-3 py-3" aria-label="Main">
        {nav.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            end={to === "/"}
            onClick={onNavigate}
            className={({ isActive }) =>
              `group flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                isActive ? "bg-primary/10 text-primary" : "text-muted hover:bg-soft hover:text-ink"
              }`
            }
          >
            <Icon size={18} strokeWidth={2} />
            {label}
          </NavLink>
        ))}
      </nav>

      <div className="border-t border-line p-3">
        <div className="mb-2 rounded-xl border border-primary/20 bg-primary/5 p-3">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-primary">
            <Sparkles size={13} /> Student Pro
          </div>
          <p className="mt-1 text-xs text-muted">Unlimited AI tutoring, notes and quizzes.</p>
        </div>
        <div className="flex items-center gap-2.5 rounded-lg p-2">
          <Avatar name={profile.name} size={36} />
          <div className="min-w-0 flex-1">
            <div className="truncate text-sm font-medium">{profile.name}</div>
            <div className="truncate text-xs text-muted">{profile.course}</div>
          </div>
          <button
            type="button"
            title="Log out"
            aria-label="Log out"
            onClick={() => alert("Logged out (demo). Connect your auth provider here.")}
            className="rounded-md p-1.5 text-muted transition-colors hover:bg-soft hover:text-ink"
          >
            <LogOut size={17} />
          </button>
        </div>
      </div>
    </div>
  );
}

function Topbar({ onMenu }: { onMenu: () => void }) {
  const { profile } = useApp();
  const [open, setOpen] = useState(false);
  const searchRef = useRef<HTMLInputElement>(null);
  const popRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        searchRef.current?.focus();
      }
    };
    const onClick = (e: MouseEvent) => {
      if (popRef.current && !popRef.current.contains(e.target as Node)) setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("mousedown", onClick);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("mousedown", onClick);
    };
  }, []);

  return (
    <header className="sticky top-0 z-20 flex h-16 shrink-0 items-center gap-3 border-b border-line bg-surface/80 px-4 backdrop-blur md:px-6">
      <button
        type="button"
        onClick={onMenu}
        aria-label="Open menu"
        className="rounded-lg p-2 text-muted hover:bg-soft lg:hidden"
      >
        <Menu size={20} />
      </button>

      <div className="relative max-w-md flex-1">
        <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
        <input
          ref={searchRef}
          className="input !bg-soft pl-9 pr-14"
          placeholder="Search topics, notes, quizzes..."
          aria-label="Search"
        />
        <kbd className="pointer-events-none absolute right-2.5 top-1/2 hidden -translate-y-1/2 rounded border border-line bg-surface px-1.5 py-0.5 text-[10px] font-medium text-muted sm:block">
          Ctrl K
        </kbd>
      </div>

      <div className="ml-auto flex items-center gap-1">
        <div className="relative" ref={popRef}>
          <button
            type="button"
            onClick={() => setOpen((o) => !o)}
            aria-label="Notifications"
            className="relative rounded-lg p-2 text-muted transition-colors hover:bg-soft hover:text-ink"
          >
            <Bell size={19} />
            <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-primary ring-2 ring-surface" />
          </button>
          {open && (
            <div className="card absolute right-0 top-11 z-30 w-80 animate-fadeUp p-2 shadow-pop">
              <div className="px-3 py-2 text-sm font-semibold">Notifications</div>
              {notifications.map((n) => (
                <div key={n.id} className="rounded-lg px-3 py-2.5 text-sm hover:bg-soft">
                  <p className="text-ink">{n.text}</p>
                  <p className="mt-0.5 text-xs text-muted">{n.time}</p>
                </div>
              ))}
            </div>
          )}
        </div>
        <button
          type="button"
          aria-label="Help"
          title="Help & support"
          className="rounded-lg p-2 text-muted transition-colors hover:bg-soft hover:text-ink"
        >
          <HelpCircle size={19} />
        </button>
        <div className="ml-1.5">
          <Avatar name={profile.name} />
        </div>
      </div>
    </header>
  );
}

export default function Layout() {
  const [drawer, setDrawer] = useState(false);
  const { pathname } = useLocation();

  useEffect(() => setDrawer(false), [pathname]);

  return (
    <div className="flex h-full">
      {/* Desktop sidebar */}
      <aside className="hidden w-[260px] shrink-0 border-r border-line lg:block">
        <Sidebar />
      </aside>

      {/* Mobile drawer */}
      {drawer && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div className="absolute inset-0 bg-ink/40" onClick={() => setDrawer(false)} />
          <aside className="absolute inset-y-0 left-0 w-[270px] animate-fadeUp border-r border-line shadow-pop">
            <button
              type="button"
              aria-label="Close menu"
              onClick={() => setDrawer(false)}
              className="absolute right-3 top-4 rounded-md p-1.5 text-muted hover:bg-soft"
            >
              <X size={18} />
            </button>
            <Sidebar onNavigate={() => setDrawer(false)} />
          </aside>
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar onMenu={() => setDrawer(true)} />
        <main className="scroll-thin min-h-0 flex-1 overflow-y-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
