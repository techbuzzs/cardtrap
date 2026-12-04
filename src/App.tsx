import { useEffect, useRef, useState } from "react";
import type { ChangeEvent, FormEvent } from "react";
import { Calculator, Coffee, Download, RotateCcw, Share2, Timer, Upload } from "lucide-react";
import AppShell from "./components/AppShell";
import NetworkFooter from "./components/NetworkFooter";
import RelatedToolsBar from "./components/RelatedToolsBar";
import { APP_CONFIG } from "./lib/appConfig";
import type { RegistryApp } from "./lib/registry";
import { initializeSeo } from "./lib/seo";
import { playTone } from "./lib/sound";
import { createStorage } from "./lib/storage";
import { installTracking, trackEvent } from "./lib/track";

const fields = {
  sessions: { label: "Focus blocks", min: 1, max: 24, unit: "blocks" },
  focus: { label: "Focus length", min: 1, max: 180, unit: "min" },
  rest: { label: "Break length", min: 0, max: 60, unit: "min" },
} as const;
type Field = keyof typeof fields;
const fieldKeys = Object.keys(fields) as Field[];

type Plan = Record<Field, number> & { version: 1 };

const defaultPlan: Plan = { version: 1, sessions: 3, focus: 25, rest: 5 };

function isPlan(value: unknown): value is Plan {
  if (!value || typeof value !== "object") return false;
  const plan = value as Record<string, unknown>;
  return plan.version === 1 && fieldKeys.every((key) => {
    const count = plan[key];
    return typeof count === "number" && Number.isInteger(count) &&
      count >= fields[key].min && count <= fields[key].max;
  });
}

const storage = createStorage(APP_CONFIG.APP_SLUG + ":plan", isPlan);

function toDraft(plan: Plan): Record<Field, string> {
  return { sessions: String(plan.sessions), focus: String(plan.focus), rest: String(plan.rest) };
}

function duration(minutes: number) {
  const hours = Math.floor(minutes / 60);
  const remaining = minutes % 60;
  return [hours ? hours + "h" : "", remaining || !hours ? remaining + "m" : ""].filter(Boolean).join(" ");
}

