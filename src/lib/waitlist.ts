export const EMAIL_MAX = 254;
export const NOTE_MAX = 500;
const UNIQUE_VIOLATION = "23505";

export const cleanEmail = (value: string) => value.trim().toLowerCase();
export const cleanNote = (value: string) => value.trim().slice(0, NOTE_MAX);
export const isEmail = (value: string) => value.length <= EMAIL_MAX && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);

/** Adds one person to the waitlist. Takes cleaned values, and throws if they weren't saved. */
export async function joinWaitlist(email: string, note: string): Promise<void> {
  // Loaded on first use, so the page doesn't wait for the Supabase library.
  const { supabase } = await import("./supabase");
  if (!supabase) throw new Error("Supabase isn't configured");
  const { error } = await supabase.from("waitlist").insert({ email, cooking_note: note || null });
  // Already on the list counts as success, which also avoids revealing who has signed up.
  if (error && error.code !== UNIQUE_VIOLATION) throw new Error("Waitlist insert failed");
}
