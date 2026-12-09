import { useState } from "react";
import { CalendarDays, Clock3, Plus } from "lucide-react";
import { sessionBudget } from "../utils/sessionBudget";

export default function SessionSetup({
  items,
  draft,
  change,
  clients,
  onSchedule,
  onInsert,
}) {
  const [title, setTitle] = useState("");
  const [type, setType] = useState("Activity");
  const [duration, setDuration] = useState("");
  const [notice, setNotice] = useState("");
  const budget = sessionBudget(items, draft.available);
  const edit = (values) => {
    setNotice("");
    change(values);
  };
  return (
    <div className="cw-setup">
      <div className="cw-budget">
        <div>
          <Clock3 size={18} />
          <strong>Session time</strong>
        </div>
        <label>
          Available{" "}
          <input
            type="number"
            aria-label="Available session minutes"
            min="1"
            max="1440"
            value={draft.available}
            onChange={(e) => edit({ available: e.target.value })}
          />{" "}
          min
        </label>
        <div className="cw-track" aria-hidden="true">
          <i
            style={{
              width:
                Math.min(
                  100,
                  (budget.minutes / (Number(draft.available) || 1)) * 100,
                ) + "%",
            }}
          />
        </div>
        <small role="status">
          {budget.minutes} min allocated
          {Number(draft.available) > 0 &&
            (budget.remaining < 0
              ? " · " + -budget.remaining + " min over budget"
              : " · " + budget.remaining + " min free")}
          {budget.unestimated > 0 && " · " + budget.unestimated + " untimed"}
        </small>
      </div>
      <details className="cw-disclosure">
        <summary>
          <Plus size={16} /> Add an activity or break
        </summary>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            const text = title.trim() || (type === "Break" ? "Break" : "");
            if (!text) return;
            onInsert({
              id: crypto.randomUUID(),
              title: text,
              type: type.toLowerCase(),
              minutes: Number(duration),
              completed: false,
            });
            setTitle("");
            setDuration("");
          }}
        >
          <div className="cw-fields">
            <label className="cw-field">
              Type
              <select
                aria-label="Activity type"
                value={type}
                onChange={(e) => setType(e.target.value)}
              >
                <option>Activity</option>
                <option>Break</option>
              </select>
            </label>
            <label className="cw-field">
              Minutes
              <input
                type="number"
                min="1"
                max="1440"
                required
                value={duration}
                onChange={(e) => setDuration(e.target.value)}
              />
            </label>
          </div>
          <label className="cw-field">
            Activity name
            <input
              required={type !== "Break"}
              placeholder={
                type === "Break" ? "Break" : "Warm-up, station or exercise"
              }
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
          </label>
          <button className="bt-button bt-secondary">Add to session</button>
        </form>
      </details>
      <details
        className="cw-disclosure"
        key={draft.clientId || "unassigned"}
        open={draft.clientId ? true : undefined}
      >
        <summary>
          <CalendarDays size={16} /> Schedule for a client
        </summary>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (onSchedule()) setNotice("Session saved to the client profile.");
          }}
        >
          <label className="cw-field">
            Client
            <select
              aria-label="Assign to client"
              required
              value={draft.clientId}
              onChange={(e) =>
                edit({ clientId: e.target.value, assignmentId: null })
              }
            >
              <option value="">Choose a client</option>
              {clients.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </label>
          {!clients.length && (
            <p className="cw-hint">Create a profile in Clients first.</p>
          )}
          <div className="cw-fields">
            <label className="cw-field">
              Session name
              <input
                required
                value={draft.name}
                onChange={(e) => edit({ name: e.target.value })}
              />
            </label>
            <label className="cw-field">
              Date
              <input
                type="date"
                required
                value={draft.date}
                onChange={(e) => edit({ date: e.target.value })}
              />
            </label>
          </div>
          <button
            className="bt-button bt-primary"
            disabled={
              !items.length ||
              !draft.name.trim() ||
              !draft.date ||
              !clients.some((c) => c.id === draft.clientId) ||
              !(draft.available > 0 && draft.available <= 1440)
            }
          >
            {draft.assignmentId
              ? "Update scheduled session"
              : "Schedule session"}
          </button>
          <p className="cw-hint" role="status">
            {notice}
          </p>
        </form>
      </details>
    </div>
  );
}
