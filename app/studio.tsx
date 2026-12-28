"use client";
import { useState, useRef } from "react";
import {
  Clapperboard,
  Copy,
  Download,
  LogOut,
  MessageSquare,
  SlidersHorizontal,
  Check,
  Layers,
  Music2,
  CircleDashed,
  ArrowUpRight,
} from "lucide-react";
import { plan, profile, type Profile } from "../lib/planner";
import { draft, type Draft } from "../lib/state";
import { save, logout, feedback, aiPlan } from "./actions";

const example: Profile = {
  brand: "Studio Kafe",
  topic: "specialty coffee",
  audience: "home baristas",
  goal: "more conversations",
  lang: "en",
};
const formats = {
  Reel: Clapperboard,
  Story: CircleDashed,
  TikTok: Music2,
  Carousel: Layers,
};
const fields = ["brand", "topic", "audience", "goal"] as const;
export default function Studio({
  initial,
  enabled,
}: {
  initial: Draft | null;
  enabled: boolean;
}) {
  const [data, set] = useState<Draft>(
    initial ?? { brief: example, week: plan(example), source: "offline" },
  );
  const [day, select] = useState(0);
  const [mode, change] = useState<"brief" | "feedback">("brief");
  const [dirty, mark] = useState(!initial);
  const [busy, working] = useState(false);
  const [message, say] = useState("");
  const [language, languageSet] = useState(data.brief.lang);
  const dialog = useRef<HTMLDialogElement>(null);
  const sq = language === "sq";
  const t = (en: string, al: string) => (sq ? al : en);
  const days = sq
    ? [
        "E hënë",
        "E martë",
        "E mërkurë",
        "E enjte",
        "E premte",
        "E shtunë",
        "E diel",
      ]
    : [
        "Monday",
        "Tuesday",
        "Wednesday",
        "Thursday",
        "Friday",
        "Saturday",
        "Sunday",
      ];
  const entry = data.week.days[day],
    Icon = formats[entry.format];
  const edit = (key: "hook" | "shot" | "caption" | "format", value: string) => {
    set({
      ...data,
      week: {
        ...data.week,
        days: data.week.days.map((x, i) =>
          i === day ? { ...x, [key]: value } : x,
        ),
      },
    });
    mark(true);
    say("");
  };
  function open(section: typeof mode) {
    change(section);
    say("");
    dialog.current?.showModal();
  }
  async function run(fn: () => Promise<void>) {
    working(true);
    say("");
    try {
      await fn();
    } catch {
      say(
        t(
          "Failed. Check your input, session or provider limit.",
          "Gabim. Kontrollo të dhënat, hyrjen ose limitin.",
        ),
      );
    } finally {
      working(false);
    }
  }
  function generate(form: FormData) {
    void run(async () => {
      if (mode === "feedback") {
        await feedback(String(form.get("notes")));
        dialog.current?.querySelector("form")?.reset();
        say(t("Feedback received", "Faleminderit për mendimin"));
      } else {
        const brief = profile.parse(Object.fromEntries(form));
        const source = form.get("engine") === "AI" ? "AI" : "offline";
        const week = source === "AI" ? await aiPlan(brief) : plan(brief);
        set(draft.parse({ brief, source, week }));
        languageSet(brief.lang);
        select(0);
        mark(true);
      }
      dialog.current?.close();
    });
  }
  function download() {
    const url = URL.createObjectURL(
      new Blob([JSON.stringify(data, null, 2)], { type: "application/json" }),
    );
    const link = document.createElement("a");
    link.download = "weekbook.json";
    link.href = url;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  return (
    <main lang={language}>
      <header>
        <strong>
          <i>W</i> Weekbook<span>.</span>
        </strong>
        <small>WINAI LABS</small>
        <div className="tools">
          <button onClick={() => languageSet(sq ? "en" : "sq")}>
            {sq ? "EN" : "SQ"}
          </button>
          <button onClick={() => open("feedback")}>
            <MessageSquare size={16} />
            {t("Feedback", "Përshtypje")}
          </button>
          <form
            action={logout}
            onSubmit={(e) => {
              if (
                dirty &&
                !confirm(t("Leave without saving?", "Të dalësh pa ruajtur?"))
              )
                e.preventDefault();
            }}
          >
            <button aria-label={t("Sign out", "Dil")}>
              <LogOut size={17} />
            </button>
          </form>
        </div>
      </header>
      <div className="wrap">
        <section className="headline">
          <div>
            <small>
              {data.brief.brand} &nbsp; / &nbsp;{" "}
              {data.source === "AI"
                ? "AI"
                : t("Offline templates", "Modele lokale")}
            </small>
            <h1>
              {t("Your content week", "Java e postimeve")}
              <span>.</span>
            </h1>
          </div>
          <div className="actions">
            <button onClick={() => open("brief")}>
              <SlidersHorizontal size={16} />
              {t("Plan a week", "Planifiko javën")}
            </button>
            <button
              onClick={download}
              aria-label={t("Export JSON", "Eksporto JSON")}
            >
              <Download size={17} />
            </button>
            <button
              className="primary"
              disabled={busy || !dirty}
              onClick={() => {
                if (!draft.safeParse(data).success) {
                  say(t("Fill in every field.", "Plotëso të gjitha fushat."));
                  return;
                }
                void run(async () => {
                  await save(data);
                  mark(false);
                  say(t("Saved", "U ruajt"));
                });
              }}
            >
              <Check size={17} />
              {dirty ? t("Save plan", "Ruaj planin") : t("Saved", "U ruajt")}
            </button>
          </div>
        </section>
        <section className="banner">
          <div>
            <small>
              01 — 07 &nbsp; / &nbsp;{" "}
              {t("WEEKLY STRATEGY", "STRATEGJIA JAVORE")}
            </small>
            <p>{data.week.strategy}</p>
          </div>
          <div className="art" aria-hidden="true">
            <b />
            <b />
            <b />
          </div>
        </section>
        <div className="grid">
          <nav aria-label="Days">
            {days.map((d, i) => {
              const f = data.week.days[i].format,
                F = formats[f];
              return (
                <button
                  key={d}
                  aria-pressed={i === day}
                  onClick={() => {
                    select(i);
                    say("");
                  }}
                >
                  <span className="num">0{i + 1}</span>
                  {d}
                  <em className={f}>
                    <F size={14} />
                    {f}
                  </em>
                </button>
              );
            })}
          </nav>
          <article>
            <div className="top">
              <h2>{days[day]}</h2>
              <Icon size={18} />
              <select
                disabled={busy}
                aria-label="Format"
                value={entry.format}
                onChange={(e) => edit("format", e.target.value)}
              >
                {Object.keys(formats).map((f) => (
                  <option key={f}>{f}</option>
                ))}
              </select>
            </div>
            <fieldset disabled={busy}>
              {(["hook", "shot", "caption"] as const).map((key, i) => (
                <label key={key}>
                  {
                    [
                      t("Opening line", "Hapja"),
                      t("What to film", "Çfarë të filmosh"),
                      t("Caption", "Përshkrimi"),
                    ][i]
                  }
                  <textarea
                    rows={i === 0 ? 2 : 3}
                    maxLength={1200}
                    value={entry[key]}
                    onChange={(e) => edit(key, e.target.value)}
                  />
                </label>
              ))}
            </fieldset>
            <button
              onClick={() =>
                void run(async () => {
                  await navigator.clipboard.writeText(entry.caption);
                  say(t("Copied", "U kopjua"));
                })
              }
            >
              <Copy size={15} />
              {t("Copy caption", "Kopjo përshkrimin")}
            </button>
          </article>
        </div>
        <footer>
          {t(
            "One saved week per invitation. Export before replacing it.",
            "Ruhet një javë për ftesë. Eksportoje para zëvendësimit.",
          )}
        </footer>
        {message && <aside role="status">{message}</aside>}
      </div>
      <dialog
        ref={dialog}
        onCancel={(e) => {
          if (busy) e.preventDefault();
        }}
      >
        <form
          key={mode + language + data.brief.brand}
          onSubmit={(e) => {
            e.preventDefault();
            generate(new FormData(e.currentTarget));
          }}
        >
          <h2>
            {mode === "brief"
              ? t("Plan a week", "Planifiko javën")
              : t("Feedback", "Përshtypje")}
          </h2>
          {mode === "brief" ? (
            <>
              {fields.map((key, i) => (
                <label key={key}>
                  {
                    [
                      t("Brand", "Marka"),
                      t("Topic", "Tema"),
                      t("Audience", "Audienca"),
                      t("Goal", "Synimi"),
                    ][i]
                  }
                  <input
                    name={key}
                    required
                    maxLength={90}
                    defaultValue={data.brief[key]}
                  />
                </label>
              ))}
              <label>
                {t("Content language", "Gjuha e postimeve")}
                <select name="lang" defaultValue={language}>
                  <option value="en">English</option>
                  <option value="sq">Shqip</option>
                </select>
              </label>
              <label>
                {t("Generator", "Gjeneruesi")}
                <select name="engine">
                  <option value="offline">
                    {t("Offline templates", "Modele lokale")}
                  </option>
                  {enabled && <option value="AI">AI</option>}
                </select>
              </label>
              <p>
                {t(
                  "Replaces your current edits.",
                  "Zëvendëson ndryshimet e tanishme.",
                )}{" "}
                {enabled &&
                  t(
                    "AI sends the brief to the configured provider.",
                    "AI ia dërgon të dhënat ofruesit të konfiguruar.",
                  )}
              </p>
            </>
          ) : (
            <label>
              {t(
                "What would you change? Avoid personal details.",
                "Çfarë do të ndryshoje? Shmang të dhënat personale.",
              )}
              <textarea name="notes" required rows={5} maxLength={800} />
            </label>
          )}
          <div className="actions">
            <button
              type="button"
              disabled={busy}
              onClick={() => dialog.current?.close()}
            >
              {t("Cancel", "Anulo")}
            </button>
            <button className="primary" disabled={busy}>
              {busy
                ? "…"
                : mode === "brief"
                  ? t("Generate", "Gjenero")
                  : t("Send", "Dërgo")}
              <ArrowUpRight size={16} />
            </button>
          </div>
          {message && <p role="status">{message}</p>}
        </form>
      </dialog>
    </main>
  );
}