export default function App() {
  const [plan, setPlan] = useState(() => storage.read() ?? defaultPlan);
  const [draft, setDraft] = useState(() => toDraft(plan));
  const [notice, setNotice] = useState("");
  const [apps, setApps] = useState<RegistryApp[]>([]);
  const fileInput = useRef<HTMLInputElement>(null);
  const focusMinutes = plan.sessions * plan.focus;
  const breakMinutes = (plan.sessions - 1) * plan.rest;
  const total = focusMinutes + breakMinutes;

  useEffect(() => {
    let active = true;
    const cleanup = installTracking();
    void initializeSeo().then((entries) => {
      if (active) setApps(entries);
    }).catch(() => {
      // The planner and local navigation work without registry access.
    });
    return () => {
      active = false;
      cleanup();
    };
  }, []);

  function save(next: Plan, message: string) {
    setPlan(next);
    setDraft(toDraft(next));
    setNotice(storage.write(next) ? message : message + " Browser storage is unavailable.");
  }

  function calculate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const next = { version: 1, sessions: Number(draft.sessions), focus: Number(draft.focus), rest: Number(draft.rest) };
    if (!isPlan(next)) return;
    save(next, "Plan updated.");
    trackEvent("activate");
    playTone("success");
  }

  async function importPlan(event: ChangeEvent<HTMLInputElement>) {
    const input = event.currentTarget;
    const file = input.files?.[0];
    input.value = "";
    if (!file) return;
    try {
      save(await storage.importJson(file), "Plan imported.");
      playTone("pop");
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "Couldn’t import that file.");
    }
  }

  function resetPlan() {
    const cleared = storage.reset();
    setPlan(defaultPlan);
    setDraft(toDraft(defaultPlan));
    setNotice(cleared ? "Plan reset to defaults." : "Plan reset for this session.");
    playTone("click");
  }

  async function shareApp() {
    const url = new URL(document.querySelector<HTMLLinkElement>('link[rel="canonical"]')?.href || window.location.href);
    url.search = "";
    url.hash = "";
    try {
      if (navigator.share) {
        await navigator.share({ title: APP_CONFIG.APP_NAME, url: url.href });
        setNotice("App shared.");
      } else {
        await navigator.clipboard.writeText(url.href);
        setNotice("App link copied.");
      }
      trackEvent("share");
    } catch (error) {
      if (!(error instanceof DOMException && error.name === "AbortError")) setNotice("Couldn’t share the app link.");
    }
  }

  return (
    <AppShell footer={<NetworkFooter apps={apps} />}>
      <header className="workspace__heading">
        <div>
          <h1>Make time to focus.</h1>
          <p>Set your work and break lengths to see how much time to set aside.</p>
        </div>
        <button type="button" className="button-outline share-button" onClick={() => void shareApp()}>
          <Share2 size={16} aria-hidden="true" /> Share app
        </button>
      </header>

      <div className="planner">
        <form className="ui-card planner__form" onSubmit={calculate}>
          <div className="planner__form-title">
            <span className="subtle-icon"><Calculator size={21} aria-hidden="true" /></span>
            <div><h2>Build your plan</h2><p>One break between each block.</p></div>
          </div>
          <div className="planner__fields">
            {fieldKeys.map((key) => {
              const field = fields[key];
              return (
                <label className="field" key={key}>
                  <span>{field.label}</span>
                  <span className="field__input">
                    <input type="number" inputMode="numeric" min={field.min} max={field.max} step={1} required
                      value={draft[key]} onChange={(event) => {
                        setDraft({ ...draft, [key]: event.target.value });
                        setNotice("");
                      }} />
                    <span aria-hidden="true">{field.unit}</span>
                  </span>
                </label>
              );
            })}
          </div>
          <button type="submit" className="ui-btn-primary planner__calculate">Calculate plan</button>
        </form>

        <section className="result" aria-label="Plan result" aria-live="polite">
          <div className="result__header"><h2>Your plan</h2><span><Timer size={19} aria-hidden="true" /></span></div>
          <p className="result__total">{duration(total)}</p>
          <p className="result__caption">Total time</p>
          <div className="result__timeline" aria-hidden="true">
            <span style={{ width: (focusMinutes / total * 100) + "%" }} />
          </div>
          <dl className="result__breakdown">
            <div><dt><Timer size={17} aria-hidden="true" /> Focus</dt><dd>{duration(focusMinutes)}</dd></div>
            <div><dt><Coffee size={17} aria-hidden="true" /> Breaks</dt><dd>{duration(breakMinutes)}</dd></div>
          </dl>
        </section>
      </div>

      <section className="ui-card plan-file" aria-labelledby="plan-file-title">
        <div><h2 id="plan-file-title">Plan backup</h2><p>Save or restore a plan as JSON.</p></div>
        <div className="plan-file__actions">
          <button type="button" className="button-outline" onClick={() => {
            try {
              storage.exportJson(plan, APP_CONFIG.APP_SLUG + "-plan.json");
              setNotice("Plan exported.");
            } catch {
              setNotice("Couldn’t export the plan.");
            }
          }}><Download size={16} aria-hidden="true" /> Export JSON</button>
          <button type="button" className="button-outline" onClick={() => fileInput.current?.click()}><Upload size={16} aria-hidden="true" /> Import JSON</button>
          <button type="button" className="button-outline" onClick={resetPlan}><RotateCcw size={16} aria-hidden="true" /> Reset</button>
          <input type="file" ref={fileInput} accept=".json,application/json" onChange={(event) => void importPlan(event)} hidden />
        </div>
        <p className="plan-file__notice" role="status">{notice}</p>
      </section>

      <RelatedToolsBar apps={apps} />
    </AppShell>
  );
}
