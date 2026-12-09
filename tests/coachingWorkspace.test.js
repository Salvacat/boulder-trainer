import { test } from "node:test";
import assert from "node:assert/strict";
import { draftBlocks, reviewBlocks } from "../src/utils/trainingBlocks.js";
import { sessionBudget } from "../src/utils/sessionBudget.js";
import {
  practiceConcepts,
  practiceExercises,
  practiceSessions,
} from "../src/data/coachingPacks.js";

test("each supported horizon produces complete whole weeks and accepts coach edits", () => {
  for (let weeks = 1; weeks <= 52; weeks++) {
    const plan = {
      weeks,
      baseline: "Weekly 5K",
      goal: "Consistent practice",
      approach: "Maintenance",
      days: 3,
      minutes: 90,
    };
    const blocks = draftBlocks(plan);
    assert.deepEqual(reviewBlocks({ ...plan, blocks }), []);
    assert.ok(reviewBlocks({ ...plan, weeks: weeks + 1, blocks }).length);
  }
  assert.deepEqual(draftBlocks({ weeks: 0 }), []);
});

test("rest consumes the session budget and older items stay explicitly untimed", () => {
  assert.deepEqual(
    sessionBudget(
      [{ minutes: 8 }, { type: "break", minutes: "4" }, { id: "legacy" }],
      10,
    ),
    { minutes: 12, remaining: -2, unestimated: 1 },
  );
});

test("each multisport teaching item resolves to exercises in the same sport", () => {
  for (const item of [...practiceConcepts, ...practiceSessions]) {
    for (const id of item.drillIds)
      assert.ok(
        practiceExercises.some(
          (exercise) => exercise.id === id && exercise.sport === item.sport,
        ),
      );
  }
});
