export function getCurrentMonthKey(now = new Date()) {
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
}

export function getRecentMonthKeys(now = new Date()) {
  return [0, 1].map((offset) => {
    const date = new Date(now.getFullYear(), now.getMonth() - offset, 1);
    return getCurrentMonthKey(date);
  });
}

export function getLocalDateValue(date = new Date()) {
  const localDate = new Date(date.getTime() - date.getTimezoneOffset() * 60_000);
  return localDate.toISOString().slice(0, 10);
}
