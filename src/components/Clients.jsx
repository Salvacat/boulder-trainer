import { useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  ChevronRight,
  MessageSquare,
  Plus,
  Search,
  Trash2,
  UserRound,
} from "lucide-react";
import { SPORTS } from "../data/coachingPacks";
import { INITIAL_SKILLS } from "../data/initialData";
import { sessionBudget } from "../utils/sessionBudget";
import { lazy, Suspense } from "react";
const TrainingBlocks = lazy(() => import("./TrainingBlocks"));

const blank = { name: "", className: "", goal: "", sport: "Bouldering" };
function ClientForm({ initial, onSave, onCancel }) {
  const [values, setValues] = useState(initial);
  return (
    <form
      className="cw-panel"
      onSubmit={(event) => {
        event.preventDefault();
        if (values.name.trim())
          onSave(
            Object.fromEntries(
              Object.entries(values).map(([k, v]) => [k, v.trim()]),
            ),
          );
      }}
    >
      <h3>Client details</h3>
      {[
        ["name", "Name"],
        ["className", "Group or course"],
        ["goal", "Coaching goal"],
      ].map(([key, title]) => (
        <label className="cw-field" key={key}>
          {title}
          <input
            value={values[key]}
            required={key === "name"}
            onChange={(e) => setValues({ ...values, [key]: e.target.value })}
          />
        </label>
      ))}
      <label className="cw-field">
        Primary sport
        <select
          aria-label="Primary sport"
          value={values.sport}
          onChange={(e) => setValues({ ...values, sport: e.target.value })}
        >
          {SPORTS.map((s) => (
            <option key={s}>{s}</option>
          ))}
        </select>
      </label>
      <div className="cw-actions">
        <button className="bt-button bt-primary">Save client</button>
        <button type="button" className="cw-quiet" onClick={onCancel}>
          Cancel
        </button>
      </div>
    </form>
  );
}

export default function Clients({
  clients,
  setClients,
  onOpenPlan,
  onLoad,
  selected,
  onSelect,
}) {
  const [adding, setAdding] = useState(false);
  const [query, setQuery] = useState("");
  const client = clients.find((c) => c.id === selected);
  const updateClient = (patch) =>
    setClients((all) =>
      all.map((c) => (c.id === selected ? { ...c, ...patch } : c)),
    );
  if (client)
    return (
      <ClientProfile
        key={client.id}
        client={client}
        onBack={() => onSelect(null)}
        onUpdate={updateClient}
        onOpenPlan={onOpenPlan}
        onLoad={onLoad}
        onDelete={() => {
          if (
            window.confirm(
              "Delete this client and their saved sessions and notes?",
            )
          ) {
            setClients((all) => all.filter((c) => c.id !== selected));
            onSelect(null);
          }
        }}
      />
    );
  const matches = clients.filter((c) =>
    [c.name, c.goal, c.className].some((v) =>
      v?.toLowerCase().includes(query.trim().toLowerCase()),
    ),
  );
  return (
    <>
      <div className="cw-list-title">
        <h2>
          Roster <small>{clients.length}</small>
        </h2>
        <button
          className="bt-button bt-primary"
          onClick={() => setAdding(true)}
        >
          <Plus size={17} /> Add client
        </button>
      </div>
      {adding && (
        <ClientForm
          initial={blank}
          onCancel={() => setAdding(false)}
          onSave={(details) => {
            const id = crypto.randomUUID();
            setClients((all) => [
              ...all,
              { ...details, id, skills: {}, notes: [] },
            ]);
            setAdding(false);
            onSelect(id);
          }}
        />
      )}
      <label className="cw-search">
        <Search size={18} />
        <input
          type="search"
          aria-label="Find client or group"
          placeholder="Find a client or group"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </label>
      <div className="cw-grid">
        {matches.map((c) => (
          <button key={c.id} className="cw-card" onClick={() => onSelect(c.id)}>
            <span className="cw-avatar">
              {c.name
                .trim()
                .split(/\s+/)
                .slice(0, 2)
                .map((w) => w[0])
                .join("")}
            </span>
            <span className="cw-card-copy">
              <small>{c.className || "Individual coaching"}</small>
              <strong>{c.name}</strong>
              <span>{c.goal || "Set a coaching goal"}</span>
            </span>
            <ChevronRight size={17} />
          </button>
        ))}
      </div>
      {!matches.length && (
        <p className="cw-empty">
          {clients.length
            ? "No matching clients or groups."
            : "Add a client to plan sessions and keep observations together."}
        </p>
      )}
    </>
  );
}

