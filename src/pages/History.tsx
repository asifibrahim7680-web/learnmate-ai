import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { BookOpen, CalendarCheck, FileText, MessageSquareText, Search } from "lucide-react";
import { PageHeader } from "../components/ui";
import { history } from "../lib/data";

const filters = ["All", "Tutor", "Notes", "Quiz", "Planner"] as const;
const icons = { Tutor: MessageSquareText, Notes: FileText, Quiz: BookOpen, Planner: CalendarCheck };
const links = { Tutor: "/tutor", Notes: "/notes", Quiz: "/quiz", Planner: "/planner" };

export default function HistoryPage() {
  const [filter, setFilter] = useState<(typeof filters)[number]>("All");
  const [q, setQ] = useState("");

  const items = useMemo(
    () =>
      history.filter(
        (h) => (filter === "All" || h.type === filter) && (h.title + h.subject).toLowerCase().includes(q.toLowerCase()),
      ),
    [filter, q],
  );

  return (
    <div className="mx-auto max-w-4xl animate-fadeUp px-4 py-6 md:px-8 md:py-8">
      <PageHeader title="Learning History" subtitle="Everything you have asked, generated and completed." />

      <div className="mb-4 flex flex-wrap items-center gap-3">
        <div className="relative min-w-[220px] flex-1">
          <Search size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
          <input className="input pl-9" placeholder="Search history" aria-label="Search history" value={q} onChange={(e) => setQ(e.target.value)} />
        </div>
        <div className="flex flex-wrap gap-1.5">
          {filters.map((f) => (
            <button
              key={f}
              type="button"
              onClick={() => setFilter(f)}
              className={`rounded-full border px-3 py-1.5 text-xs font-medium transition-colors ${
                filter === f ? "border-primary bg-primary text-white" : "border-line bg-surface text-muted hover:text-ink"
              }`}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      <div className="card divide-y divide-line">
        {items.length === 0 && <p className="py-12 text-center text-sm text-muted">No matching activity.</p>}
        {items.map((h) => {
          const Icon = icons[h.type as keyof typeof icons];
          return (
            <Link
              key={h.id}
              to={links[h.type as keyof typeof links]}
              className="flex items-center gap-4 px-5 py-4 transition-colors first:rounded-t-card last:rounded-b-card hover:bg-soft/60"
            >
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <Icon size={18} />
              </span>
              <div className="min-w-0 flex-1">
                <div className="truncate text-sm font-medium">{h.title}</div>
                <div className="mt-0.5 text-xs text-muted">{h.subject}</div>
              </div>
              <div className="hidden text-right sm:block">
                <div className="text-xs font-medium text-muted">{h.type}</div>
                <div className="text-xs text-muted">{h.when}</div>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
