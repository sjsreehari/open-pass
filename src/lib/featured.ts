/** Well-known contributors shown on the home page. Their passports are looked
 *  up for every visitor, so they never count toward a visitor's lookup limit. */
export const FEATURED = ["mitchellh", "kentcdodds", "gaearon", "rauchg", "timneutkens", "shadcn"] as const;

export const isFeatured = (login: string) => (FEATURED as readonly string[]).includes(login.toLowerCase());
