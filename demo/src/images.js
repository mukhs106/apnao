// Photos used in the app, and the job each one does. Dish photos are found Pexels
// images (see assets/images/manifest.json; their credits are still pending).
// A photo appears only where it helps someone recognise a dish or understand
// a step. Recipes without a matching photo show none: no placeholders.

const WEB = "./assets/images/web/";

/** Dish photos, keyed by recipe ID. Only dishes the photo actually shows. */
export const DISH_PHOTOS = {
  // `pos` is the object-position that keeps the food in the middle of any crop.
  "chana-masala": { file: "channa-masala-01", ext: "jpg", pos: "58% 50%", alt: "Chana masala with rice and coriander" },
  "chana-palak": { file: "chana-palak-02", ext: "jpg", pos: "45% 62%", alt: "Spinach and chickpeas in a cast-iron pan, with rice and flatbread" },
  "paneer-butter-masala": { file: "butter-paneer-01", ext: "jpg", pos: "57% 38%", alt: "Paneer butter masala in a white bowl" },
  "punjabi-kadhi": { file: "punjabi-kadhi-02", ext: "jpg", pos: "64% 42%", alt: "Kadhi in a black bowl, with rice and cucumber" },
  "pav-bhaji": { file: "pav-bhaji-01", ext: "jpg", pos: "42% 62%", alt: "Pav bhaji with buttered rolls, onion and lemon" },
  "aloo-paratha": { file: "aloo-paratha-02", ext: "jpg", pos: "50% 38%", alt: "Stacked aloo parathas on a white plate" },
  "goat-curry": { file: "mutton-curry-rice-01", ext: "jpg", pos: "50% 45%", alt: "Mutton curry beside a bowl of rice" },
  "masala-chai": { file: "chai-01", ext: "jpg", pos: "50% 45%", alt: "Masala chai in clay cups, with fresh ginger" },
};

/** Dish photos from Unsplash, credited on the Photo credits screen only. */
export const DISH_CREDITS = {
  "chana-palak": { by: "Jannis Brandt", url: "https://unsplash.com/photos/green-vegetables-and-cooked-rice-in-black-frying-pan-kFOjJHCcuKo" },
  "aloo-paratha": { by: "Rimsha Noor", url: "https://unsplash.com/photos/a-plate-of-flat-bread-on-a-wooden-table-uOcFC1NH5h0" },
  "punjabi-kadhi": { by: "fuseviews", url: "https://unsplash.com/photos/a-plate-of-food-with-rice-cucumbers-and-sauce-5ecB_FyJrk0" },
};

/** Onboarding and empty states: photos that explain a step, not a dish. */
export const STORY_PHOTOS = {
  cook: { file: "thali-no-bg-01", ext: "webp", alt: "A steel thali with curries, roti, rice and raita", cutout: true },
  pack: { file: "thali-02", ext: "jpg", alt: "Food served into the sections of a steel plate" },
  choose: { file: "spices-05", ext: "jpg", alt: "Whole and ground spices on a dark surface" },
  batches: { file: "spices-06", ext: "jpg", alt: "" }, // decorative in the empty state: the text carries the meaning
};

export const PHOTO_CREDIT = "Dish photos are from Pexels and Unsplash. Ingredients are drawn for Apnao.";

/**
 * <img> markup with 480/960 sources. `sizes` defaults to the phone's width.
 * @param {{file:string, ext:string, alt:string}} p
 */
export function photo(p, { cls = "", sizes = "(max-width: 420px) 100vw, 392px", eager = false } = {}) {
  if (!p) return "";
  const [lo, hi] = [480, 960];
  const src = (w) => `${WEB}${p.file}-${w}.${p.ext}`;
  const set = `srcset="${src(lo)} ${lo}w, ${src(hi)} ${hi}w" sizes="${sizes}"`;
  return `<img class="${cls}" src="${src(lo)}" ${set} ${p.pos ? `style="object-position:${p.pos}"` : ""} alt="${p.alt.replace(/"/g, "&quot;")}" ${eager ? "" : 'loading="lazy"'} decoding="async">`;
}

export const dishPhoto = (recipeId) => DISH_PHOTOS[recipeId] ?? null;

// ------------------------------------------------------------ ingredient drawings
// Dishes are photographed, ingredients are cut from paper. The drawings are placeholders
// until the final ones replace them: keep the file names and nothing else has to change.

const CUT = "./assets/images/cut/";

/** Which drawing stands for each catalogue ingredient. One not listed here has no drawing. */
const DRAWINGS = {
  paneer: "paneer", tofu: "tofu", chickpeas: "chickpeas", "dried-chickpeas": "chickpeas", onion: "onion",
  "fresh-tomatoes": "tomato", "canned-tomatoes": "tomatoes", "tomato-puree": "tomatoes",
  "spinach-fresh": "spinach", "spinach-frozen": "spinach", kale: "kale", "frozen-peas": "peas",
  potato: "potato", cauliflower: "cauliflower", ginger: "ginger", "ground-ginger": "ginger",
  "green-chili": "chilli", "dried-red-chili": "chilli", eggs: "egg", cashews: "cashew", "sunflower-seeds": "seeds",
  basmati: "rice", "brown-basmati": "brown-rice", "red-lentils": "red-lentils", "moong-dal": "moong", "chana-dal": "moong",
  milk: "milk", "soy-milk": "milk", "oat-milk": "milk", "coconut-milk": "milk", cream: "milk",
  yogurt: "yogurt", "soy-yogurt": "yogurt", "neutral-oil": "oil", ghee: "ghee", butter: "ghee",
  "goat-bone-in": "lamb", "lamb-bone-in": "lamb",
};
export const hasDrawing = (itemId) => itemId in DRAWINGS;

// Which colour background goes with an ingredient. Each is that ingredient, or one of the same
// colour, blurred: see scripts/make-fields.mjs. Anything not listed is haldi yellow.
const FIELDS = {
  paneer: "paneer", tofu: "tofu", onion: "onion", tomato: "tomato", tomatoes: "tomato", lamb: "tomato",
  spinach: "leaf", kale: "leaf", peas: "leaf", chilli: "leaf", cauliflower: "leaf",
  milk: "steel", yogurt: "steel", rice: "steel", "brown-rice": "steel",
};
export const fieldClass = (itemId) => `field--${FIELDS[DRAWINGS[itemId]] ?? "haldi"}`;

// White foods need a firmer edge to be seen on a white screen.
const PALE = new Set(["rice", "milk", "yogurt", "paneer", "tofu"]);

/** An ingredient's drawing. Always decorative: the text beside it names the ingredient. */
export function drawing(itemId, cls = "") {
  return hasDrawing(itemId) ? `<img class="cut${PALE.has(DRAWINGS[itemId]) ? " cut--pale" : ""} ${cls}" src="${CUT}${DRAWINGS[itemId]}.webp" alt="" width="480" height="480" decoding="async">` : "";
}

/**
 * A small ingredient picture for lists: the drawing if there is one, else the initial.
 * @param {string|null} itemId
 * @param {string} name readable name, used for the initial
 */
export function ingredientAvatar(itemId, name, { size = "" } = {}) {
  const cls = `avatar${size ? ` avatar--${size}` : ""}`;
  const initial = (String(name ?? "").trim().charAt(0).toUpperCase() || "·").replace(/[<>&"']/g, "");
  return hasDrawing(itemId) ? `<span class="${cls}" aria-hidden="true">${drawing(itemId)}</span>` : `<span class="${cls} avatar--initial" aria-hidden="true">${initial}</span>`;
}
