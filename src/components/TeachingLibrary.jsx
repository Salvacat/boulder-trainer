import { useMemo } from "react";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Bookmark,
  ChevronRight,
  Clock3,
  Footprints,
  RotateCw,
  MoveUpRight,
  Hand,
  Eye,
  Scale,
  Gauge,
  Route,
  Compass,
  Dumbbell,
  Layers,
  ListPlus,
  Search,
  Star,
  X,
} from "lucide-react";
import CoachingReferences from "./CoachingReferences";
import { INITIAL_DATABASE } from "../data/initialData";
import { MOVEMENT_TOPICS } from "../data/advancedTraining";
import { TRAINING_SESSIONS } from "../data/sessions";
import { SPORTS, practiceConcepts } from "../data/coachingPacks";
import { findTopics } from "../utils/topicSearch";

// A study deepens one concept. Keep the original IDs for logs, favourites and saved plans.
const studies = {
  "body-tension-chains": "opposition",
  ti: "rotation",
  fw: "friction",
  dy: "momentum",
  gr: "holds",
  rr: "projecting",
  rs: "pacing",
};
const getStudy = (id) =>
  MOVEMENT_TOPICS.find((topic) => topic.id === studies[id]);
const concepts = [...INITIAL_DATABASE.concepts, ...practiceConcepts].sort(
  (a, b) => Number(b.id === "cg") - Number(a.id === "cg"),
);
const tabs = ["Concepts", "Exercises", "Sessions"];
const conceptIcons = {
  cg: Scale,
  fw: Footprints,
  fs: Footprints,
  ti: RotateCw,
  fl: Scale,
  gr: Hand,
  rr: Route,
  dy: MoveUpRight,
  rs: Gauge,
  fr: Eye,
  "run-awareness": Footprints,
  "trail-choice": Route,
};
const icons = { Concepts: Compass, Exercises: Dumbbell, Sessions: Layers };

function CatalogCard({ id, kind, title, description, meta, onClick }) {
  const Icon = (kind === "Concepts" && conceptIcons[id]) || icons[kind];
  return (
    <button className="cw-card" onClick={onClick}>
      <span className={"cw-symbol cw-" + kind.toLowerCase()}>
        <Icon size={20} />
      </span>
      <span className="cw-card-copy">
        <small>{meta}</small>
        <strong>{title}</strong>
        <span>{description}</span>
      </span>
      <ChevronRight className="cw-chevron" size={17} />
    </button>
  );
}

