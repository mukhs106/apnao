import type { PostHog } from "posthog-js/dist/module.slim.no-external";

/** The only two events this site sends. Don't add personal data: no emails, no note text. */
type Events = {
  waitlist_form_viewed: undefined;
  waitlist_signup: { cooking_note_length: number };
};

let client: Promise<PostHog | null> = Promise.resolve(null);

/** Starts PostHog, or does nothing without a real key. Call once. */
export function initAnalytics(): void {
  const key = import.meta.env.VITE_POSTHOG_KEY;
  const host = import.meta.env.VITE_POSTHOG_HOST;
  if (!key?.startsWith("phc_") || !host) return;
  // The build that never loads code from elsewhere, fetched separately so the page doesn't wait for it.
  client = import("posthog-js/dist/module.slim.no-external")
    .then(({ default: posthog }) => {
      posthog.init(key, {
        api_host: host,
        // Everything PostHog would otherwise collect by itself is off.
        autocapture: false,
        capture_pageview: false,
        capture_pageleave: false,
        capture_performance: false,
        capture_dead_clicks: false,
        disable_session_recording: true,
        disable_surveys: true,
        disable_external_dependency_loading: true,
        advanced_disable_flags: true,
        person_profiles: "never",
        // No cookies or stored IDs.
        persistence: "memory",
      });
      return posthog;
    })
    .catch(() => null);
}

export function track<Name extends keyof Events>(
  name: Name,
  ...properties: Events[Name] extends undefined ? [] : [Events[Name]]
): void {
  void client.then((posthog) => posthog?.capture(name, properties[0]));
}