function ClientProfile({
  client,
  onUpdate,
  onBack,
  onOpenPlan,
  onLoad,
  onDelete,
}) {
  const [tab, setTab] = useState("Overview");
  const [editing, setEditing] = useState(false);
  const [note, setNote] = useState("");
  const sessions = [...(client.sessions || [])].sort((a, b) =>
    b.date.localeCompare(a.date),
  );
  return (
    <>
      <button className="bt-back-button" onClick={onBack}>
        <ArrowLeft size={17} />
        All clients
      </button>
      <header className="cw-hero">
        <div className="bt-eyebrow">
          <UserRound size={15} />
          {client.className || "Individual coaching"}
        </div>
        <h1>{client.name}</h1>
        <p>{client.goal}</p>
        <div className="cw-actions">
          <button className="bt-button bt-primary" onClick={onOpenPlan}>
            <CalendarDays size={17} /> Plan a session
          </button>
          <button className="cw-quiet" onClick={() => setEditing(!editing)}>
            Edit profile
          </button>
        </div>
      </header>
      {editing && (
        <ClientForm
          initial={{
            name: client.name,
            goal: client.goal || "",
            className: client.className || "",
            sport: client.sport || "Bouldering",
          }}
          onCancel={() => setEditing(false)}
          onSave={(v) => {
            onUpdate(v);
            setEditing(false);
          }}
        />
      )}
      <div className="cw-tabs">
        {[
          "Overview",
          "Training plan",
          ...(!client.sport || client.sport === "Bouldering" ? ["Skills"] : []),
        ].map((t) => (
          <button key={t} aria-pressed={t === tab} onClick={() => setTab(t)}>
            {t}
          </button>
        ))}
      </div>
      {tab === "Training plan" && (
        <Suspense fallback={<p role="status">Opening training plan…</p>}>
          <TrainingBlocks
            client={client}
            onDraft={(trainingPlanDraft) => onUpdate({ trainingPlanDraft })}
            onSave={(trainingPlan) =>
              onUpdate({ trainingPlan, trainingPlanDraft: null })
            }
          />
        </Suspense>
      )}
      {tab === "Skills" && (
        <section className="cw-panel">
          <h3>Observed skills</h3>
          {INITIAL_SKILLS.map((s) => (
            <label className="cw-skill" key={s.id}>
              {s.name}
              <select
                value={client.skills?.[s.id] || "not_started"}
                onChange={(e) =>
                  onUpdate({
                    skills: { ...client.skills, [s.id]: e.target.value },
                  })
                }
              >
                <option value="not_started">Unassessed</option>
                <option value="practicing">Practising</option>
                <option value="mastered">Mastered</option>
              </select>
            </label>
          ))}
        </section>
      )}
      {tab === "Overview" && (
        <div className="cw-columns">
          <section className="cw-panel">
            <h3>
              <CalendarDays size={19} /> Sessions
            </h3>
            {!sessions.length && (
              <p className="cw-hint">
                Schedule a session from the builder to see it here.
              </p>
            )}
            {sessions.map((s) => (
              <details className="cw-record" key={s.id}>
                <summary>
                  <small>{s.date}</small>
                  <strong>{s.name}</strong>
                </summary>
                <p>
                  {s.items.length} activities · {sessionBudget(s.items).minutes}{" "}
                  min allocated
                </p>
                <ol>
                  {s.items.map((i) => (
                    <li key={i.id}>{i.title}</li>
                  ))}
                </ol>
                <button className="cw-inline-link" onClick={() => onLoad(s)}>
                  Open in builder <ArrowRight size={15} />
                </button>
              </details>
            ))}
          </section>
          <section className="cw-panel">
            <h3>
              <MessageSquare size={19} /> Coaching notes
            </h3>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!note.trim()) return;
                onUpdate({
                  notes: [
                    {
                      id: crypto.randomUUID(),
                      text: note.trim(),
                      date: new Date().toLocaleString(),
                    },
                    ...(client.notes || []),
                  ],
                });
                setNote("");
              }}
            >
              <label className="cw-field">
                Observation
                <textarea
                  placeholder="What should you revisit next time?"
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                />
              </label>
              <button
                className="bt-button bt-secondary"
                disabled={!note.trim()}
              >
                Save note
              </button>
            </form>
            {(client.notes || []).map((n) => (
              <div key={n.id} className="cw-note">
                <small>{n.date}</small>
                <p>{n.text}</p>
                <button
                  aria-label="Delete note"
                  className="cw-quiet"
                  onClick={() => {
                    if (window.confirm("Delete this note?"))
                      onUpdate({
                        notes: client.notes.filter((x) => x.id !== n.id),
                      });
                  }}
                >
                  <Trash2 size={15} />
                </button>
              </div>
            ))}
          </section>
        </div>
      )}
      {editing && (
        <button className="cw-quiet cw-danger" onClick={onDelete}>
          Delete client
        </button>
      )}
    </>
  );
}
