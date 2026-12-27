const base = import.meta.env.BASE_URL;

export const DEMO_URL = `${base}demo/`;
/** Screenshots of the demo, in public/images. */
export const screenshot = (file: string) => `${base}images/${file}`;
/** Photos are shared with the demo, which serves them from public/demo/assets. */
export const image = (file: string) => `${base}demo/assets/images/${file}`;
