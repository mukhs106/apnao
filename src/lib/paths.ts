const base = import.meta.env.BASE_URL;

export const DEMO_URL = `${base}demo/`;
/** Screenshots of the demo, in public/images. */
export const screenshot = (file: string) => `${base}images/${file}`;
/** Food photos shared with the demo. Their credits are in the demo, under Profile. */
export const photo = (file: string) => `${base}demo/assets/images/${file}`;
