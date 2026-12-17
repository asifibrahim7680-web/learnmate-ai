import { useState } from "react";
import { Check, Laptop, Moon, Sun } from "lucide-react";
import { PageHeader, Toggle } from "../components/ui";
import { useApp, type Theme } from "../lib/app-context";

function Section({ title, subtitle, children }: { title: string; subtitle: string; children: React.ReactNode }) {
  return (
    <section className="card p-6">
      <h2 className="text-[15px] font-semibold">{title}</h2>
      <p className="mb-5 mt-0.5 text-xs text-muted">{subtitle}</p>
      {children}
    </section>
  );
}

const themes: { value: Theme; label: string; icon: typeof Sun }[] = [
  { value: "light", label: "Light", icon: Sun },
  { value: "dark", label: "Dark", icon: Moon },
  { value: "system", label: "System", icon: Laptop },
];

export default function SettingsPage() {
  const { theme, setTheme, profile, setProfile } = useApp();
  const [draft, setDraft] = useState(profile);
  const [saved, setSaved] = useState(false);
  const [notif, setNotif] = useState({ email: true, reminders: true, quiz: false, weekly: true });
  const [pw, setPw] = useState({ current: "", next: "", confirm: "" });
  const [pwMsg, setPwMsg] = useState<{ ok: boolean; text: string } | null>(null);

  const saveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    setProfile(draft);
    setSaved(true);
    setTimeout(() => setSaved(false), 1800);
  };

  const changePw = (e: React.FormEvent) => {
    e.preventDefault();
    if (pw.next.length < 8) return setPwMsg({ ok: false, text: "New password must be at least 8 characters." });
    if (pw.next !== pw.confirm) return setPwMsg({ ok: false, text: "Passwords do not match." });
    setPwMsg({ ok: true, text: "Password updated (demo)." });
    setPw({ current: "", next: "", confirm: "" });
  };

  const notifRows: { key: keyof typeof notif; title: string; desc: string }[] = [
    { key: "email", title: "Email notifications", desc: "Receive progress updates by email." },
    { key: "reminders", title: "Study reminders", desc: "Get nudged before planned study sessions." },
    { key: "quiz", title: "Quiz alerts", desc: "Be notified when new quizzes are recommended." },
    { key: "weekly", title: "Weekly summary", desc: "A report of your learning every Monday." },
  ];

  return (
    <div className="mx-auto max-w-3xl animate-fadeUp space-y-6 px-4 py-6 md:px-8 md:py-8">
      <PageHeader title="Settings" subtitle="Manage your profile, appearance and account." />

      <Section title="Profile" subtitle="Your name appears in greetings across the app.">
        <form onSubmit={saveProfile} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label" htmlFor="s-name">
                Full name
              </label>
              <input id="s-name" className="input" value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} />
            </div>
            <div>
              <label className="label" htmlFor="s-email">
                Email address
              </label>
              <input id="s-email" type="email" className="input" value={draft.email} onChange={(e) => setDraft({ ...draft, email: e.target.value })} />
            </div>
            <div>
              <label className="label" htmlFor="s-course">
                Course
              </label>
              <input id="s-course" className="input" value={draft.course} onChange={(e) => setDraft({ ...draft, course: e.target.value })} />
            </div>
            <div>
              <label className="label" htmlFor="s-year">
                Year
              </label>
              <select id="s-year" className="input" value={draft.year} onChange={(e) => setDraft({ ...draft, year: e.target.value })}>
                {["1st Year", "2nd Year", "3rd Year", "4th Year", "Postgraduate"].map((y) => (
                  <option key={y}>{y}</option>
                ))}
              </select>
            </div>
          </div>
          <button type="submit" className="btn-primary" disabled={!draft.name.trim()}>
            {saved ? <Check size={16} /> : null}
            {saved ? "Saved" : "Save changes"}
          </button>
        </form>
      </Section>

      <Section title="Account information" subtitle="Your plan and account details.">
        <dl className="grid gap-4 text-sm sm:grid-cols-3">
          <div>
            <dt className="text-xs text-muted">Plan</dt>
            <dd className="mt-1 font-medium">Student Pro</dd>
          </div>
          <div>
            <dt className="text-xs text-muted">Status</dt>
            <dd className="mt-1 flex items-center gap-1.5 font-medium">
              <span className="h-2 w-2 rounded-full bg-success" /> Active
            </dd>
          </div>
          <div>
            <dt className="text-xs text-muted">Member since</dt>
            <dd className="mt-1 font-medium">August 2026</dd>
          </div>
        </dl>
      </Section>

      <Section title="Theme" subtitle="Choose how LearnMate AI looks.">
        <div className="grid grid-cols-3 gap-3" role="radiogroup" aria-label="Theme">
          {themes.map(({ value, label, icon: Icon }) => (
            <button
              key={value}
              type="button"
              role="radio"
              aria-checked={theme === value}
              onClick={() => setTheme(value)}
              className={`flex flex-col items-center gap-2 rounded-xl border p-4 text-sm font-medium transition-all ${
                theme === value ? "border-primary bg-primary/5 text-primary ring-1 ring-primary" : "border-line text-muted hover:border-primary/40 hover:text-ink"
              }`}
            >
              <Icon size={20} />
              {label}
            </button>
          ))}
        </div>
      </Section>

      <Section title="Notification preferences" subtitle="Decide what you want to hear about.">
        <ul className="divide-y divide-line">
          {notifRows.map((r) => (
            <li key={r.key} className="flex items-center justify-between gap-4 py-3.5 first:pt-0 last:pb-0">
              <div>
                <div className="text-sm font-medium">{r.title}</div>
                <div className="text-xs text-muted">{r.desc}</div>
              </div>
              <Toggle checked={notif[r.key]} onChange={(v) => setNotif({ ...notif, [r.key]: v })} label={r.title} />
            </li>
          ))}
        </ul>
      </Section>

      <Section title="Password" subtitle="Use at least 8 characters.">
        <form onSubmit={changePw} className="space-y-4">
          <div>
            <label className="label" htmlFor="pw-cur">
              Current password
            </label>
            <input id="pw-cur" type="password" autoComplete="current-password" className="input" value={pw.current} onChange={(e) => setPw({ ...pw, current: e.target.value })} />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label" htmlFor="pw-new">
                New password
              </label>
              <input id="pw-new" type="password" autoComplete="new-password" className="input" value={pw.next} onChange={(e) => setPw({ ...pw, next: e.target.value })} />
            </div>
            <div>
              <label className="label" htmlFor="pw-conf">
                Confirm new password
              </label>
              <input id="pw-conf" type="password" autoComplete="new-password" className="input" value={pw.confirm} onChange={(e) => setPw({ ...pw, confirm: e.target.value })} />
            </div>
          </div>
          {pwMsg && <p className={`text-sm ${pwMsg.ok ? "text-success" : "text-red-500"}`}>{pwMsg.text}</p>}
          <button type="submit" className="btn-primary" disabled={!pw.current || !pw.next}>
            Update password
          </button>
        </form>
      </Section>
    </div>
  );
}