export default function TeachingLibrary({
  drills,
  favorites,
  toggleFavorite,
  onAdd,
  sessionItems,
  renderDrill,
  expandDrill,
  onStudy,
  onSession,
  onCatalog,
  draft,
  onOpenPlan,
  onCourses,
  onPathway,
  onCreate,
  state,
  setState,
}) {
  const { query, tab, onlySaved, entry } = state;
  const change = (patch) => setState((previous) => ({ ...previous, ...patch }));
  const sport = state.sport || "Bouldering";
  const items = useMemo(
    () => [
      ...concepts.map((c) => ({
        kind: "Concepts",
        sport: c.sport,
        id: c.id,
        title: c.title,
        description: c.desc,
        meta: c.category,
        study: getStudy(c.id),
        tags: c.tags,
      })),
      ...MOVEMENT_TOPICS.filter(
        (t) => !Object.values(studies).includes(t.id),
      ).map((t) => ({
        kind: "Concepts",
        id: t.id,
        title: t.title,
        description: t.summary,
        meta: t.category,
        study: t,
      })),
      ...drills.map((d) => ({
        kind: "Exercises",
        sport: d.sport,
        id: d.id,
        title: d.title,
        description: d.desc,
        meta: d.focus,
        tags: d.tags,
      })),
      ...TRAINING_SESSIONS.map((s) => ({
        kind: "Sessions",
        sport: s.sport,
        id: s.id,
        title: s.title,
        description: s.description,
        meta: s.minutes + " min · " + s.level,
      })),
    ],
    [drills],
  );
  const words = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const matched = items.filter((item) => {
    if ((item.sport || "Bouldering") !== sport) return false;
    if (item.kind !== tab || (onlySaved && !favorites.includes(item.id)))
      return false;
    const searchText = [
      item.title,
      item.meta,
      item.description,
      ...(item.tags || []),
    ]
      .join(" ")
      .toLowerCase();
    return (
      words.every((word) => searchText.includes(word)) ||
      (item.study && findTopics([item.study], query).length)
    );
  });
  const openExercise = (id, parent = null) => {
    expandDrill(id);
    change({ entry: { kind: "Exercises", id, parent } });
    window.scrollTo(0, 0);
  };
  if (entry?.kind === "Exercises") {
    const drill = drills.find((d) => d.id === entry.id);
    if (drill)
      return (
        <>
          <button
            className="bt-back-button"
            onClick={() => change({ entry: entry.parent })}
          >
            <ArrowLeft size={17} />
            {entry.parent ? "Back to concept" : "Back to library"}
          </button>
          <div className="bt-legacy">{renderDrill(drill)}</div>
        </>
      );
  }
  const concept = entry && concepts.find((c) => c.id === entry.id);
  if (concept) {
    const study = getStudy(concept.id);
    const related = concept.drillIds
      .map((id) => drills.find((d) => d.id === id))
      .filter(Boolean);
    return (
      <>
        <button
          className="bt-back-button"
          onClick={() => change({ entry: null })}
        >
          <ArrowLeft size={17} />
          Back to library
        </button>
        <header className="cw-hero">
          <div className="bt-eyebrow">
            <Compass size={16} />
            {concept.category}
          </div>
          <h1>{concept.title}</h1>
          <p>{concept.desc}</p>
          <div className="cw-actions">
            <button
              className="bt-button bt-primary"
              onClick={() => onAdd(concept, "concept")}
            >
              <ListPlus size={18} />
              {sessionItems.some((i) => i.id === concept.id)
                ? "View in session"
                : "Add to session"}
            </button>
            <button
              className="bt-button bt-secondary"
              aria-pressed={favorites.includes(concept.id)}
              onClick={() => toggleFavorite(concept.id)}
            >
              <Bookmark size={17} />
              {favorites.includes(concept.id) ? "Saved" : "Save concept"}
            </button>
          </div>
        </header>
        {study && (
          <button className="cw-study" onClick={() => onStudy(study.id)}>
            <BookOpen size={22} />
            <span>
              <small>Movement study</small>
              <strong>{study.title}</strong>
            </span>
            <ArrowRight size={18} />
          </button>
        )}
        <h2 className="cw-section-title">Practise this concept</h2>
        <div className="cw-grid">
          {related.map((d) => (
            <CatalogCard
              key={d.id}
              kind="Exercises"
              {...d}
              meta={d.focus}
              description={d.desc}
              onClick={() => openExercise(d.id, entry)}
            />
          ))}
        </div>
      </>
    );
  }
  const suggestion = TRAINING_SESSIONS.find(
    (s) =>
      (s.sport || "Bouldering") === sport &&
      (sport !== "Bouldering" || s.id === "footwork-balance"),
  );
  const next = sessionItems.find((i) => !i.completed);
  return (
    <>
      <header className="cw-hero cw-library-header">
        <div>
          <label className="cw-sport">
            <BookOpen size={16} />
            <select
              aria-label="Library sport"
              value={sport}
              onChange={(e) =>
                change({ sport: e.target.value, query: "", onlySaved: false })
              }
            >
              {SPORTS.map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          </label>
          <h1>Teaching library</h1>
          <label className="cw-search">
            <Search size={20} />
            <input
              aria-label={"Search " + tab.toLowerCase()}
              type="search"
              placeholder={"Search " + tab.toLowerCase() + " by name or focus"}
              value={query}
              onChange={(e) => change({ query: e.target.value })}
            />
            {query && (
              <button
                aria-label="Clear search"
                onClick={() => change({ query: "" })}
              >
                <X size={18} />
              </button>
            )}
          </label>
        </div>
        {(sessionItems.length > 0 || suggestion) && (
          <button
            className="cw-resume"
            onClick={() =>
              sessionItems.length ? onOpenPlan() : onSession(suggestion.id)
            }
          >
            <span className="bt-eyebrow">
              {sessionItems.length ? (
                <ListPlus size={16} />
              ) : (
                <Layers size={16} />
              )}{" "}
              {sessionItems.length ? "Current session" : "Ready to teach"}
            </span>
            <strong>
              {sessionItems.length
                ? draft.name || "Session in progress"
                : suggestion.title}
            </strong>
            <span>
              {sessionItems.length ? (
                next ? (
                  "Next · " + next.title
                ) : (
                  "All activities complete"
                )
              ) : (
                <>
                  <Clock3 size={14} />
                  {suggestion.minutes} min · {suggestion.drillIds.length}{" "}
                  exercises
                </>
              )}
            </span>
            <ArrowRight size={17} className="cw-resume-arrow" />
          </button>
        )}
      </header>
      <div className="cw-tabs" aria-label="Library collections">
        {tabs.map((name) => {
          const Icon = icons[name];
          return (
            <button
              key={name}
              aria-pressed={tab === name}
              onClick={() => change({ tab: name, onlySaved: false })}
            >
              <Icon size={18} />
              {name}
            </button>
          );
        })}
      </div>
      <div className="cw-list-title">
        <h2>
          {tab} <small>{matched.length}</small>
        </h2>
        {tab !== "Sessions" && (
          <button
            className="cw-quiet"
            aria-pressed={onlySaved}
            onClick={() => change({ onlySaved: !onlySaved })}
          >
            <Star size={16} /> Saved
          </button>
        )}
        {tab === "Sessions" && (
          <button className="cw-quiet" onClick={onCatalog}>
            Saved plans <ArrowRight size={15} />
          </button>
        )}
      </div>
      {tab === "Sessions" && (
        <div className="cw-inline">
          {sport === "Bouldering" && (
            <>
              <button onClick={onCourses}>
                Gym courses <ChevronRight size={15} />
              </button>
              <button onClick={onPathway}>
                Teaching levels <ChevronRight size={15} />
              </button>
            </>
          )}
        </div>
      )}
      {tab === "Exercises" && (
        <button className="cw-inline-link" onClick={onCreate}>
          <ListPlus size={17} /> Create exercise
        </button>
      )}
      <div className="cw-grid">
        {matched.map((item) => (
          <CatalogCard
            key={item.id}
            {...item}
            onClick={() => {
              if (item.kind === "Sessions") onSession(item.id);
              else if (item.kind === "Exercises") openExercise(item.id);
              else if (concepts.some((c) => c.id === item.id)) {
                change({ entry: { kind: item.kind, id: item.id } });
                window.scrollTo(0, 0);
              } else onStudy(item.id);
            }}
          />
        ))}
      </div>
      {!matched.length && (
        <div className="cw-empty">
          <Search size={22} />
          <h3>{onlySaved ? "No saved matches" : "No matches"}</h3>
          <button
            className="cw-inline-link"
            onClick={() => change({ query: "", onlySaved: false })}
          >
            Show all {tab.toLowerCase()}
          </button>
        </div>
      )}
      <CoachingReferences />
    </>
  );
}
