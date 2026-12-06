export const reservationTimes = ["18:00", "18:30", "19:00", "19:30", "20:00", "20:30", "21:00", "21:30", "22:00"];
export const maxPartySize = 8;

export function lisbonDateTime(date = new Date()) {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Europe/Lisbon",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(date);
  const get = (type: Intl.DateTimeFormatPartTypes) => parts.find((part) => part.type === type)?.value ?? "";
  return { date: [get("year"), get("month"), get("day")].join("-"), time: [get("hour"), get("minute")].join(":") };
}

export function reservationWindow() {
  const now = lisbonDateTime();
  const lastDay = new Date(now.date + "T00:00:00Z");
  lastDay.setUTCDate(lastDay.getUTCDate() + 90);
  return { ...now, lastDate: lastDay.toISOString().slice(0, 10) };
}

export function reservationError(date: string, time: string, guests: number) {
  const { date: today, time: now, lastDate } = reservationWindow();
  const day = new Date(date + "T00:00:00Z");
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || Number.isNaN(day.valueOf()) || day.toISOString().slice(0, 10) !== date || date < today || date > lastDate) {
    return "Choose a date within the next 90 days.";
  }
  if (day.getUTCDay() === 1) return "We’re closed on Mondays. Please choose another day.";
  if (!reservationTimes.includes(time) || (date === today && time <= now)) return "Choose a future seating time.";
  if (!Number.isInteger(guests) || guests < 1 || guests > maxPartySize) return "Choose between 1 and 8 guests.";
  return null;
}
