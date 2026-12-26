import "server-only";

const PROVIDERS = [
  { id: "google", name: "Google", key: "AUTH_GOOGLE" },
  { id: "github", name: "GitHub", key: "AUTH_GITHUB" },
  { id: "facebook", name: "Facebook", key: "AUTH_FACEBOOK" },
] as const;

/** The names Auth.js itself reads, so a button only shows when it can work. */
export const enabledProviders = () =>
  PROVIDERS.filter(({ key }) => process.env[`${key}_ID`] && process.env[`${key}_SECRET`]).map(
    ({ id, name }) => ({ id, name })
  );
