const base = import.meta.env.BASE_URL;

export const DEMO_URL = `${base}demo/`;
/** Screenshots of the demo, in public/images. */
export const screenshot = (file: string) => `${base}images/${file}`;
/** Food photos shared with the demo. Their credits are in the demo, under Profile. */
export const photo = (file: string) => `${base}demo/assets/images/${file}`;
/** The website's own illustrations: leaf, onion, thali, tomato, paneer, tofu. Drawn by scripts/make-illustrations.mjs. */
export const illustration = (name: string) => `${base}images/illustrations/${name}.webp`;
/** Cut-paper ingredient drawings, shared with the demo. Placeholders until the final drawings replace them. */
export const cut = (name: string) => photo(`cut/${name}.webp`);
