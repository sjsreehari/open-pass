// The people behind Open Pass, found flying under every page. GitHub adds
// everyone else by itself once their first change is merged.

/** `login` is a GitHub username. Without one, a name is shown but leads nowhere. */
export type Member = { name: string; login?: string };

export const TEAM: Member[] = [
  { name: "sjsreehari", login: "sjsreehari" },
  { name: "Deva Nandan", login: "Xer0oo7" },
];

/** The team first, then whoever GitHub knows of who isn't in it. */
export const wholeCrew = (merged: string[]): Member[] => {
  const known = new Set(TEAM.map((m) => m.login?.toLowerCase()));
  return [...TEAM, ...merged.filter((l) => !known.has(l.toLowerCase())).map((login) => ({ name: login, login }))];
};
