import type { PostHog } from "posthog-js/dist/module.slim.no-external";

/** The events this site sends. Don't add personal data: no emails. */
type Events = {
  waitlist_form_viewed: undefined;
  waitlist_signup: undefined;
  demo_link_clicked: { location: "how_it_works" | "footer" };
  how_it_works_step_selected: { step: string; position: number };
};

/** Attributes on a log line. Same rule as events: no personal data. */
type LogAttributes = Record<string, string | number | boolean>;

let client: Promise<PostHog | null> = Promise.resolve(null);

/** Starts PostHog, or does nothing without a real key. Call once. */
export function initAnalytics(): void {
  const key = import.meta.env.VITE_POSTHOG_KEY;
  const host = import.meta.env.VITE_POSTHOG_HOST;
  if (!key?.startsWith("phc_") || !host) {
    if (import.meta.env.DEV) {
      const missing = !key?.startsWith("phc_") ? "VITE_POSTHOG_KEY" : "VITE_POSTHOG_HOST";
      throw new Error(
        `${missing} variable required by PostHog is missing or un-configured, this causes events to be silently missed. This error stops appearing once ${missing} is configured`,
      );
    }
    return;
  }
  // The build that never loads code from elsewhere, fetched separately so the page doesn't wait for it.
  // The logs extension comes from the extension bundles, since the slim build ships without it.
  client = Promise.all([import("posthog-js/dist/module.slim.no-external"), import("posthog-js/dist/extension-bundles")])
    .then(([{ default: posthog }, { LogsExtensions }]) => {
      posthog.init(key, {
        api_host: host,
        // Only the lines sent through log() below leave the page. Console output is not forwarded.
        extensionClasses: { logs: LogsExtensions.logs },
        logs: { serviceName: "apnao-web", environment: import.meta.env.MODE },
        // Everything PostHog would otherwise collect by itself is off.
        autocapture: false,
        capture_pageview: false,
        capture_pageleave: false,
        capture_performance: false,
        capture_dead_clicks: false,
        disable_session_recording: true,
        disable_surveys: true,
        disable_external_dependency_loading: true,
        // Uncaught errors and unhandled promise rejections (window.onerror / onunhandledrejection).
        capture_exceptions: true,
        advanced_disable_flags: true,
        person_profiles: "never",
        // No cookies or stored IDs.
        persistence: "memory",
      });
      return posthog;
    })
    .catch(() => null);
}

/** Sends one structured log line to PostHog Logs. Don't pass personal data: no emails. */
export function log(level: "info" | "warn" | "error", message: string, attributes?: LogAttributes): void {
  void client.then((posthog) => posthog?.logger[level](message, attributes));
}

export function track<Name extends keyof Events>(
  name: Name,
  ...properties: Events[Name] extends undefined ? [] : [Events[Name]]
): void {
  void client.then((posthog) => posthog?.capture(name, properties[0]));
}
