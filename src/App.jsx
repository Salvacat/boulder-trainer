import React, { useState, useMemo, useEffect, lazy, Suspense } from "react";
import {
  ChevronRight,
  ChevronDown,
  Map,
  Target,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  Play,
  Star,
  Plus,
  Timer,
  Edit3,
  Users,
  QrCode,
  Cloud,
  ShoppingBag,
  Sparkles,
} from "lucide-react";

import { INITIAL_DATABASE } from "./data/initialData";
import MovementAtlas from "./components/MovementAtlas";
import PracticeLog from "./components/PracticeLog";
import {
  PRACTICE_LOG_KEY,
  cleanPracticeEntries,
  mergePracticeEntries,
} from "./utils/practiceLog.js";
import CoachingPathway from "./components/CoachingPathway";
import DrillResources from "./components/DrillResources";
import DemonstrationVisual from "./components/DemonstrationVisual";
import RouteDrawer from "./components/RouteDrawer";
import DrillTimerModal from "./components/DrillTimerModal";
import AppShell from "./components/AppShell";
import SessionLibrary from "./components/SessionLibrary";
import SessionDetail from "./components/SessionDetail";
import TimerHome from "./components/TimerHome";
import { modeConfig } from "./data/timerModes";
import {
  TRAINING_SESSIONS,
  sessionTimerConfig,
  appendSessionItems,
} from "./data/sessions";
import {
  normalizeConfig,
  buildPhases,
  readStorage,
  writeStorage,
} from "./utils/workoutTimer";
import SessionPlan from "./components/SessionPlan";
import { practiceExercises } from "./data/coachingPacks";
import Clients from "./components/Clients";
import TeachingLibrary from "./components/TeachingLibrary";
import { localDate } from "./utils/practiceLog";
import QuickAddDrillModal from "./components/QuickAddDrillModal";
const FeedbackQrModal = lazy(() => import("./components/FeedbackQrModal"));
import SyncModal from "./components/SyncModal";

const Card = ({ children, className = "" }) => (
  <div
    className={`bt-legacy-card bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden ${className}`}
  >
    {children}
  </div>
);

