// Christmas on Open Pass: a year card, snow at the foot of the page, lights
// along the trip and a sleigh under it. It comes and goes by the calendar, so
// nobody has to take it down. Badges and stamps never dress up.

/** From Christmas Eve to New Year's Day, wherever the person asking is. */
export const festive = (now = new Date()) => {
  const month = now.getMonth(), day = now.getDate();
  return (month === 11 && day >= 24) || (month === 0 && day === 1);
};
