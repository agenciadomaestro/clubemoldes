const TIME_ZONE = "America/Sao_Paulo";

function getDateParts(date: Date) {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: TIME_ZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hourCycle: "h23",
  }).formatToParts(date);

  return Object.fromEntries(parts.map(({ type, value }) => [type, value]));
}

function localDateToUtc(localDate: Date) {
  const localTimestamp = localDate.getTime();
  let utcTimestamp = localTimestamp;

  for (let attempt = 0; attempt < 2; attempt += 1) {
    const parts = getDateParts(new Date(utcTimestamp));
    const representedTimestamp = Date.UTC(
      Number(parts["year"]),
      Number(parts["month"]) - 1,
      Number(parts["day"]),
      Number(parts["hour"]),
      Number(parts["minute"]),
      Number(parts["second"]),
    );
    const offset = representedTimestamp - Math.floor(utcTimestamp / 1000) * 1000;
    utcTimestamp = localTimestamp - offset;
  }

  return new Date(utcTimestamp);
}

export function getNextMondayAtSix(now: Date) {
  const parts = getDateParts(now);
  const year = Number(parts["year"]);
  const month = Number(parts["month"]);
  const day = Number(parts["day"]);
  const hour = Number(parts["hour"]);
  const localDate = new Date(Date.UTC(year, month - 1, day));
  const weekday = localDate.getUTCDay() || 7;
  let daysUntilMonday = (8 - weekday) % 7;

  if (daysUntilMonday === 0 && hour >= 6) daysUntilMonday = 7;

  localDate.setUTCDate(localDate.getUTCDate() + daysUntilMonday);
  localDate.setUTCHours(6, 0, 0, 0);

  return localDateToUtc(localDate);
}
