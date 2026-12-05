export const themes = {
  "paper-light": "Paper Light",
  "terminal-dark": "Terminal Dark",
  "tactile-pop": "Tactile Pop",
  "editorial-warm": "Editorial Warm",
  "midnight-indigo": "Midnight Indigo",
} as const;

export type Theme = keyof typeof themes;

export const APP_CONFIG = {
  APP_ID: "85",
  APP_SLUG: "cardtrap",
  APP_NAME: "Credit Card Minimum-Due Trap Calc",
  APP_SHORT_NAME: "CardTrap",
  APP_TAGLINE: "See how many years and lakhs of interest paying only the 5% credit card minimum due really costs.",
  CATEGORY: "utilities",
  DEFAULT_THEME: "paper-light" as Theme,
};
