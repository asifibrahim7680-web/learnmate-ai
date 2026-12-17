import { useState } from "react";
import { Check, Copy, Download, FileText, Loader2, Sparkles } from "lucide-react";
import { PageHeader, Segmented } from "../components/ui";
import { Markdown } from "../components/Markdown";
import { SUBJECTS } from "../lib/data";
import { generateNotes } from "../lib/mockAI";

const levels = ["Beginner", "Intermediate", "Advanced"];
const lengths = ["Short", "Medium", "Detailed"] as const;

export default function Notes() {
  const [topic, setTopic] = useState("");
  const [subject, setSubject] = useState(SUBJECTS[0]);
  const [difficulty, setDifficulty] = useState(levels[1]);
  const [length, setLength] = useState<(typeof lengths)[number]>("Medium");
  const [notes, setNotes] = useState("");
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  const generate = () => {
    if (!topic.trim() || loading) return;
    setLoading(true);
    setNotes("");
    setTimeout(() => {
      setNotes(generateNotes({ topic, subject, difficulty, length }));
      setLoading(false);
    }, 900);
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(notes);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      /* ignore */
    }
  };

  // Opens the browser print dialog; choose "Save as PDF" as the destination.
  const downloadPdf = () => {
    const prev = document.title;
    document.title = `${topic.trim() || "notes"} - LearnMate AI`;
    window.print();
    document.title = prev;
  };

  return (
    <div className="mx-auto max-w-7xl animate-fadeUp px-4 py-6 md:px-8 md:py-8">
      <PageHeader title="Notes Generator" subtitle="Turn any topic into clean, structured study notes in seconds." />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[340px_1fr]">
        {/* Form */}
        <form
          className="card h-fit space-y-4 p-5"
          onSubmit={(e) => {
            e.preventDefault();
            generate();
          }}
        >
          <div>
            <label className="label" htmlFor="topic">
              Topic name
            </label>
            <input
              id="topic"
              className="input"
              placeholder="e.g. Process Scheduling"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
            />
          </div>
          <div>
            <label className="label" htmlFor="subject">
              Subject
            </label>
            <select id="subject" className="input" value={subject} onChange={(e) => setSubject(e.target.value)}>
              {SUBJECTS.map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          </div>
          <div>
            <span className="label">Difficulty level</span>
            <Segmented options={levels.map((l) => ({ value: l, label: l }))} value={difficulty} onChange={setDifficulty} />
          </div>
          <div>
            <span className="label">Preferred notes length</span>
            <Segmented options={lengths.map((l) => ({ value: l, label: l }))} value={length} onChange={setLength} />
          </div>
          <button type="submit" className="btn-primary w-full" disabled={!topic.trim() || loading}>
            {loading ? <Loader2 size={16} className="animate-spin" /> : <Sparkles size={16} />}
            {loading ? "Generating..." : "Generate Notes"}
          </button>
        </form>

        {/* Output */}
        <div className="card min-h-[420px] overflow-hidden">
          <div className="flex items-center justify-between border-b border-line px-5 py-3">
            <div className="flex items-center gap-2 text-sm font-medium">
              <FileText size={16} className="text-primary" /> Your notes
            </div>
            <div className="flex gap-2">
              <button type="button" className="btn-ghost !py-1.5" onClick={copy} disabled={!notes}>
                {copied ? <Check size={15} className="text-success" /> : <Copy size={15} />}
                {copied ? "Copied" : "Copy Notes"}
              </button>
              <button type="button" className="btn-ghost !py-1.5" onClick={downloadPdf} disabled={!notes}>
                <Download size={15} /> Download PDF
              </button>
            </div>
          </div>

          {notes ? (
            <article id="print-area" className="mx-auto max-w-3xl px-6 py-8 md:px-10">
              <Markdown>{notes}</Markdown>
            </article>
          ) : (
            <div className="flex h-[360px] flex-col items-center justify-center px-6 text-center">
              {loading ? (
                <>
                  <Loader2 size={28} className="animate-spin text-primary" />
                  <p className="mt-3 text-sm text-muted">Writing your notes...</p>
                </>
              ) : (
                <>
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 text-primary">
                    <FileText size={22} />
                  </div>
                  <p className="mt-3 text-sm font-medium">No notes yet</p>
                  <p className="mt-1 max-w-xs text-sm text-muted">Enter a topic and choose your preferences to generate document-style notes.</p>
                </>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
