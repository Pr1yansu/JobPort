import { createECDH, hkdfSync } from "crypto";
import { importJWK, JWK, SignJWT } from "jose";
import authConfig from "@/convex/auth.config";

/**
 * Resumes live in Convex, which doesn't know JobPort's sign-in. So JobPort hands a signed-in
 * person a short token with their id, and Convex checks it with the public key below.
 * The key pair comes out of AUTH_SECRET, so there is no second secret to look after.
 */
const [{ issuer, applicationID, algorithm }] = authConfig.providers;
const KEY_ID = "jobport";

const keyPair = () => {
  const secret = Buffer.from(
    hkdfSync("sha256", process.env.AUTH_SECRET!, "", "jobport resume tokens", 32)
  );
  const curve = createECDH("prime256v1");
  curve.setPrivateKey(secret);

  // An uncompressed point: 0x04, then 32 bytes for x and 32 for y.
  const point = curve.getPublicKey();
  const publicKey: JWK = {
    kty: "EC",
    crv: "P-256",
    x: point.subarray(1, 33).toString("base64url"),
    y: point.subarray(33).toString("base64url"),
  };
  return { publicKey, privateKey: { ...publicKey, d: secret.toString("base64url") } };
};

export const publicKeys = () => ({
  keys: [{ ...keyPair().publicKey, kid: KEY_ID, alg: algorithm, use: "sig" }],
});

export const resumeToken = async (userId: string) =>
  new SignJWT({})
    .setProtectedHeader({ alg: algorithm, kid: KEY_ID, typ: "JWT" })
    .setSubject(userId)
    .setIssuer(issuer)
    .setAudience(applicationID)
    .setIssuedAt()
    .setExpirationTime("15m")
    .sign(await importJWK(keyPair().privateKey, algorithm));
