export const EMAIL_MAX = 254;
const UNIQUE_VIOLATION = "23505";

export const cleanEmail = (value: string) => value.trim().toLowerCase();
export const isEmail = (value: string) => value.length <= EMAIL_MAX && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);

/** Adds one person to the waitlist. Takes a cleaned email, and throws if it wasn't saved. */
export async function joinWaitlist(email: string): Promise<void> {
  // Loaded on first use, so the page doesn't wait for the Supabase library.
  const { supabase } = await import("./supabase");
  if (!supabase) throw new Error("Supabase isn't configured");
  const { error } = await supabase.from("waitlist").insert({ email });
  // Already on the list counts as success, which also avoids revealing who has signed up.
  if (error && error.code !== UNIQUE_VIOLATION) throw new Error("Waitlist insert failed");
}
