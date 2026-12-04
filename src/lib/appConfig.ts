export const themes = {
  "paper-light": "Paper Light",
  "terminal-dark": "Terminal Dark",
  "tactile-pop": "Tactile Pop",
  "editorial-warm": "Editorial Warm",
  "midnight-indigo": "Midnight Indigo",
} as const;

export type Theme = keyof typeof themes;

export const APP_CONFIG = {
  APP_ID: "starter",
  APP_SLUG: "focus-planner",
  APP_NAME: "Focus Planner",
  APP_SHORT_NAME: "Focus",
  APP_TAGLINE: "Plan your focus time and breaks in one place.",
  DEFAULT_THEME: "paper-light" as Theme,
};
