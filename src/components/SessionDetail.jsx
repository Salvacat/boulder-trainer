import { ArrowLeft, Clock3, Layers } from "lucide-react";
import { LessonGuide } from "./CoachingPathway";
import BodyTensionSession from "./BodyTensionSession";
export default function SessionDetail({
  session,
  drills,
  renderDrill,
  onBack,
  onAdd,
  onTime,
  onUseBlocks,
}) {
  const outline = (
    <section className="cw-panel">
      <h3>
        <Clock3 size={18} /> Session outline
      </h3>
      <ol className="cw-outline">
        {session.blocks.map((b, i) => (
          <li key={i}>
            <span>{b.title}</span>
            <strong>{b.minutes} min</strong>
          </li>
        ))}
      </ol>
      <button className="bt-button bt-primary" onClick={onUseBlocks}>
        Use this timed outline
      </button>
    </section>
  );
  return (
    <div className="bt-page">
      <button className="bt-back-button" onClick={onBack}>
        <ArrowLeft size={18} />
        Back to library
      </button>
      <div className="bt-legacy bt-session-detail">
        {session.id === "body-tension" ? (
          <>
            <BodyTensionSession
              renderDrill={renderDrill}
              onAddSession={onAdd}
              onStartTimer={onTime}
            />
            {outline}
          </>
        ) : (
          <>
            <div className="bt-detail-heading">
              <p className="bt-eyebrow">
                {session.category} · {session.level}
              </p>
              <h1>{session.title}</h1>
              <p>{session.description}</p>
              <div className="bt-session-meta">
                <span>
                  <Clock3 size={16} />
                  {session.minutes} min suggested
                </span>
                <span>
                  <Layers size={16} />
                  {drills.length} drills
                </span>
              </div>
              <div className="bt-card-actions">
                <button className="bt-button bt-primary" onClick={onAdd}>
                  Add exercises to plan
                </button>
                <button className="bt-button bt-secondary" onClick={onTime}>
                  Time this session
                </button>
              </div>
              <p className="bt-footnote">
                Block timings are suggestions. Adjust them before you start.
              </p>
            </div>
            {outline}
            {session.coaching && <LessonGuide lesson={session.coaching} />}
            <div className="bt-detail-drills">{drills.map(renderDrill)}</div>
          </>
        )}
      </div>
    </div>
  );
}