export default function TrainerApp() {
  // Navigation & UI States
  const [activeTab, setActiveTab] = useState("library");
  const [libraryView, setLibraryView] = useState("home");
  const [selectedTopicId, setSelectedTopicId] = useState(null);
  const [practiceEntries, setPracticeEntries] = useState(() =>
    cleanPracticeEntries(readStorage(PRACTICE_LOG_KEY, [])),
  );
  const updatePracticeEntries = (next) => {
    const value = cleanPracticeEntries(
      typeof next === "function" ? next(practiceEntries) : next,
    );
    if (!writeStorage(PRACTICE_LOG_KEY, value)) return false;
    setPracticeEntries(value);
    return true;
  };
  const [coachView, setCoachView] = useState("students");
  const [selectedClient, setSelectedClient] = useState(null);
  const [catalog, setCatalog] = useState({
    query: "",
    tab: "Concepts",
    onlySaved: false,
    entry: null,
  });
  const freshDraft = () => ({
    available: 60,
    clientId: "",
    assignmentId: null,
    name: "",
    date: localDate(),
  });
  const [draft, setDraft] = useState(() => ({
    ...freshDraft(),
    ...readStorage("boulder_session_details", {}),
  }));
  useEffect(() => {
    writeStorage("boulder_session_details", draft);
  }, [draft]);
  const changeDraft = (patch) => setDraft((d) => ({ ...d, ...patch }));
  const schedule = () => {
    if (
      !students.some((c) => c.id === draft.clientId) ||
      !sessionItems.length ||
      !draft.name.trim()
    )
      return false;
    const id = draft.assignmentId || crypto.randomUUID();
    const snapshot = {
      id,
      name: draft.name.trim(),
      date: draft.date,
      available: draft.available,
      items: sessionItems.map((item) => ({ ...item })),
    };
    setStudents((all) =>
      all.map((c) =>
        c.id === draft.clientId
          ? {
              ...c,
              sessions: [
                ...(c.sessions || []).filter((s) => s.id !== id),
                snapshot,
              ],
            }
          : c,
      ),
    );
    changeDraft({ assignmentId: id });
    return true;
  };
  const [selectedSessionId, setSelectedSessionId] = useState(null);
  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
  }, [activeTab, libraryView, selectedSessionId, selectedTopicId]);
  const [sessionBookmarks, setSessionBookmarks] = useState(() =>
    readStorage("boulder_session_bookmarks", []),
  );
  useEffect(() => {
    localStorage.setItem(
      "boulder_session_bookmarks",
      JSON.stringify(sessionBookmarks),
    );
  }, [sessionBookmarks]);

  // Accordion States
  const [expandedCourse, setExpandedCourse] = useState("c1");
  const [expandedDay, setExpandedDay] = useState(1);
  const [expandedDrills, setExpandedDrills] = useState({});

  // Persistent States (localStorage)
  const [customDrills, setCustomDrills] = useState(() => {
    try {
      const saved = localStorage.getItem("boulder_custom_drills");
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [favorites, setFavorites] = useState(() => {
    try {
      const saved = localStorage.getItem("boulder_favorites");
      return saved ? JSON.parse(saved) : [];
    } catch {
      return ["d1", "d3", "cg"];
    }
  });

  const [sessionItems, setSessionItems] = useState(() => {
    try {
      const saved = localStorage.getItem("boulder_current_session");
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [savedTemplates, setSavedTemplates] = useState(() => {
    try {
      const saved = localStorage.getItem("boulder_saved_templates");
      return saved
        ? JSON.parse(saved)
        : [
            {
              name: "Day 1 Core Drills",
              items: [
                {
                  id: "d1",
                  title: "Silent Feet (Ninja Feet)",
                  type: "drill",
                  focus: "Precision Footwork",
                  timerSeconds: null,
                },
                {
                  id: "d3",
                  title: "The Hover Hand (3-Second Rule)",
                  type: "drill",
                  focus: "Balance & CoG",
                  timerSeconds: 3,
                },
              ],
            },
          ];
    } catch {
      return [];
    }
  });

  const [students, setStudents] = useState(() => {
    try {
      const saved = localStorage.getItem("boulder_students");
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [customMediaUrls, setCustomMediaUrls] = useState(() => {
    try {
      const saved = localStorage.getItem("boulder_custom_media");
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });

  // Modal Dialog States
  const [isRouteDrawerOpen, setIsRouteDrawerOpen] = useState(false);
  const [activeTimerConfig, setActiveTimerConfig] = useState(() => {
    if (!location.hash.startsWith("#timer=")) return null;
    try {
      const shared = JSON.parse(decodeURIComponent(location.hash.slice(7)));
      const config = normalizeConfig(shared.config);
      buildPhases(config);
      return {
        title:
          typeof shared.title === "string" ? shared.title : "Shared workout",
        config,
      };
    } catch {
      return null;
    }
  });
  useEffect(() => {
    if (activeTimerConfig?.config && location.hash.startsWith("#timer=")) {
      // Import once so a later refresh can resume a saved workout normally.
      history.replaceState(null, "", location.pathname + location.search);
    }
  }, [activeTimerConfig]);
  const [isSessionDrawerOpen, setIsSessionDrawerOpen] = useState(false);
  const [isQuickAddOpen, setIsQuickAddOpen] = useState(false);
  const [isFeedbackQrOpen, setIsFeedbackQrOpen] = useState(false);
  const [isSyncModalOpen, setIsSyncModalOpen] = useState(false);

  // Sync to localStorage
  useEffect(() => {
    localStorage.setItem("boulder_custom_drills", JSON.stringify(customDrills));
  }, [customDrills]);

  useEffect(() => {
    localStorage.setItem("boulder_favorites", JSON.stringify(favorites));
  }, [favorites]);

  useEffect(() => {
    localStorage.setItem(
      "boulder_current_session",
      JSON.stringify(sessionItems),
    );
  }, [sessionItems]);

  useEffect(() => {
    localStorage.setItem(
      "boulder_saved_templates",
      JSON.stringify(savedTemplates),
    );
  }, [savedTemplates]);

  useEffect(() => {
    localStorage.setItem("boulder_students", JSON.stringify(students));
  }, [students]);

  useEffect(() => {
    localStorage.setItem(
      "boulder_custom_media",
      JSON.stringify(customMediaUrls),
    );
  }, [customMediaUrls]);

  // Merge default + custom drills
  const allDrills = useMemo(() => {
    return [...customDrills, ...INITIAL_DATABASE.drills, ...practiceExercises];
  }, [customDrills]);

  // --- FAVORITES TOGGLE ---
  const toggleFavorite = (id) => {
    setFavorites((prev) =>
      prev.includes(id) ? prev.filter((f) => f !== id) : [...prev, id],
    );
  };

  // --- SESSION BUILDER ACTIONS ---
  const addToSession = (item, type = "drill") => {
    if (sessionItems.some((i) => i.id === item.id)) {
      setIsSessionDrawerOpen(true);
      return;
    }
    const newItem = {
      id: item.id,
      title: item.title,
      type,
      category: item.category,
      focus: item.focus,
      timerSeconds: item.timerSeconds,
      tags: item.tags,
      completed: false,
    };
    setSessionItems((prev) => [...prev, newItem]);
    setIsSessionDrawerOpen(true);
  };

  const removeFromSession = (id) => {
    setSessionItems((prev) => prev.filter((i) => i.id !== id));
  };

  const toggleSessionItemComplete = (id) => {
    setSessionItems((prev) =>
      prev.map((i) => (i.id === id ? { ...i, completed: !i.completed } : i)),
    );
  };

  const clearSession = () => {
    if (
      !window.confirm(
        "Clear the current session draft? Saved plans and client sessions are kept.",
      )
    )
      return;
    setSessionItems([]);
    setDraft(freshDraft());
  };

  const saveSessionTemplate = (name) => {
    if (
      savedTemplates.some((t) => t.name === name) &&
      !window.confirm("Replace the saved plan with this name?")
    )
      return false;
    const newTmpl = { name, available: draft.available, items: sessionItems };
    setSavedTemplates((prev) => [
      ...prev.filter((t) => t.name !== name),
      newTmpl,
    ]);
    return true;
  };

  const loadSessionTemplate = (tmpl, clientId = "") => {
    if (
      sessionItems.length &&
      !window.confirm("Replace the current session draft with this plan?")
    )
      return false;
    setDraft({
      ...freshDraft(),
      available: tmpl.available || 60,
      name: tmpl.name,
      clientId,
      assignmentId: clientId ? tmpl.id : null,
      date: tmpl.date || localDate(),
    });
    setSessionItems(
      tmpl.items.map((i) => ({
        ...i,
        completed: clientId ? Boolean(i.completed) : false,
      })),
    );
    return true;
  };

  const deleteSessionTemplate = (name) => {
    if (!window.confirm("Delete this saved plan?")) return;
    setSavedTemplates((prev) => prev.filter((t) => t.name !== name));
  };

  const toggleDrill = (id) => {
    setExpandedDrills((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleUpdateMediaUrl = (drillId, url) => {
    setCustomMediaUrls((prev) => ({ ...prev, [drillId]: url }));
  };

  // --- SEARCH & FILTER LOGIC ---
  const navigate = (tab) => {
    if (tab === "library") {
      setLibraryView("home");
      setCatalog((c) => ({ ...c, entry: null }));
    }
    if (tab === "coach") {
      setCoachView("students");
      setSelectedClient(null);
    }
    setActiveTab(tab);
    setSelectedSessionId(null);
    setActiveTimerConfig(null);
  };
  const renderDrillCard = (d) => {
    const isExpanded = expandedDrills[d.id];
    const isFav = favorites.includes(d.id);
    const inSession = sessionItems.some((i) => i.id === d.id);
    const customMedia = customMediaUrls[d.id];

    return (
      <Card
        key={d.id}
        className="border-l-4 border-l-blue-500 mb-3.5 transition-all"
      >
        {/* Card Header & Controls */}
        <div className="p-3 sm:p-4 hover:bg-slate-50 transition-colors">
          <div className="flex items-start justify-between gap-2">
            <button
              onClick={() => toggleDrill(d.id)}
              className="text-left flex-1 min-w-0"
            >
              <div className="flex items-center gap-2">
                <h3 className="font-bold text-base text-slate-800 leading-tight">
                  {d.title}
                </h3>
                {d.isCustom && (
                  <span className="text-[10px] bg-purple-100 text-purple-700 px-1.5 py-0.5 rounded font-bold uppercase">
                    Custom
                  </span>
                )}
              </div>
              <span className="inline-block bg-blue-50 text-blue-700 font-semibold text-[11px] px-2 py-0.5 rounded mt-1.5 mb-1">
                Focus: {d.focus}
              </span>
              <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                {d.desc}
              </p>
            </button>

            {/* Quick Actions (Favorite & Add to Session) */}
            <div className="flex items-center gap-1 shrink-0">
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  toggleFavorite(d.id);
                }}
                className={`p-1.5 rounded-lg transition-colors ${isFav ? "text-amber-500 bg-amber-50" : "text-slate-300 hover:text-slate-500"}`}
                title={isFav ? "Remove Favorite" : "Favorite Drill"}
              >
                <Star size={16} fill={isFav ? "currentColor" : "none"} />
              </button>

              <button
                onClick={(e) => {
                  e.stopPropagation();
                  addToSession(d, "drill");
                }}
                className={`p-1.5 rounded-lg transition-colors ${inSession ? "text-emerald-700 bg-emerald-100" : "text-slate-500 hover:bg-slate-200"}`}
                title="Add to Daily Session Plan"
              >
                <Plus size={16} />
              </button>

              <button
                onClick={() => toggleDrill(d.id)}
                aria-label={
                  isExpanded
                    ? "Collapse exercise details"
                    : "Expand exercise details"
                }
                className="text-blue-500 bg-blue-50 p-1.5 rounded-full hover:bg-blue-100 ml-0.5"
              >
                {isExpanded ? (
                  <ChevronDown size={16} />
                ) : (
                  <ChevronRight size={16} />
                )}
              </button>
            </div>
          </div>

          {/* Tag Pills */}
          {d.tags && d.tags.length > 0 && (
            <div className="flex flex-wrap gap-1 mt-2">
              {d.tags.map((t) => (
                <button
                  key={t}
                  onClick={(e) => {
                    e.stopPropagation();
                    setCatalog({
                      sport: d.sport,
                      tab: "Exercises",
                      query: t,
                      onlySaved: false,
                      entry: null,
                    });
                    setActiveTab("library");
                    setLibraryView("home");
                  }}
                  className="text-[10px] bg-slate-100 text-slate-500 hover:bg-slate-200 px-2 py-0.5 rounded"
                >
                  {t}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Expanded View with Timer & Visuals */}
        {isExpanded && (
          <div className="px-4 pb-4 pt-2 border-t border-slate-100 bg-white space-y-3.5">
            {/* Action Bar (Floor Timer Trigger) */}
            <div className="flex items-center justify-between gap-2 p-2 bg-slate-50 rounded-lg border border-slate-200">
              <div className="flex items-center gap-1.5 text-xs text-slate-700 font-medium">
                <Timer size={16} className="text-emerald-600" />
                <span>
                  {d.timerSeconds
                    ? `${d.timerSeconds}-Second Drill Timer`
                    : "Floor Stopwatch / Interval Timer"}
                </span>
              </div>
              <button
                onClick={() =>
                  setActiveTimerConfig({
                    config: {
                      ...modeConfig("countdown"),
                      duration: d.timerSeconds || 180,
                      intro: 0,
                    },
                    title: d.title,
                  })
                }
                className="px-3 py-1 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-bold flex items-center gap-1 shadow-sm"
              >
                <Play size={12} /> Start Timer
              </button>
            </div>

            {/* Visual & Media Demonstration (Looping GIF / Animated SVG) */}
            <div>
              <h4 className="font-semibold text-slate-800 text-xs flex items-center gap-1.5 mb-1">
                <Sparkles size={14} className="text-amber-500" /> Movement
                Demonstration
              </h4>
              <DrillResources drill={d} />
              <DemonstrationVisual
                visualType={d.visualType}
                customMediaUrl={customMedia}
                onUpdateMediaUrl={(url) => handleUpdateMediaUrl(d.id, url)}
              />
            </div>

            {/* Environment Setup */}
            {d.setup && (
              <div>
                <h4 className="font-semibold text-slate-800 flex items-center gap-1.5 text-xs mb-1">
                  <Map size={14} className="text-slate-500" /> Environment Setup
                </h4>
                <p className="text-xs text-slate-600 pl-4">{d.setup}</p>
              </div>
            )}

            {/* Execution Steps */}
            {d.execution && (
              <div>
                <h4 className="font-semibold text-slate-800 flex items-center gap-1.5 text-xs mb-1">
                  <CheckCircle2 size={14} className="text-emerald-500" />{" "}
                  Execution Steps
                </h4>
                <ol className="list-decimal list-outside pl-4 space-y-1">
                  {d.execution.map((step, idx) => (
                    <li key={idx} className="text-xs text-slate-600 pl-1">
                      {step}
                    </li>
                  ))}
                </ol>
              </div>
            )}

            {/* Common Mistakes */}
            {d.mistakes && (
              <div>
                <h4 className="font-semibold text-slate-800 flex items-center gap-1.5 text-xs mb-1">
                  <XCircle size={14} className="text-red-500" /> Common Mistakes
                  to Watch For
                </h4>
                <ul className="list-disc list-outside pl-4 space-y-1">
                  {d.mistakes.map((mistake, idx) => (
                    <li key={idx} className="text-xs text-slate-600 pl-1">
                      {mistake}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}
      </Card>
    );
  };

  const addPracticeBlock = (ids) => {
    setSessionItems((current) =>
      appendSessionItems(
        current,
        ids.map((id) => allDrills.find((d) => d.id === id)).filter(Boolean),
      ),
    );
    setIsSessionDrawerOpen(true);
  };
  const exploreAtlas = (id = null) => {
    setSelectedTopicId(id);
    setLibraryView(id ? "atlas" : "home");
    setActiveTab("library");
  };
  const renderAtlas = () => (
    <MovementAtlas
      selectedId={selectedTopicId}
      onSelect={(id) => {
        setSelectedTopicId(id);
        if (!id) setLibraryView("home");
      }}
      entries={practiceEntries}
      onUpdateEntries={updatePracticeEntries}
      onBackup={() => setIsSyncModalOpen(true)}
      renderDrill={(id) => {
        const drill = allDrills.find((d) => d.id === id);
        return drill ? renderDrillCard(drill) : null;
      }}
      onBuild={addPracticeBlock}
      onOpenLesson={(id) => {
        setSelectedSessionId(id);
        setActiveTab("sessions");
      }}
      onShowCourse={(id) => {
        setExpandedCourse(id);
        setLibraryView("courses");
      }}
    />
  );

  const renderPathway = () => (
    <CoachingPathway
      onExplore={() => exploreAtlas()}
      onOpenLesson={(id) => {
        setSelectedSessionId(id);
        setActiveTab("sessions");
      }}
      onAddLesson={(ids) => {
        setSessionItems((current) =>
          appendSessionItems(
            current,
            ids.map((id) => allDrills.find((d) => d.id === id)).filter(Boolean),
          ),
        );
        setIsSessionDrawerOpen(true);
      }}
      onShowCourse={(id) => {
        setExpandedCourse(id);
        setLibraryView("courses");
        setActiveTab("library");
      }}
    />
  );

  // --- RENDER COURSES TAB ---
  const renderCourses = () => (
    <div className="p-4 space-y-4 pb-28 max-w-md mx-auto">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold text-slate-800">
          Gym course foundation
        </h2>
        <span className="text-xs text-slate-500">Bouldering Progression</span>
      </div>

      <p className="text-xs text-slate-500">
        Original gym-provided course outline retained from your source material.
        Local grade numbers belong to that outline; teaching levels are separate
        trainer adaptations.
      </p>
      {INITIAL_DATABASE.courses.map((course) => (
        <Card key={course.id} className="overflow-visible">
          <button
            className="w-full text-left p-4 flex justify-between items-center bg-white hover:bg-slate-50 transition-colors"
            onClick={() =>
              setExpandedCourse(expandedCourse === course.id ? null : course.id)
            }
          >
            <div>
              <h3 className="font-bold text-base text-slate-800">
                {course.title}
              </h3>
              <p className="text-xs text-slate-500">{course.level}</p>
            </div>
            {expandedCourse === course.id ? (
              <ChevronDown size={18} />
            ) : (
              <ChevronRight size={18} />
            )}
          </button>

          {expandedCourse === course.id && (
            <div className="p-4 border-t border-slate-100 bg-slate-50 space-y-4">
              <div className="grid grid-cols-1 gap-3">
                <div className="bg-white p-3 rounded-lg shadow-sm border border-slate-100">
                  <h4 className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1 flex items-center gap-1">
                    <AlertTriangle size={13} /> Prerequisites
                  </h4>
                  <p className="text-xs text-slate-700 leading-relaxed">
                    {course.prerequisites}
                  </p>
                </div>
                <div className="bg-white p-3 rounded-lg shadow-sm border border-slate-100">
                  <h4 className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1 flex items-center gap-1">
                    <Target size={13} /> Target Audience
                  </h4>
                  <p className="text-xs text-slate-700 leading-relaxed">
                    {course.target}
                  </p>
                </div>
              </div>

              {course.days && (
                <div className="mt-3 space-y-2">
                  <h4 className="font-bold text-slate-800 flex items-center gap-1.5 text-xs mb-2">
                    <Map size={15} className="text-emerald-600" /> 4-Week Lesson
                    Plans
                  </h4>
                  {course.days.map((day) => (
                    <div
                      key={day.day}
                      className="bg-white border border-slate-200 rounded-lg overflow-hidden"
                    >
                      <button
                        className="w-full text-left px-3.5 py-2.5 flex justify-between items-center hover:bg-slate-50 text-xs font-semibold text-slate-700"
                        onClick={() =>
                          setExpandedDay(
                            expandedDay === day.day ? null : day.day,
                          )
                        }
                      >
                        <span>
                          Day {day.day}: {day.title}
                        </span>
                        {expandedDay === day.day ? (
                          <ChevronDown size={14} />
                        ) : (
                          <ChevronRight size={14} />
                        )}
                      </button>
                      {expandedDay === day.day && (
                        <div className="px-3.5 pb-3 pt-1 border-t border-slate-100">
                          <ul className="space-y-2 mt-1">
                            {day.activities.map((act, i) => {
                              const [boldPart, rest] = act.includes(":")
                                ? act.split(":")
                                : [act, ""];
                              return (
                                <li
                                  key={i}
                                  className="text-xs text-slate-600 flex items-start gap-2 leading-relaxed"
                                >
                                  <span className="mt-1 w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0"></span>
                                  <span>
                                    {rest ? (
                                      <>
                                        <strong className="text-slate-800 font-semibold">
                                          {boldPart}:
                                        </strong>
                                        {rest}
                                      </>
                                    ) : (
                                      boldPart
                                    )}
                                  </span>
                                </li>
                              );
                            })}
                          </ul>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}

              {course.topics && (
                <div className="mt-3">
                  <h4 className="font-bold text-slate-800 text-xs mb-2">
                    Curriculum Topics
                  </h4>
                  <ul className="grid gap-1.5">
                    {course.topics.map((topic, i) => (
                      <li
                        key={i}
                        className="bg-white p-2.5 rounded shadow-sm text-xs text-slate-700 flex items-start gap-2 border border-slate-100"
                      >
                        <span className="mt-1 w-1.5 h-1.5 rounded-full bg-blue-500 shrink-0"></span>
                        {topic}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}
        </Card>
      ))}
    </div>
  );

  // --- RENDER CONCEPTS TAB ---
  const renderTools = () => (
    <div className="p-4 pb-28 max-w-md mx-auto space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold text-slate-800">On the gym floor</h2>
        <span className="text-xs text-slate-500">Coach Toolkit</span>
      </div>

      <div className="grid grid-cols-1 gap-3">
        {/* Tool 1: Interactive Route Drawer */}
        <Card className="p-4 hover:shadow-md transition-shadow">
          <div className="flex items-start justify-between">
            <div className="flex items-start gap-3">
              <div className="p-2.5 bg-emerald-50 text-emerald-600 rounded-xl">
                <Edit3 size={24} />
              </div>
              <div>
                <h3 className="font-bold text-sm text-slate-800">
                  Route Drawer (Chalkboard)
                </h3>
                <p className="text-xs text-slate-500 mt-0.5 leading-relaxed">
                  Snap a photo of the boulder wall on your phone, then draw
                  colored beta lines, arrows, and hold numbers to explain
                  routes.
                </p>
              </div>
            </div>
          </div>
          <button
            onClick={() => setIsRouteDrawerOpen(true)}
            className="w-full mt-3 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 shadow-sm"
          >
            <Play size={14} /> Open Route Drawer
          </button>
        </Card>

        {/* Tool 3: Custom Daily Session Cart */}
        <Card className="p-4 hover:shadow-md transition-shadow">
          <div className="flex items-start gap-3">
            <div className="p-2.5 bg-purple-50 text-purple-600 rounded-xl">
              <ShoppingBag size={24} />
            </div>
            <div>
              <h3 className="font-bold text-sm text-slate-800">
                Custom Session Builder
              </h3>
              <p className="text-xs text-slate-500 mt-0.5 leading-relaxed">
                Build a plan, change the drill order, start timers and check off
                progress.
              </p>
            </div>
          </div>
          <button
            onClick={() => setIsSessionDrawerOpen(true)}
            className="w-full mt-3 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 shadow-sm"
          >
            View Active Session ({sessionItems.length} items)
          </button>
        </Card>

        {/* Tool 4: Student Feedback QR Code */}
        <Card className="p-4 hover:shadow-md transition-shadow">
          <div className="flex items-start gap-3">
            <div className="p-2.5 bg-amber-50 text-amber-600 rounded-xl">
              <QrCode size={24} />
            </div>
            <div>
              <h3 className="font-bold text-sm text-slate-800">
                Course Feedback QR Code
              </h3>
              <p className="text-xs text-slate-500 mt-0.5 leading-relaxed">
                Generate a full-screen QR code on your phone for students to
                scan with their cameras at the end of Day 4.
              </p>
            </div>
          </div>
          <button
            onClick={() => setIsFeedbackQrOpen(true)}
            className="w-full mt-3 py-2 bg-amber-600 hover:bg-amber-700 text-white rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 shadow-sm"
          >
            Show Feedback QR
          </button>
        </Card>

        {/* Tool 5: Multi-Trainer Cloud Sync & Backup */}
        <Card className="p-4 hover:shadow-md transition-shadow">
          <div className="flex items-start gap-3">
            <div className="p-2.5 bg-slate-100 text-slate-700 rounded-xl">
              <Cloud size={24} />
            </div>
            <div>
              <h3 className="font-bold text-sm text-slate-800">
                Trainer Sync & Backup
              </h3>
              <p className="text-xs text-slate-500 mt-0.5 leading-relaxed">
                Back up your drills, students and saved plans, or import a
                trainer backup.
              </p>
            </div>
          </div>
          <button
            onClick={() => setIsSyncModalOpen(true)}
            className="w-full mt-3 py-2 bg-slate-800 hover:bg-slate-700 text-white rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 shadow-sm"
          >
            Sync / Export Data
          </button>
        </Card>
      </div>
    </div>
  );

  const selectedSession = TRAINING_SESSIONS.find(
    (s) => s.id === selectedSessionId,
  );
  const selectedDrills = selectedSession
    ? selectedSession.drillIds
        .map((id) => allDrills.find((d) => d.id === id))
        .filter(Boolean)
    : [];
  const openTimer = (config) => {
    setActiveTimerConfig(config);
    setActiveTab("timer");
  };
  return (
    <AppShell
      active={activeTab === "sessions" ? "library" : activeTab}
      onNavigate={navigate}
      planCount={sessionItems.length}
      onOpenPlan={() => setIsSessionDrawerOpen(true)}
    >
      {activeTab === "sessions" &&
        (selectedSession ? (
          <SessionDetail
            session={selectedSession}
            drills={selectedDrills}
            renderDrill={renderDrillCard}
            onBack={() => {
              setSelectedSessionId(null);
              setActiveTab("library");
              setLibraryView("home");
            }}
            onAdd={() => {
              setSessionItems((items) =>
                appendSessionItems(items, selectedDrills),
              );
              setIsSessionDrawerOpen(true);
            }}
            onUseBlocks={() => {
              const blocks = selectedSession.blocks.map((block, index) => ({
                id: selectedSession.id + "-block-" + index,
                type: "activity",
                title: block.title,
                minutes: block.minutes,
                focus: selectedSession.title,
                completed: false,
              }));
              if (
                sessionItems.length &&
                !window.confirm(
                  "Replace the current draft with this session outline?",
                )
              )
                return;
              setSessionItems(blocks);
              changeDraft({
                available: selectedSession.minutes,
                name: selectedSession.title,
                assignmentId: null,
              });
              setIsSessionDrawerOpen(true);
            }}
            onTime={() =>
              openTimer({
                title: selectedSession.title,
                config: sessionTimerConfig(selectedSession),
              })
            }
          />
        ) : (
          <SessionLibrary
            initialFilter="saved"
            onBack={() => {
              setActiveTab("library");
              setLibraryView("home");
            }}
            onTeaching={() => {
              setActiveTab("library");
              setLibraryView("pathway");
            }}
            templates={savedTemplates}
            bookmarks={sessionBookmarks}
            onBookmark={(id) =>
              setSessionBookmarks((items) =>
                items.includes(id)
                  ? items.filter((x) => x !== id)
                  : [...items, id],
              )
            }
            onSelect={setSelectedSessionId}
            onLoadTemplate={(template) => {
              if (loadSessionTemplate(template)) setIsSessionDrawerOpen(true);
            }}
            onBuild={() => {
              navigate("library");
              setCatalog((c) => ({
                ...c,
                tab: "Exercises",
                query: "",
                onlySaved: false,
                entry: null,
              }));
            }}
            planCount={sessionItems.length}
            onOpenPlan={() => setIsSessionDrawerOpen(true)}
          />
        ))}
      {activeTab === "library" && (
        <div className="bt-page">
          {libraryView === "home" && (
            <TeachingLibrary
              drills={allDrills}
              favorites={favorites}
              toggleFavorite={toggleFavorite}
              draft={draft}
              onOpenPlan={() => setIsSessionDrawerOpen(true)}
              onAdd={addToSession}
              sessionItems={sessionItems}
              renderDrill={renderDrillCard}
              expandDrill={(id) => setExpandedDrills({ [id]: true })}
              onStudy={exploreAtlas}
              onSession={(id) => {
                setSelectedSessionId(id);
                setActiveTab("sessions");
              }}
              onCatalog={() => {
                setSelectedSessionId(null);
                setActiveTab("sessions");
              }}
              onCourses={() => setLibraryView("courses")}
              onPathway={() => setLibraryView("pathway")}
              onCreate={() => setIsQuickAddOpen(true)}
              state={catalog}
              setState={setCatalog}
            />
          )}
          {libraryView === "atlas" && renderAtlas()}
          {["courses", "pathway"].includes(libraryView) && (
            <>
              <button
                className="bt-back-button"
                onClick={() => setLibraryView("home")}
              >
                ‹ Back to library
              </button>
              <div className="bt-legacy">
                {libraryView === "courses" ? renderCourses() : renderPathway()}
              </div>
            </>
          )}
        </div>
      )}
      {activeTab === "timer" &&
        (activeTimerConfig ? (
          <DrillTimerModal
            key={
              activeTimerConfig.config
                ? JSON.stringify(activeTimerConfig.config)
                : activeTimerConfig.title
            }
            embedded
            initialSeconds={activeTimerConfig.seconds}
            drillTitle={activeTimerConfig.title}
            initialConfig={activeTimerConfig.config}
            initialTab={activeTimerConfig.initialTab}
            onClose={() => setActiveTimerConfig(null)}
          />
        ) : (
          <TimerHome onOpen={openTimer} />
        ))}
      {activeTab === "coach" && (
        <div className="bt-page">
          {(!selectedClient || coachView !== "students") && (
            <header className="cw-hero">
              <div className="bt-eyebrow">
                <Users size={16} /> Coaching workspace
              </div>
              <h1>Clients</h1>
              <p>Session plans, observations and goals on this device.</p>
            </header>
          )}
          {(!selectedClient || coachView !== "students") && (
            <div className="cw-tabs">
              {[
                ["students", "Clients"],
                ["log", "Practice log"],
                ["tools", "Tools & backup"],
              ].map(([id, label]) => (
                <button
                  key={id}
                  aria-pressed={coachView === id}
                  onClick={() => setCoachView(id)}
                >
                  {label}
                </button>
              ))}
            </div>
          )}
          <div className={coachView === "students" ? "" : "bt-legacy"}>
            {coachView === "log" ? (
              <PracticeLog
                entries={practiceEntries}
                onChange={updatePracticeEntries}
                onOpenTopic={exploreAtlas}
                onBackup={() => setIsSyncModalOpen(true)}
              />
            ) : coachView === "students" ? (
              <Clients
                clients={students}
                setClients={setStudents}
                selected={selectedClient}
                onSelect={setSelectedClient}
                onOpenPlan={() => {
                  if (
                    draft.clientId &&
                    draft.clientId !== selectedClient &&
                    sessionItems.length &&
                    !window.confirm(
                      "Use the current draft for this client? The original scheduled session will be kept.",
                    )
                  )
                    return;
                  if (draft.clientId !== selectedClient)
                    changeDraft({
                      clientId: selectedClient,
                      assignmentId: null,
                    });
                  const sport =
                    students.find((c) => c.id === selectedClient)?.sport ||
                    "Bouldering";
                  setCatalog((c) => ({
                    ...c,
                    sport,
                    query: "",
                    entry: null,
                    onlySaved: false,
                  }));
                  setIsSessionDrawerOpen(true);
                }}
                onLoad={(session) => {
                  if (loadSessionTemplate(session, selectedClient))
                    setIsSessionDrawerOpen(true);
                }}
              />
            ) : (
              renderTools()
            )}
          </div>
        </div>
      )}
      <div className="bt-legacy">
        {/* Floating Modals and Drawers */}
        {isRouteDrawerOpen && (
          <RouteDrawer onClose={() => setIsRouteDrawerOpen(false)} />
        )}

        {activeTimerConfig && activeTab !== "timer" && (
          <DrillTimerModal
            initialSeconds={activeTimerConfig.seconds}
            drillTitle={activeTimerConfig.title}
            initialConfig={activeTimerConfig.config}
            initialTab={activeTimerConfig.initialTab}
            onClose={() => setActiveTimerConfig(null)}
          />
        )}

        <SessionPlan
          isOpen={isSessionDrawerOpen}
          onBrowse={() => {
            setIsSessionDrawerOpen(false);
            navigate("library");
            setCatalog((c) => ({
              ...c,
              tab: "Exercises",
              query: "",
              onlySaved: false,
              entry: null,
            }));
          }}
          sessionItems={sessionItems}
          draft={draft}
          onDraftChange={changeDraft}
          clients={students}
          onSchedule={schedule}
          onInsert={(item) => setSessionItems((items) => [...items, item])}
          onMinutes={(id, value) => {
            if (
              value !== "" &&
              (!Number.isInteger(Number(value)) ||
                Number(value) < 0 ||
                Number(value) > 1440)
            )
              return;
            setSessionItems((items) =>
              items.map((i) =>
                i.id === id
                  ? { ...i, minutes: value === "" ? "" : Number(value) }
                  : i,
              ),
            );
          }}
          onRemoveItem={removeFromSession}
          onToggleComplete={toggleSessionItemComplete}
          onClearSession={clearSession}
          onMoveItem={(id, delta) =>
            setSessionItems((items) => {
              const list = [...items],
                index = list.findIndex((i) => i.id === id);
              if (
                index < 0 ||
                index + delta < 0 ||
                index + delta >= list.length
              )
                return items;
              [list[index], list[index + delta]] = [
                list[index + delta],
                list[index],
              ];
              return list;
            })
          }
          onOpenTimer={(item) => {
            setIsSessionDrawerOpen(false);
            openTimer({
              config: {
                ...modeConfig("countdown"),
                duration: item.timerSeconds || Number(item.minutes) * 60 || 180,
                intro: 0,
              },
              title: item.title,
            });
          }}
          savedTemplates={savedTemplates}
          onSaveTemplate={saveSessionTemplate}
          onLoadTemplate={loadSessionTemplate}
          onDeleteTemplate={deleteSessionTemplate}
          onClose={() => setIsSessionDrawerOpen(false)}
        />

        {isQuickAddOpen && (
          <QuickAddDrillModal
            sport={catalog.sport || "Bouldering"}
            onSaveDrill={(newDrill) =>
              setCustomDrills((prev) => [newDrill, ...prev])
            }
            onClose={() => setIsQuickAddOpen(false)}
          />
        )}

        {isFeedbackQrOpen && (
          <Suspense fallback={<p role="status">Opening QR code…</p>}>
            <FeedbackQrModal onClose={() => setIsFeedbackQrOpen(false)} />
          </Suspense>
        )}

        {isSyncModalOpen && (
          <SyncModal
            customDrills={customDrills}
            students={students}
            favorites={favorites}
            savedTemplates={savedTemplates}
            practiceEntries={practiceEntries}
            onImportData={(data) => {
              if (
                data.practiceEntries &&
                !updatePracticeEntries(
                  mergePracticeEntries(practiceEntries, data.practiceEntries),
                )
              )
                return false;
              if (data.customDrills) setCustomDrills(data.customDrills);
              if (data.students) setStudents(data.students);
              if (data.favorites) setFavorites(data.favorites);
              if (data.savedTemplates) setSavedTemplates(data.savedTemplates);
            }}
            onClose={() => setIsSyncModalOpen(false)}
          />
        )}
      </div>
    </AppShell>
  );
}
