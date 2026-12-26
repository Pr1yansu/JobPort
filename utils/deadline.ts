import { differenceInCalendarDays } from "date-fns";

/** Whole days until a job closes: 0 on its last day. */
export const daysLeft = (deadline: string | Date) =>
  differenceInCalendarDays(new Date(deadline), new Date());

const days = (count: number) => (count === 1 ? "1 day" : `${count} days`);

/** For a list: "3 days left". */
export const leftText = (deadline: string | Date) => {
  const left = daysLeft(deadline);
  if (left < 0) return "Closed";
  return left === 0 ? "Last day" : `${days(left)} left`;
};

/** For the line "Closes in": "3 days". */
export const closesIn = (deadline: string | Date) => {
  const left = daysLeft(deadline);
  if (left < 0) return "Closed";
  return left === 0 ? "Today" : days(left);
};

/** Close enough to deserve the yellow. */
export const closesSoon = (deadline: string | Date) => {
  const left = daysLeft(deadline);
  return left >= 0 && left <= 3;
};

/** "2026-12-31" from the form means the whole of that day in India. */
export const endOfDay = (date: string) => new Date(`${date.slice(0, 10)}T23:59:59+05:30`);
