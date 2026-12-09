// Small starting collections from the coaching interview. Every entry links by stable ID.
export const SPORTS = ["Bouldering", "Running", "General training"];
export const practiceConcepts = [
  {
    id: "run-awareness",
    sport: "Running",
    category: "Body awareness",
    title: "Notice your running rhythm",
    desc: "Compare how a familiar stretch feels on two passes. Let the runner describe the difference before offering a cue.",
    drillIds: ["run-baseline", "run-cue"],
  },
  {
    id: "trail-choice",
    sport: "Running",
    category: "Trail technique",
    title: "Choose a line on the trail",
    desc: "Preview a short section together, pick a line, then revisit the choice after the runner tries it.",
    drillIds: ["trail-line"],
  },
  {
    id: "group-control",
    sport: "General training",
    category: "Movement quality",
    title: "Keep control through a circuit",
    desc: "Give each station one movement goal. Ask partners what changed as they repeated the task.",
    drillIds: ["station-rehearsal", "station-rotate"],
  },
];
export const practiceExercises = [
  {
    id: "run-baseline",
    sport: "Running",
    title: "Uncued observation pass",
    focus: "Baseline observation",
    setup: "Choose a familiar, clear stretch with an agreed turnaround.",
    desc: "Watch the runner at a comfortable pace and listen to what they notice.",
    execution: [
      "Agree where to start and finish.",
      "Watch a relaxed pass without giving a cue.",
      "Ask what they noticed and record their own words.",
    ],
  },
  {
    id: "run-cue",
    sport: "Running",
    title: "Repeat with one cue",
    focus: "Awareness and transfer",
    setup: "Use the same stretch as the baseline pass.",
    desc: "Let the runner choose one thing to pay attention to and compare the two passes.",
    execution: [
      "Agree one cue with the runner.",
      "Repeat the pass at a comfortable pace.",
      "Ask which sensation they could recognise on their next independent run.",
    ],
  },
  {
    id: "trail-line",
    sport: "Running",
    title: "Walk the line, then run it",
    focus: "Trail decisions",
    setup:
      "Choose a short section suited to the runner and current conditions.",
    desc: "Rehearse a line on foot and discuss what changes at running pace.",
    execution: [
      "Walk the section together and look for options.",
      "Let the runner pick and try one line.",
      "Ask where they looked ahead and what they would change.",
    ],
  },
  {
    id: "station-rehearsal",
    sport: "General training",
    title: "Rehearse the stations",
    focus: "Circuit setup",
    setup: "Lay out the equipment and leave clear space for transitions.",
    desc: "Try each station and agree one observable cue before the clock starts.",
    execution: [
      "Show the available movements.",
      "Have each participant try their variation.",
      "Agree how to rotate and where to take breaks.",
    ],
  },
  {
    id: "station-rotate",
    sport: "General training",
    title: "Partner station rotation",
    focus: "Group practice",
    setup:
      "Assign pairs or trios to the available stations, with one coach timer.",
    desc: "One participant moves while a partner watches the agreed cue. Swap, then rotate.",
    execution: [
      "Start each group at a different station.",
      "Swap roles, allowing time to recover and discuss.",
      "Rotate together when the coach signals.",
    ],
  },
];
export const practiceSessions = [
  {
    id: "run-observe",
    sport: "Running",
    title: "Running technique review",
    category: "Technique",
    level: "Individual",
    minutes: 45,
    description:
      "Warm up, observe a comfortable pass, try a cue and choose one thing to revisit independently.",
    drillIds: ["run-baseline", "run-cue"],
    blocks: [
      { title: "Briefing and warm-up", minutes: 10 },
      { title: "Baseline observation", minutes: 10 },
      { title: "Cue practice with breaks", minutes: 20 },
      { title: "Recap", minutes: 5 },
    ],
  },
  {
    id: "group-circuit",
    sport: "General training",
    title: "Ten-minute team circuit",
    category: "Group workout",
    level: "Mixed group",
    minutes: 10,
    description:
      "Set up pairs or trios for a short circuit with a shared finish. Choose stations for the space and equipment you have.",
    drillIds: ["station-rehearsal", "station-rotate"],
    blocks: [
      { title: "Station rehearsal", minutes: 2 },
      { title: "Partner rotations with breaks", minutes: 7 },
      { title: "Group check-in", minutes: 1 },
    ],
  },
];
