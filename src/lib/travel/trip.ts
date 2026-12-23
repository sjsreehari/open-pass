import type { Archetype } from "../passport";
import type { Kind } from "../work";
import type { Activity } from "./ring";

// Travel Back: one person's year in open source, told as a journey. Every
// project is a stop, in the order it first merged them that year. Pure.

export const TRAVEL_YEAR = 2026;
export const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

export type Stop = {
  repo: string;
  owner: string;
  name: string;
  count: number;
  /** first merge there this year */
  date: string;
  inks: [string, string];
  /** the owner's picture on GitHub */
  avatar: string;
  stars: number;
  /** never been there before this year */
  isNew: boolean;
  /** what the project calls this visitor */
  standing: string;
  title: string;
  did: string;
};

export type Trip = {
  login: string;
  name: string;
  year: number;
  sample: boolean;
  number: string;
  /** when the journey ends: today, or the last day of the year */
  until: string;
  merges: number;
  before: number;
  stops: Stop[];
  added: number;
  removed: number;
  /** the days somebody merged them, counted from 0, and where */
  landed: { day: number; name: string }[];
  bags: { kind: Kind; count: number; did: string; titles: string[] }[];
  months: number[];
  busiest: number;
  first: { date: string; title: string; repo: string };
  landmark: Stop;
  /** where they went most, and what to guess between */
  top: Stop;
  guess: { repo: string; name: string; count: number }[];
  stamps: { src: string; repo: string; kind: Kind; name: string }[];
  stampCount: number;
  type: Archetype;
  /** everything they did on GitHub that year, not only what others merged; null when GitHub wouldn't say */
  activity: Activity | null;
  cloth: string;
  deep: string;
  foil: string[];
};

export const dayMonth = (iso: string) => {
  const d = new Date(iso);
  return `${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]}`;
};
export const num = (n: number) => n.toLocaleString("en-US");
export const many = (n: number, one: string, more = `${one}s`) => `${num(n)} ${n === 1 ? one : more}`;
