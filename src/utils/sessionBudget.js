export function sessionBudget(items, available) {
  const minutes = items.reduce(
    (total, item) => total + (Number(item.minutes) || 0),
    0,
  );
  const unestimated = items.filter(
    (item) => !(Number(item.minutes) > 0),
  ).length;
  return { minutes, unestimated, remaining: Number(available) - minutes };
}
