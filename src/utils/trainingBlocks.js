// Allocate whole weeks. The coach sets the purpose and reviews every block.
// The weekly figure is a time ceiling, never an exercise or intensity prescription.
export function draftBlocks({
  weeks,
  goal,
  baseline,
  approach,
  days,
  minutes,
}) {
  const count = Number(weeks);
  if (!Number.isInteger(count) || count < 1 || count > 52) return [];
  const labels =
    approach === "Maintenance"
      ? ["Establish routine", "Sustain practice", "Review and renew"]
      : ["Establish baseline", "Develop the goal", "Apply and review"];
  const first = Math.max(1, Math.floor(count / 4));
  const last = Math.max(1, Math.round(count / 5));
  const middle = count - first - last;
  const availability = { days: Number(days), minutes: Number(minutes) };
  if (count === 1)
    return [
      { ...availability, title: "Practice and review", weeks: 1, focus: goal },
    ];
  return [
    { ...availability, title: labels[0], weeks: first, focus: baseline },
    ...(middle > 0
      ? [{ ...availability, title: labels[1], weeks: middle, focus: goal }]
      : []),
    { ...availability, title: labels[2], weeks: last, focus: goal },
  ];
}

export function reviewBlocks(plan) {
  const findings = [];
  if (!plan.goal.trim() || !plan.baseline.trim())
    findings.push("Record the starting point and goal.");
  const weeks = Number(plan.weeks);
  const days = Number(plan.days);
  const minutes = Number(plan.minutes);
  if (!Number.isInteger(weeks) || weeks < 1 || weeks > 52)
    findings.push("Choose a horizon from 1 to 52 weeks.");
  if (
    !Number.isInteger(days) ||
    days < 1 ||
    days > 7 ||
    !Number.isInteger(minutes) ||
    minutes < days ||
    minutes > days * 1440
  )
    findings.push("Check the available days and minutes per week.");
  if (!plan.blocks.length) findings.push("Add a training block.");
  if (
    plan.blocks.some(
      (b) =>
        !b.title.trim() ||
        !b.focus.trim() ||
        !Number.isInteger(Number(b.weeks)) ||
        Number(b.weeks) < 1,
    )
  )
    findings.push("Give each block a name, focus and at least one whole week.");
  plan.blocks.forEach((block, index) => {
    const plannedDays = Number(block.days ?? days);
    const plannedMinutes = Number(block.minutes ?? minutes);
    if (
      !Number.isInteger(plannedDays) ||
      plannedDays < 1 ||
      plannedDays > days ||
      !Number.isInteger(plannedMinutes) ||
      plannedMinutes < plannedDays ||
      plannedMinutes > minutes ||
      plannedMinutes > plannedDays * 1440
    )
      findings.push(
        "Block " +
          (index + 1) +
          " needs a weekly schedule within the client's availability.",
      );
  });
  const total = plan.blocks.reduce(
    (sum, block) => sum + Number(block.weeks),
    0,
  );
  if (total !== weeks)
    findings.push(
      "Block lengths total " + total + " weeks. The plan covers " + weeks + ".",
    );
  return findings;
}
