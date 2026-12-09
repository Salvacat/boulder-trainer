import { useState } from "react";
import { CalendarRange, Plus, Trash2 } from "lucide-react";
import CoachingReferences from "./CoachingReferences";
import { draftBlocks, reviewBlocks } from "../utils/trainingBlocks";

export default function TrainingBlocks({ client, onSave, onDraft }) {
  const [plan, setPlan] = useState(
    () =>
      client.trainingPlanDraft ||
      client.trainingPlan || {
        goal: client.goal || "",
        baseline: "",
        weeks: 12,
        days: 3,
        minutes: 120,
        approach: "Development",
        blocks: [],
      },
  );
  const [message, setMessage] = useState("");
  const change = (patch) => {
    setMessage("");
    const next = { ...plan, ...patch };
    setPlan(next);
    onDraft(next);
  };
  const edit = (index, patch) =>
    change({
      blocks: plan.blocks.map((b, i) => (i === index ? { ...b, ...patch } : b)),
    });
  const findings = reviewBlocks(plan);
  return (
    <section className="cw-panel">
      <h3>
        <CalendarRange size={19} /> Training blocks
      </h3>
      <p className="cw-hint">
        Sketch the phases you want to coach. Availability is a weekly time
        budget.
      </p>
      <CoachingReferences />
      <label className="cw-field">
        Starting point
        <textarea
          value={plan.baseline}
          onChange={(e) => change({ baseline: e.target.value })}
        />
      </label>
      <label className="cw-field">
        Goal
        <input
          value={plan.goal}
          onChange={(e) => change({ goal: e.target.value })}
        />
      </label>
      <div className="cw-fields">
        {[
          ["weeks", "Weeks", 52],
          ["days", "Days / week", 7],
          ["minutes", "Min / week", 10080],
        ].map(([key, title, max]) => (
          <label className="cw-field" key={key}>
            {title}
            <input
              type="number"
              min="1"
              max={max}
              value={plan[key]}
              onChange={(e) => change({ [key]: e.target.value })}
            />
          </label>
        ))}
      </div>
      <label className="cw-field">
        Planning focus
        <select
          value={plan.approach}
          onChange={(e) => change({ approach: e.target.value })}
        >
          <option>Development</option>
          <option>Maintenance</option>
        </select>
      </label>
      <button
        className="bt-button bt-secondary"
        disabled={
          !plan.baseline.trim() ||
          !plan.goal.trim() ||
          !draftBlocks(plan).length
        }
        onClick={() => {
          if (
            !plan.blocks.length ||
            window.confirm("Replace these blocks with a new outline?")
          )
            change({ blocks: draftBlocks(plan) });
        }}
      >
        Draft block outline
      </button>
      {plan.blocks.map((block, i) => (
        <div className="cw-block" key={i}>
          <div className="cw-fields">
            <label className="cw-field">
              Block {i + 1}
              <input
                value={block.title}
                onChange={(e) => edit(i, { title: e.target.value })}
              />
            </label>
            <label className="cw-field">
              Weeks
              <input
                type="number"
                min="1"
                max="52"
                value={block.weeks}
                onChange={(e) => edit(i, { weeks: e.target.value })}
              />
            </label>
          </div>
          <label className="cw-field">
            Focus
            <input
              value={block.focus}
              onChange={(e) => edit(i, { focus: e.target.value })}
            />
          </label>
          <div className="cw-fields">
            {[
              ["days", "Planned days / week"],
              ["minutes", "Planned min / week"],
            ].map(([key, title]) => (
              <label key={key} className="cw-field">
                {title}
                <input
                  type="number"
                  min="1"
                  value={block[key] ?? plan[key]}
                  onChange={(e) => edit(i, { [key]: e.target.value })}
                />
              </label>
            ))}
          </div>
          <button
            className="cw-quiet"
            aria-label={"Remove block " + (i + 1)}
            onClick={() =>
              change({ blocks: plan.blocks.filter((_, n) => n !== i) })
            }
          >
            <Trash2 size={15} /> Remove
          </button>
        </div>
      ))}
      <div className="cw-actions">
        <button
          className="cw-quiet"
          onClick={() =>
            change({
              blocks: [...plan.blocks, { title: "", weeks: 1, focus: "" }],
            })
          }
        >
          <Plus size={16} /> Add block
        </button>
      </div>
      {plan.blocks.length > 0 && (
        <div className="cw-check">
          {findings.length ? (
            findings.map((f) => <p key={f}>{f}</p>)
          ) : (
            <p>
              {plan.weeks} weeks allocated · {plan.days} available days ·{" "}
              {plan.minutes} min per week
            </p>
          )}
        </div>
      )}
      <div className="cw-actions">
        <button
          className="bt-button bt-primary"
          disabled={findings.length > 0}
          onClick={() => {
            onSave(plan);
            setMessage("Training plan saved");
          }}
        >
          Save training plan
        </button>
        <span role="status">{message}</span>
      </div>
    </section>
  );
}
