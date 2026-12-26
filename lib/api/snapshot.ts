import * as yup from "yup";
import type { Snapshot } from "./types";

const isDev = process.env.NODE_ENV === "development";

/** Seconds a visitor may wait to see a dashboard edit. Instant in development. */
const REVALIDATE_SECONDS = isDev ? 0 : 60;

const DEV_API_URL = "http://localhost:5000";

/** Checks the shape the page depends on; each section's service maps the rest. */
const list = yup.array().required();
const snapshotSchema = yup.object({
  profile: yup
    .object({ fullName: yup.string().required(), stats: list, socials: list })
    .required("the profile has not been filled in yet"),
  settings: yup.object().nullable().defined(),
  projects: list,
  experience: list,
  education: list,
  techStack: list,
  certifications: list,
  services: list,
  testimonials: list,
});

/** The backend's address, without a trailing slash. */
export function apiUrl(): string {
  const url = process.env.API_URL || (isDev ? DEV_API_URL : "");
  if (!url) {
    throw new Error("API_URL is not set. Point it at the backend's address.");
  }
  return url.replace(/\/+$/, "");
}

/**
 * Everything the site shows, in one request. Next.js shares the response
 * between the layout and the page, and keeps serving the last good page if a
 * later refresh fails.
 */
export async function getSnapshot(): Promise<Snapshot> {
  const endpoint = `${apiUrl()}/api/public`;

  let response: Response;
  try {
    response = await fetch(endpoint, {
      next: { revalidate: REVALIDATE_SECONDS },
    });
  } catch (cause) {
    throw new Error(`Can't reach the backend at ${endpoint}. Is it running?`, {
      cause,
    });
  }
  if (!response.ok) {
    throw new Error(`The backend answered ${response.status} at ${endpoint}.`);
  }

  const body: unknown = await response.json();
  try {
    snapshotSchema.validateSync(body, { strict: true });
  } catch (cause) {
    const reason = cause instanceof Error ? cause.message : String(cause);
    throw new Error(`Unexpected content from ${endpoint}: ${reason}`, {
      cause,
    });
  }
  return body as Snapshot;
}
