// The promise to the person: if there is no offer 14 days before the move, they
// hear about it, while there is still time to book something else. Both sides
// work it out from the dates, so it holds even if the hub cannot be reached.
import { addDays, daysBetween, localDay } from './core.mjs';

export const NOTICE_DAYS = 14;
/** The organiser is warned this many days before the notice goes out. */
export const WARN_DAYS = 7;
const WAITING = ['open', 'bundled'];

/** `sent` is when the request went out; `early` means the organiser gave up sooner. */
export function notice({ status, date_from, sent, early }, today = localDay()) {
  if (!date_from || !sent) return null;
  const regular = addDays(date_from, -NOTICE_DAYS), sentDay = localDay(new Date(sent));
  // Sent with less than 14 days to go, the promise cannot be kept: they hear the next day.
  const short = sentDay >= regular, next = addDays(sentDay, 1);
  const day = !short ? regular : next < date_from ? next : date_from;
  const waiting = WAITING.includes(status);
  return { day, short, days_left: daysBetween(today, day), due: waiting && (!!early || today >= day), soon: waiting && !early && today < day && daysBetween(today, day) <= WARN_DAYS };
}
