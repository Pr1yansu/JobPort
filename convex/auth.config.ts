/**
 * Convex trusts the tokens JobPort hands out to people who are signed in there
 * (features/resumes/server/token.ts). It checks them with JobPort's public key.
 */
const SITE = "https://job-port-mocha.vercel.app";

export default {
  providers: [
    {
      type: "customJwt" as const,
      issuer: SITE,
      applicationID: "jobport-resumes",
      jwks: `${SITE}/api/data/resumes/keys`,
      algorithm: "ES256" as const,
    },
  ],
};
