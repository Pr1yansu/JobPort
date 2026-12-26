import { hc } from "hono/client";
import { AppType } from "@/app/api/data/[[...route]]/route";

// In the browser always the address we are on, so a preview talks to itself and not to the live site.
const origin =
  typeof window === "undefined" ? process.env.NEXT_PUBLIC_API_URL! : window.location.origin;

export const client = hc<AppType>(origin);
