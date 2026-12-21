import { coverStyle } from "../cover";
import { DEMO_LOGIN, demoProfile } from "../demo";
import { passportNumber } from "../mrz";
import { TRAVEL_YEAR } from "./trip";

/** The boarding pass shown to people who haven't typed a name yet. */
export const samplePass = () => ({ login: DEMO_LOGIN, name: demoProfile.name!, year: TRAVEL_YEAR, number: passportNumber(DEMO_LOGIN), cloth: coverStyle(DEMO_LOGIN).cloth, until: `${TRAVEL_YEAR}-12-31` });
