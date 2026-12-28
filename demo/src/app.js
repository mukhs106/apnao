import { ITEMS, getRecipe, getSwap, getBundle, PUBLISHED, EDITORIAL_RECORD } from "./catalogue.js";
import {
  derive, potNutrition, perShare, compare, checkTarget, disclosures, parseCount, MAX_PORTIONS, versionLabel,
  changeSummary, differences, swapName, swapRows, rankForFocus, ingredientAnswer, searchRecipes,
  replacedBy, gainOf, rowFor, ALLERGEN_FAMILIES, flaggedIn, recommend, flagAlternative, changeKind,
  GOALS, goalsMet, goalText, toGoals, shortLabel,
} from "./engine.js";
import { saveVersion, saveFavorite, findFavorite, splitRecords, againFrom } from "./batches.js";
import { qty, NUTRIENT_LABEL, esc, date } from "./format.js";
import { load, save, storageMode } from "./store.js";
import { photo, dishPhoto, DISH_PHOTOS, DISH_CREDITS, PHOTO_CREDIT, ingredientAvatar, drawing, hasDrawing, fieldClass } from "./images.js";

// ------------------------------------------------------------ checkpoints (desktop journey selector)
// Each checkpoint is a starting point for the same app. Hash links from earlier
// versions (#/plan, #/adjust, #/cook, #/again) still open a checkpoint.

const FEATURE = { recipeId: "chana-masala", swapId: "cm-paneer" };
const recipeEntry = (id, over = {}) => {
  const r = getRecipe(id);
  return { screen: "recipe", recipeId: id, portions: openPortions(r, over), portionsInput: null, portionsError: null, applied: [], versionKey: null, note: null, ...over };
};
/**
 * Servings a newly opened recipe starts at: the default from Profile when it's set and
 * valid for this version, else the recipe's own. Saved and cooked versions pass their own
 * portions, so the default never changes them.
 */
function openPortions(r, over = {}) {
  const p = state?.defaultServings;
  if (!p) return r.servings;
  const ok = checkTarget(r, { portions: p, applied: over.applied ?? [], versionKey: over.versionKey ?? null }).status !== "blocked";
  return ok ? p : r.servings;
}
const JOURNEYS = [
  // Onboarding sits on top of Home: finishing or skipping it lands on Home in this checkpoint.
  { id: "onboarding", label: "Onboarding", seed: () => ({ tab: "home", stacks: { home: [root("home"), { screen: "onboard", step: 0 }] } }) },
  { id: "start", label: "Explore recipes", seed: () => ({ tab: "home" }) },
  { id: "adjust", label: "Compare a change", seed: () => ({ tab: "home", stacks: { home: [root("home"), recipeEntry(FEATURE.recipeId), { screen: "preview", option: { kind: "swap", id: FEATURE.swapId } }] } }) },
  { id: "cook", label: "Cook a version", seed: () => ({ tab: "home", stacks: { home: [root("home"), recipeEntry(FEATURE.recipeId, { applied: [FEATURE.swapId] }), { screen: "cook", cookStep: null, cookJumped: false, logged: {} }] } }) },
  { id: "again", label: "Reopen a favorite", seed: () => ({ tab: "saved" }) },
];
const ALIASES = { plan: "start", explore: "start", compare: "adjust", reopen: "again", intro: "onboarding", welcome: "onboarding" };
const TABS = [
  { id: "home", label: "Home" },
  { id: "search", label: "Search" },
  { id: "saved", label: "Saved" },
  { id: "profile", label: "Profile" },
];
function root(tab) {
  if (tab === "home") return { screen: "home" };
  if (tab === "search") return { screen: "search", query: "" };
  if (tab === "saved") return { screen: "saved" };
  return { screen: "profile" };
}
const FAMILY_KEYS = ALLERGEN_FAMILIES.map((f) => f.key);
const GOAL_IDS = GOALS.map((g) => g.id);
const SERVING_CHOICES = [null, 1, 2, 4]; // plus Other, which takes any number
const cleanName = (v) => String(v ?? "").replace(/[<>&"]/g, "").replace(/\s+/g, " ").trim().slice(0, 24);
const cleanTerm = (v) => String(v ?? "").toLowerCase().replace(/[^a-z\u00e0-\u024f' -]/g, "").replace(/\s+/g, " ").trim().slice(0, 30);

// Cooking history example, from before packing was parked. Shown read-only.
const SAMPLE_BATCH = {
  id: "sample-batch", sample: true, savedAt: "2026-11-24T12:30:00.000Z", recipeId: "chana-masala", applied: ["cm-spinach"],
  versionKey: null, plannedPortions: 4, containers: 4, cooked: true, cookedAt: "2026-11-24T12:30:00.000Z", madeFrom: null,
};

// Demo recipes in Saved, so there's always something to reopen. Tagged Demo, read-only
// and never stored.
const sampleSaved = (id, recipeId, applied, at) => ({ id, sample: true, recipeId, portions: getRecipe(recipeId).servings, applied, versionKey: null, savedAt: at, updatedAt: at });
const SAMPLES_SAVED = [
  sampleSaved("sample-saved", "chana-masala", ["cm-tofu"], "2026-11-24T18:00:00.000Z"),
  sampleSaved("sample-saved-palak", "chana-palak", ["cp-paneer"], "2026-11-28T18:00:00.000Z"),
  sampleSaved("sample-saved-paratha", "aloo-paratha", [], "2026-11-26T18:00:00.000Z"),
];
/** Today's protein, as Home shows it. The demo has no food diary, so it starts from an example. */
const DAY = { eaten: 21, goal: 35 };

// ------------------------------------------------------------ state

let state = (() => {
  const loaded = load();
  const base = { v: 2, current: "start", drafts: {}, batches: [], saved: [], goals: [], flags: [], flagTerms: [], name: "", defaultServings: null, theme: "light", onboarded: false, events: [] };
  if (!loaded || (loaded.v !== 1 && loaded.v !== 2)) return base;
  const split = splitRecords({ batches: loaded.batches ?? [], saved: loaded.saved ?? [] });
  return {
    ...base, ...loaded, v: 2, ...split,
    drafts: loaded.v === 2 ? loaded.drafts ?? {} : {}, // version 1 drafts used the old screen model
    // Older saves had one nutrition focus; it carries over as one goal.
    goals: Array.isArray(loaded.goals) ? GOAL_IDS.filter((g) => loaded.goals.includes(g)) : GOAL_IDS.includes(loaded.focus) ? [loaded.focus] : [],
    flagTerms: Array.isArray(loaded.flagTerms) ? [...new Set(loaded.flagTerms.map(cleanTerm).filter(Boolean))].slice(0, 12) : [],
    name: cleanName(loaded.name),
    flags: Array.isArray(loaded.flags) ? loaded.flags.filter((k) => FAMILY_KEYS.includes(k)) : [],
    defaultServings: Number.isInteger(loaded.defaultServings) && loaded.defaultServings >= 1 && loaded.defaultServings <= MAX_PORTIONS ? loaded.defaultServings : null,
    theme: "light", // the mode the design is made in; there's no Appearance setting
    onboarded: loaded.onboarded === true,
    events: loaded.events ?? [],
  };
})();
const hashId = (h) => { const id = String(h).replace(/^#\/?/, ""); return JOURNEYS.some((j) => j.id === id) ? id : ALIASES[id] ?? null; };
const isMobile = () => window.matchMedia("(max-width: 760px)").matches;
{
  const fromHash = hashId(location.hash);
  if (fromHash) { state.current = fromHash; if (fromHash === "onboarding") state.drafts.onboarding = seedDraft("onboarding"); }
  // First visit: onboarding. It only sets preferences, so nothing saved is touched.
  else if (!state.onboarded) { state.current = "onboarding"; state.drafts.onboarding = seedDraft("onboarding"); }
  else if (isMobile()) { state.current = "start"; draft().tab = "home"; }
}

let storageNotice = null;
let railOpen = false;
let flashRail = null;
let nav = { kind: "push" }; // how the last action moved: "push" | "return" | "tab" | null (in place)
let focusAfter = null;
let activator = null;
let nameEditing = false;
let termDraft = "";
let termError = null;
let termOpen = false; // the Other ingredient chip is a search field
let servingsEditing = false; // the Other chip is a number field
let servingsError = null;

function seedDraft(id) { return normalize(JOURNEYS.find((j) => j.id === id).seed()); }
function normalize(d) {
  d.tab = TABS.some((t) => t.id === d.tab) ? d.tab : "home";
  d.stacks ??= {};
  for (const t of TABS) if (!Array.isArray(d.stacks[t.id]) || !d.stacks[t.id].length) d.stacks[t.id] = [root(t.id)];
  return d;
}
function draft() { return normalize(state.drafts[state.current] ??= seedDraft(state.current)); }
const stack = () => draft().stacks[draft().tab];
const top = () => stack().at(-1);
const recEntry = () => [...stack()].reverse().find((e) => e.screen === "recipe") ?? null;
const rs = (e) => ({ portions: e.portions, applied: e.applied ?? [], versionKey: e.versionKey ?? null });
const focusNutrient = () => (state.goals.length ? state.goals : null);
/** Everything someone avoids: allergen families plus ingredients they typed, as "term:onion". */
const avoid = () => [...state.flags, ...state.flagTerms.map((t) => `term:${t}`)];
const goalLabel = (id) => GOALS.find((g) => g.id === id)?.label ?? id;
const goalsText = () => listText(state.goals.map((g) => lowerFirst(goalLabel(g))));
const allHistory = () => [SAMPLE_BATCH, ...state.batches].sort((a, b) => (b.cookedAt ?? b.savedAt).localeCompare(a.cookedAt ?? a.savedAt));
const findHistory = (id) => allHistory().find((b) => b.id === id) ?? null;
const findSaved = (id) => state.saved.find((f) => f.id === id) ?? SAMPLES_SAVED.find((f) => f.id === id) ?? null;
/** Saved list: your saves, then the demo recipes. */
const savedList = () => [...state.saved, ...SAMPLES_SAVED];
const uid = (p) => `${p}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
const plural = (n, one, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;
const lowerFirst = (t) => String(t ?? "").replace(/^./, (c) => c.toLowerCase());
const listText = (xs) => (xs.length < 2 ? xs.join("") : `${xs.slice(0, -1).join(", ")} and ${xs.at(-1)}`);
const upperFirst = (t) => String(t ?? "").replace(/^./, (c) => c.toUpperCase());
/** First letter for an image frame's placeholder, used when its photo is missing or fails to load. */
const ini = (t) => esc(String(t ?? "").replace(/<[^>]+>/g, "").trim().charAt(0).toUpperCase());

function persist() {
  const where = save(state);
  storageNotice = where === "local" ? null
    : where === "session" ? "This browser isn't keeping data between visits, so saving lasts for this tab only."
    : "This browser isn't allowing storage. Changes last until you close or reload the tab.";
  return where;
}
function logEvent(type, data = {}) {
  state.events.push({ type, journey: state.current, at: new Date().toISOString(), ...data });
  if (state.events.length > 300) state.events.splice(0, state.events.length - 300);
}

// ------------------------------------------------------------ navigation

const scrollEl = () => document.getElementById("phone-scroll");
const pageScrolls = () => getComputedStyle(scrollEl()).overflowY === "visible";
const getScroll = () => (pageScrolls() ? window.scrollY : scrollEl().scrollTop);
const setScroll = (y) => { if (pageScrolls()) window.scrollTo(0, y); else scrollEl().scrollTop = y; };

function leave() { const t = top(); t.scroll = getScroll(); t.focusKey = activator; }
function push(entry) { leave(); stack().push(entry); nav = { kind: "push" }; }
function popTo(index) { stack().splice(index + 1); nav = { kind: "return" }; }
function pop() { if (stack().length > 1) popTo(stack().length - 2); }

// ------------------------------------------------------------ actions

const actions = {
  journey(id) {
    if (!JOURNEYS.some((j) => j.id === id)) return;
    leave();
    state.current = id;
    // The Onboarding checkpoint always starts at step 1; it never resets preferences.
    if (id === "onboarding") state.drafts.onboarding = seedDraft("onboarding");
    nav = { kind: "return" };
    history.replaceState(null, "", `#/${id}`);
  },
  restart() {
    state.drafts[state.current] = seedDraft(state.current);
    nav = { kind: "push", keepRail: true };
    flashRail = `Restarted “${JOURNEYS.find((j) => j.id === state.current).label}”. Saved recipes and cooking history are kept.`;
  },
  railToggle() { railOpen = !railOpen; nav = null; },
  onboardNext() { top().step = Math.min(ONBOARDING.length - 1, (top().step ?? 0) + 1); nav = { kind: "push", keepFocus: false }; },
  onboardBack() { top().step = Math.max(0, (top().step ?? 0) - 1); },
  toggleGoal(id) {
    if (!GOAL_IDS.includes(id)) return;
    state.goals = state.goals.includes(id) ? state.goals.filter((g) => g !== id) : [...state.goals, id];
    logEvent("goals_set", { goals: state.goals });
    nav = null; focusAfter = `[data-action="toggleGoal"][data-args='${JSON.stringify([id])}']`;
  },
  toggleFlag(k) {
    if (!FAMILY_KEYS.includes(k)) return;
    state.flags = state.flags.includes(k) ? state.flags.filter((x) => x !== k) : FAMILY_KEYS.filter((x) => x === k || state.flags.includes(x));
    logEvent("flags_set", { flags: state.flags });
    nav = null; focusAfter = `[data-action="toggleFlag"][data-args='${JSON.stringify([k])}']`;
  },
  openTerm() { termOpen = true; termDraft = ""; termError = null; nav = null; focusAfter = "#flag-term"; },
  closeTerm() { termOpen = false; termDraft = ""; termError = null; nav = null; focusAfter = '[data-action="openTerm"]'; },
  /** Enter, or a suggestion picked: the ingredient joins the other selections and the field closes. */
  addTerm() {
    const t = cleanTerm(termDraft);
    nav = null; focusAfter = "#flag-term";
    if (!t) { termError = "Type an ingredient, like onion or garlic."; return; }
    const fam = ALLERGEN_FAMILIES.find((f) => f.label.toLowerCase() === t || f.key === t);
    if (fam) { termError = `${upperFirst(fam.label)} is already a choice here. Tap it to select it.`; return; }
    termError = null; termDraft = ""; termOpen = false;
    if (!state.flagTerms.includes(t)) state.flagTerms = [...state.flagTerms, t].slice(0, 12);
    logEvent("flag_terms_set", { terms: state.flagTerms });
    focusAfter = `[data-action="removeTerm"][data-args='${JSON.stringify([t])}']`;
  },
  removeTerm(t) { state.flagTerms = state.flagTerms.filter((x) => x !== t); nav = null; focusAfter = '[data-action="openTerm"], #flag-term'; },
  setServings(n) {
    state.defaultServings = Number.isInteger(n) && n >= 1 && n <= MAX_PORTIONS ? n : null;
    logEvent("default_servings_set", { servings: state.defaultServings });
    servingsEditing = false; servingsError = null;
    nav = null; focusAfter = `[data-action="setServings"][data-args='${JSON.stringify([n])}']`;
  },
  servingsOther() { servingsEditing = true; servingsError = null; nav = null; focusAfter = "#servings-other"; },
  /** Enter in the Other field: keep a valid number, or close the field when it's empty. */
  servingsOtherDone() {
    const el = document.getElementById("servings-other");
    const raw = el ? el.value : "";
    nav = null;
    if (String(raw).trim() === "") { servingsEditing = false; servingsError = null; focusAfter = '[data-action="servingsOther"]'; return; }
    const p = parseCount(raw, { noun: "servings" });
    if (!p.ok) { servingsError = p.error; focusAfter = "#servings-other"; return; }
    state.defaultServings = p.value; servingsEditing = false; servingsError = null;
    logEvent("default_servings_set", { servings: p.value });
    focusAfter = '[data-action="servingsOther"]';
  },
  editName() { nameEditing = true; nav = null; focusAfter = "#profile-name"; },
  saveName() { state.name = cleanName(state.name); nameEditing = false; nav = null; focusAfter = "#name-edit"; },
  onboardDone(how = "done") {
    state.onboarded = true;
    state.name = cleanName(state.name);
    logEvent("onboarding_" + how, { step: top().step, goals: state.goals, flags: state.flags, named: !!state.name });
    // Hand off to Home in the Explore recipes checkpoint, so a reload doesn't restart onboarding.
    leave();
    state.current = "start";
    state.drafts.start = seedDraft("start");
    history.replaceState(null, "", "#/start");
    nav = { kind: "push" };
  },
  tab(id) {
    const d = draft();
    if (d.tab === id) {
      if (stack().length === 1) { nav = null; focusAfter = "h1"; setScroll(0); return; }
      d.stacks[id] = [stack()[0]]; d.stacks[id][0].scroll = 0;
      nav = { kind: "push", keepFocus: true };
      return;
    }
    leave();
    d.tab = id;
    nav = { kind: "tab" };
  },
  explore() {
    const d = draft();
    leave();
    d.tab = "home"; d.stacks.home = [d.stacks.home[0]];
    nav = { kind: "push" };
  },
  back() { const t = top(); if (t.screen === "preview" || t.screen === "swaps") logEvent("closed_" + t.screen, { recipe: recEntry()?.recipeId }); pop(); },
  open(id) { if (getRecipe(id)) push(recipeEntry(id)); },
  allRecipes() { push({ screen: "all" }); },
  category(id) { push({ screen: "all", category: id }); },
  clearSearch() { top().query = ""; nav = null; focusAfter = "#search"; },
  /** The chip on Home's lead: the recipe as written, with every way to change it already open. */
  openLeadSwaps() {
    const it = homeLead(homeRecs());
    push({ ...recipeEntry(it.recipe.id, { suggest: it.option }), portions: it.portions });
    push({ screen: "swaps", filter: "all", ask: "" });
  },
  /** Home's lead: opens on the version its chip names. "As it is" is one tap away on the recipe. */
  openLead() {
    const it = homeLead(homeRecs());
    const base = { portions: it.portions, applied: [], versionKey: null };
    const target = it.option ? compare(it.recipe, base, it.option).target : base;
    push({ ...recipeEntry(it.recipe.id, { applied: [...target.applied], versionKey: target.versionKey ?? null, suggest: it.option }), portions: it.portions });
    logEvent("recommendation_opened", { recipe: it.recipe.id, rank: 1, option: it.option, goals: state.goals, flags: avoid(), personalised: rec_personalised() });
  },
  /** Every other dish opens as written, with the suggested change among its choices. */
  openRec(id) {
    const it = homeRecs().items.find((x) => x.recipe.id === id);
    if (!it) return;
    push({ ...recipeEntry(id, { suggest: it.option }), portions: it.portions });
    logEvent("recommendation_opened", { recipe: id, option: it.option, goals: state.goals, flags: avoid(), personalised: rec_personalised() });
  },
  searchFor(q) { top().query = q; nav = null; focusAfter = "#search"; },
  /** The recipe's version switch. Each choice starts from the original, so none of them stack. */
  choose(option) {
    const e = recEntry();
    const recipe = getRecipe(e.recipeId);
    const base = { portions: e.portions, applied: [], versionKey: null };
    const target = option ? compare(recipe, base, option).target : base;
    if (checkTarget(recipe, target).status === "blocked") return;
    e.applied = [...target.applied]; e.versionKey = target.versionKey ?? null; e.note = null;
    logEvent("version_applied", { recipe: e.recipeId, option, portions: e.portions, from: "switch" });
    nav = null; focusAfter = '.picks [aria-pressed="true"]';
  },
  swaps() { push({ screen: "swaps", filter: "all", ask: "" }); },
  filter(f) { top().filter = f; nav = null; },
  /** Taking out the only change in a version is just the original: no preview needed. */
  revertOriginal() {
    const e = recEntry();
    if (!e.applied.length && !e.versionKey) return;
    if (checkTarget(getRecipe(e.recipeId), { portions: e.portions, applied: [], versionKey: null }).status === "blocked") return;
    e.applied = []; e.versionKey = null;
    e.note = "Back to the original.";
    logEvent("reverted_to_original", { recipe: e.recipeId });
    popTo(stack().indexOf(e));
    e.focusKey = null; focusAfter = "#panel";
  },
  preview(option) {
    const e = recEntry();
    logEvent("previewed", { recipe: e.recipeId, option, portions: e.portions });
    push({ screen: "preview", option });
  },
  apply() {
    const e = recEntry();
    const recipe = getRecipe(e.recipeId);
    const c = compare(recipe, rs(e), top().option);
    if (c.check.status === "blocked") return;
    e.applied = [...c.target.applied];
    e.versionKey = c.target.versionKey ?? null;
    e.note = null;
    logEvent("version_applied", { recipe: e.recipeId, option: c.option, status: c.check.status, portions: e.portions });
    popTo(stack().indexOf(e));
    e.focusKey = null;
    focusAfter = "#panel";
  },
  step(delta) {
    const e = top(); setPortions(e, String((e.portions ?? 0) + Number(delta)));
    e.portionsInput = null; // the stepper never leaves a rejected number in the field
    nav = null;
  },
  save() {
    const e = recEntry();
    const recipe = getRecipe(e.recipeId);
    if (checkTarget(recipe, rs(e)).status === "blocked") return;
    const res = saveFavorite(state.saved, { ...rs(e), recipeId: e.recipeId, now: new Date().toISOString(), newId: () => uid("s") });
    state.saved = res.list;
    logEvent("saved", { recipe: e.recipeId, applied: e.applied, portions: e.portions, created: res.created });
    const where = persist();
    top().note = (res.created ? "Saved. Find it under Saved." : "Already in Saved at this size.") + (where === "memory" ? " This browser isn't allowing storage, so it lasts until the tab closes." : "");
    nav = null; focusAfter = top().screen === "finish" ? "#finish-status" : "#save-status";
  },
  cook() {
    const e = recEntry();
    if (checkTarget(getRecipe(e.recipeId), rs(e)).status === "blocked") return;
    push({ screen: "cook", cookStep: null, cookJumped: false, logged: {} });
  },
  /** Moves one step forward or back. null is the page before step 1, when there is one. */
  cookGo(delta) {
    const c = top();
    const pages = cookPages(recEntry());
    const at = Math.max(0, pages.indexOf(c.cookStep ?? pages[0]));
    c.cookStep = pages[Math.min(pages.length - 1, Math.max(0, at + Number(delta)))];
    nav = null; focusAfter = "h1"; setScroll(0);
  },
  cookIngredients() { top().cookJumped = true; nav = null; focusAfter = "h1"; setScroll(0); },
  cookReturn() { top().cookJumped = false; nav = null; focusAfter = "h1"; setScroll(0); },
  doneCooking() {
    const e = recEntry(); const c = top();
    const res = saveVersion(state.batches, {
      saved: c.logged ?? {}, recipeId: e.recipeId, portions: e.portions, applied: e.applied, versionKey: e.versionKey,
      cooked: true, now: new Date().toISOString(), madeFrom: e.madeFrom ?? null, newId: () => uid("b"),
    });
    state.batches = res.batches; c.logged = res.saved;
    logEvent("version_cooked", { recipe: e.recipeId, applied: e.applied, portions: e.portions, created: res.created });
    persist();
    push({ screen: "finish", historyId: res.record.id, packInput: null, packError: null, packed: false });
  },
  packStep(delta) {
    const f = top(); const b = findHistory(f.historyId);
    const cur = parseCount(f.packInput ?? String(b.containers ?? b.plannedPortions), { max: 24, noun: "containers" });
    f.packInput = String(Math.min(24, Math.max(1, (cur.ok ? cur.value : b.plannedPortions) + Number(delta))));
    f.packError = null; f.packed = false; nav = null; focusAfter = "#pack-containers";
  },
  packSave() {
    const f = top(); const b = findHistory(f.historyId);
    const p = parseCount(f.packInput ?? String(b.plannedPortions), { max: 24, noun: "containers" });
    if (!p.ok) { f.packError = p.error; nav = null; focusAfter = "#pack-containers"; return; }
    state.batches = state.batches.map((x) => (x.id === b.id ? { ...x, containers: p.value } : x));
    f.packed = true; f.packError = null;
    logEvent("packed", { batch: b.id, containers: p.value });
    persist();
    nav = null; focusAfter = "#pack-status";
  },
  finish() {
    const e = recEntry();
    e.note = "Added to your cooking history.";
    popTo(stack().indexOf(e));
    e.focusKey = null; focusAfter = "#start-cooking";
  },
  savedItem(id) { push({ screen: "savedItem", id, copyInput: null, copyError: null, note: null }); },
  openSaved() {
    const f = findSaved(top().id);
    if (!f || !getRecipe(f.recipeId)) return;
    push(recipeEntry(f.recipeId, { portions: f.portions, applied: [...f.applied], versionKey: f.versionKey ?? null, fromSaved: f.id }));
    logEvent("reopened", { saved: f.id });
  },
  copyStep(delta) {
    const t = top(); const f = findSaved(t.id);
    const cur = parseCount(t.copyInput ?? String(f.portions));
    t.copyInput = String(Math.min(MAX_PORTIONS, Math.max(1, (cur.ok ? cur.value : f.portions) + Number(delta))));
    t.copyError = null; t.note = null; nav = null; focusAfter = "#copy-portions";
  },
  copySave() {
    const t = top(); const f = findSaved(t.id);
    const recipe = getRecipe(f.recipeId);
    const p = parseCount(t.copyInput ?? String(f.portions));
    if (!p.ok) { t.copyError = p.error; nav = null; focusAfter = "#copy-portions"; return; }
    const check = checkTarget(recipe, { portions: p.value, applied: f.applied, versionKey: f.versionKey });
    if (check.status === "blocked") { t.copyError = check.reasons.join(" "); nav = null; focusAfter = "#copy-portions"; return; }
    const res = saveFavorite(state.saved, { recipeId: f.recipeId, portions: p.value, applied: f.applied, versionKey: f.versionKey, now: new Date().toISOString(), newId: () => uid("s"), copiedFrom: f.id });
    state.saved = res.list;
    logEvent("copied", { from: f.id, portions: p.value, created: res.created });
    persist();
    t.note = res.created ? `Saved a copy for ${plural(p.value, "serving")}. This one stays at ${f.portions}.` : `You already have this version saved for ${plural(p.value, "serving")}.`;
    nav = null; focusAfter = "#copy-status";
  },
  history() { push({ screen: "history" }); },
  historyItem(id) { push({ screen: "historyItem", id, againInput: null, againError: null, note: null }); },
  againStep(delta) {
    const t = top(); const b = findHistory(t.id);
    const cur = parseCount(t.againInput ?? String(b.plannedPortions));
    t.againInput = String(Math.min(MAX_PORTIONS, Math.max(1, (cur.ok ? cur.value : b.plannedPortions) + Number(delta))));
    t.againError = null; nav = null; focusAfter = "#again-portions";
  },
  again() {
    const t = top(); const b = findHistory(t.id);
    const recipe = getRecipe(b.recipeId);
    const p = parseCount(t.againInput ?? String(b.plannedPortions));
    if (!p.ok) { t.againError = p.error; nav = null; focusAfter = "#again-portions"; return; }
    const check = checkTarget(recipe, { portions: p.value, applied: b.applied ?? [], versionKey: b.versionKey ?? null });
    if (check.status === "blocked") { t.againError = check.reasons.join(" "); nav = null; focusAfter = "#again-portions"; return; }
    const a = againFrom({ ...b, applied: b.applied ?? [] }, p.value);
    logEvent("make_again", { from: b.id, portions: p.value });
    push(recipeEntry(b.recipeId, { portions: a.portions, applied: a.applied, versionKey: a.versionKey, madeFrom: b.sample ? null : b.id }));
  },
  saveFromHistory() {
    const t = top(); const b = findHistory(t.id);
    const res = saveFavorite(state.saved, { recipeId: b.recipeId, portions: b.plannedPortions, applied: b.applied ?? [], versionKey: b.versionKey ?? null, now: new Date().toISOString(), newId: () => uid("s") });
    state.saved = res.list; persist();
    t.note = res.created ? "Saved. Find it under Saved." : "Already in Saved at this size.";
    nav = null; focusAfter = "#history-status";
  },
  about() { push({ screen: "about", recipeId: recEntry()?.recipeId ?? null }); },
  /** Home's Edit: the goals and flags that shape Picked for you, on their own screen. Back shows Home updated. */
  editPrefs() { push({ screen: "prefs" }); },
  labels() { push({ screen: "labels" }); },
  credits() { push({ screen: "credits" }); },
};

function setPortions(e, raw) {
  const recipe = getRecipe(e.recipeId);
  e.portionsInput = raw; e.note = null;
  const p = parseCount(raw, { noun: "servings" });
  if (!p.ok) { e.portionsError = p.error; return; }
  const check = checkTarget(recipe, { ...rs(e), portions: p.value });
  if (check.status === "blocked") { e.portionsError = `${check.reasons.join(" ")} Kept at ${e.portions}.`; return; }
  e.portions = p.value; e.portionsError = null; e.portionsInput = null;
}

// ------------------------------------------------------------ small parts

const icon = (name, cls = "icon") => `<img class="${cls}" src="./assets/icons/${name}.svg" alt="" aria-hidden="true">`;
const args = (a) => esc(JSON.stringify(a));
function btn(label, action, { kind = "secondary", a = [], id = "", attrs = "", ic = "" } = {}) {
  return `<button type="button" class="btn btn--${kind}${ic ? " btn--with-icon" : ""}" data-action="${action}" data-args="${args(a)}" ${id ? `id="${id}"` : ""} ${attrs}>${ic ? icon(ic) : ""}<span>${label}</span></button>`;
}
function appbar(title, { back = true, close = null, right = "" } = {}) {
  const left = back ? `<button type="button" class="btn btn--icon" data-action="back" aria-label="Back">${icon("back")}</button>` : "<span></span>";
  const end = close ? `<button type="button" class="btn btn--icon" data-action="back" aria-label="${esc(close)}">${icon("close")}</button>` : right || "<span></span>";
  return `<div class="appbar">${close ? "<span></span>" : left}<span class="appbar__title">${esc(title)}</span>${end}</div>`;
}
const status = (text, id) => (text ? `<p class="flash" ${id ? `id="${id}" tabindex="-1"` : ""} role="status">${esc(text)}</p>` : "");
const minutes = (m) => (m ? `${m} min` : null);

/** Rounded per-serving figure as number and unit, so columns can align. */
function figure(v, n) {
  if (!v || v.mid == null) return null;
  const mid = n === "kcal" ? Math.round(v.mid / 10) * 10 : Math.round(v.mid);
  return { num: String(mid), unit: n === "kcal" ? "kcal" : "g" };
}
function range(v, n) {
  if (!v || v.mid == null || v.low == null) return null;
  const r = n === "kcal" ? (x) => Math.round(x / 10) * 10 : null;
  return r ? `${r(v.low)}–${r(v.high)} kcal` : `${Math.floor(v.low)}–${Math.ceil(v.high)} g`;
}
function numRows(per, list) {
  return list.map((n) => {
    const f = figure(per[n], n);
    return `<div class="num-row"><dt>${NUTRIENT_LABEL[n]}</dt>${f ? `<dd><span class="num">≈${f.num}</span><span class="unit">${f.unit}</span></dd>` : `<dd class="num-row__na">Unavailable</dd>`}</div>`;
  }).join("");
}

/** "Includes basmati rice", or null when the estimate covers only the dish. */
function includesShort(derived) {
  if (derived.recipe.model !== "catalogue") return null;
  const serve = derived.lines.filter((l) => l.group === "serve" && !l.omitted && l.entries.length)
    .flatMap((l) => l.entries.map((e) => (e.itemId ? ITEMS[e.itemId]?.short ?? ITEMS[e.itemId]?.name.toLowerCase() : e.label.toLowerCase())));
  return serve.length ? `Includes ${serve.join(" and ")}` : null;
}

function allergenItems(derived) {
  const d = disclosures(derived);
  const items = [];
  for (const [family, via] of d.contains) items.push(`Contains ${family} (${[...via].join(", ")}).`);
  for (const lc of d.labelChecks) items.push(`Check the ${lc.ingredient} label. ${lc.text}`);
  for (const u of d.unknown) items.push(`No allergen information for ${u}. Check the label.`);
  if (d.authoredOnly) items.push("Allergen tags in this recipe aren't verified. Check packaged labels.");
  return items;
}

const entryName = (e) => (e.itemId ? ITEMS[e.itemId]?.short ?? ITEMS[e.itemId]?.name ?? e.itemId : e.label);
/** Amounts and names. What your change added sits on colour with its drawing; everything else stays plain. */
function ingredientList(derived) {
  const row = (l) => {
    if (l.omitted) return `<li class="ing ing--omitted"><span class="ing__qty">—</span><span class="ing__name">Left out</span></li>`;
    return l.entries.map((e) => {
      const notes = [e.prep, e.state === "dry" ? "weighed uncooked" : null, l.optional ? "optional" : null,
        l.scaling === "taste" && derived.factor !== 1 ? "scaled; adjust to taste" : null,
        l.scaling === "pan" && derived.factor > 1 ? "for the pan; a wider pan may need less" : null].filter(Boolean);
      const yours = l.addedBy || l.changedBy.length;
      return `<li class="ing${yours ? ` ing--yours ${fieldClass(e.itemId)}` : ""}"><span class="ing__qty">${esc(qty(e.qty, e.unit))}</span><span class="ing__name">${esc(upperFirst(entryName(e)))}${yours ? `<span class="visually-hidden"> (your change)</span>` : ""}${notes.length ? `<span class="ing__note">${esc(notes.join("; "))}</span>` : ""}</span>${yours ? drawing(e.itemId) : ""}</li>`;
    }).join("");
  };
  const list = (ls) => `<ul class="ingredients">${ls.map(row).join("")}</ul>`;
  // Spices and oil wait in a drawer, unless the change is one of them.
  const tucked = (l) => derived.recipe.model === "catalogue" && ["spices", "staples"].includes(l.group) && !l.addedBy && !l.changedBy.length;
  const rest = derived.lines.filter(tucked);
  return `${list(derived.lines.filter((l) => !tucked(l)))}${rest.length ? `<details class="disclosure"><summary>From the masala dabba</summary>${list(rest)}</details>` : ""}`;
}

/** Method text with durations set in bold so the steps can be skimmed. */
const DURATION = /\b(?:about |for |up to )?\d+(?:\.\d+)?(?: to \d+)? (?:seconds|minutes?|hours?)\b/g;
const skim = (t) => esc(t).replace(DURATION, (m) => `<strong class="strong">${m}</strong>`);

function servingsControl(e) {
  const minus = `<button type="button" class="btn btn--step" data-action="step" data-args="[-1]" aria-label="One fewer serving" ${e.portions <= 1 ? "disabled" : ""}>−</button>`;
  const plus = `<button type="button" class="btn btn--step" data-action="step" data-args="[1]" aria-label="One more serving" ${e.portions >= MAX_PORTIONS ? "disabled" : ""}>+</button>`;
  return `<div class="servings">
    <label class="servings__label" for="portions">Servings</label>
    <div class="stepper">${minus}<input id="portions" class="stepper__input" type="text" inputmode="numeric" autocomplete="off" value="${esc(e.portionsInput ?? e.portions)}" data-input="portions" ${e.portionsError ? 'aria-invalid="true" aria-describedby="portions-error"' : ""}>${plus}</div>
    ${e.portionsError ? `<p class="error" id="portions-error" role="alert">${esc(e.portionsError)}</p>` : ""}
  </div>`;
}

// ------------------------------------------------------------ flags (Profile: ingredients to flag)
// Flags only point at tags in the data. Nothing here says a dish is safe.

const flagNames = (hits) => listText(hits.map((h) => h.label));
/** Flagged families a version of a recipe lists. */
const recipeFlags = (recipe, st) => (avoid().length ? flaggedIn(derive(recipe, st), avoid()) : []);
/** Flagged families a change adds that the current version doesn't already list. */
function rowFlags(r) {
  if (!avoid().length) return [];
  const had = new Set(flaggedIn(r.compare.before, avoid()).map((h) => h.key));
  return flaggedIn(r.compare.after, avoid()).filter((h) => !had.has(h.key));
}
/** Flagged rows go last; order is otherwise kept. */
const flaggedLast = (rows) => [...rows.filter((r) => !rowFlags(r).length), ...rows.filter((r) => rowFlags(r).length)];
/** Small card marker: "Contains dairy". */
function cardFlag(recipe, st) {
  const hits = recipeFlags(recipe, st);
  return hits.length ? `<span class="flag">Contains ${esc(flagNames(hits))}</span>` : "";
}
/** Recipe and cook screens: what this version lists from the flagged families, always with "check the label". */
function flagCallout(derived) {
  if (!avoid().length) return "";
  const hits = flaggedIn(derived, avoid());
  if (!hits.length) return `<p class="note" id="flag-note">Nothing you avoid is listed. Still check labels.</p>`;
  // "(tofu)" says which ingredient carries a family; a typed ingredient names itself, so it isn't repeated.
  const via = [...new Set(hits.flatMap((h) => h.via))].filter((v) => !hits.some((h) => h.label.toLowerCase() === v));
  return `<p class="callout callout--allergen" id="flag-note"><span class="strong">Lists ${esc(flagNames(hits))}, which you avoid</span>${via.length ? ` (${esc(listText(via))})` : ""}. Check labels.</p>`;
}

/** The ingredient a change is about, for its circle: the item it adds, swaps in or leaves out. */
/** For a photo only: the catalogue ingredient named first in a title, like paneer in "Use 600 g paneer instead of 400 g". */
function itemNamedIn(title) {
  const t = ` ${String(title ?? "").toLowerCase().replace(/[^a-z ]/g, " ")} `;
  let best = null, at = Infinity;
  for (const [id, it] of Object.entries(ITEMS)) for (const n of [it.short, it.name.split(/[,(]/)[0].trim()]) {
    const i = n ? t.indexOf(` ${n.toLowerCase()} `) : -1;
    if (i >= 0 && (i < at || (i === at && n.length > (best?.n.length ?? 0)))) { at = i; best = { id, n }; }
  }
  return best?.id ?? null;
}

function swapIngredient(recipe, option, fallback) {
  const s = option.kind === "bundle" ? getSwap(getBundle(option.id)?.swaps?.[0]) : option.kind === "swap" || option.kind === "remove" ? getSwap(option.id) : null;
  const item = (s ? s.add?.[0]?.item ?? s.replace?.with?.[0]?.item ?? recipe.raw.ingredients?.find((i) => i.slot === s.omit)?.item ?? null : null)
    ?? itemNamedIn(fallback);
  return { id: item, name: item ? ITEMS[item]?.short ?? ITEMS[item]?.name ?? item : fallback };
}

/** A full-width swap row: the change, one outcome, a practical cost. The row previews. */
function swapRow(r, { prefix = "row" } = {}) {
  const id = `${prefix}-${JSON.stringify(r.option).replace(/[^a-z0-9]/gi, "")}`;
  const flags = rowFlags(r);
  const flagKeys = new Set(flags.map((f) => f.label));
  const cost = [...r.cost, ...r.adds.filter((a) => !flagKeys.has(a)).map((a) => `adds ${a}`)].map(upperFirst);
  const st = r.status === "blocked" ? `Not available: ${r.reasons.join(" ")}` : r.status === "untested" ? "Untested with your current changes" : null;
  const ing = swapIngredient(r.compare.before.recipe, r.option, r.title);
  return `<li><button type="button" class="swap-row${flags.length ? " is-flagged" : ""}" data-action="preview" data-args="${args([r.option])}" aria-label="${esc(r.aria)}" aria-describedby="${id}">
    ${ingredientAvatar(ing.id, ing.name)}
    <span class="swap-row__text" id="${id}">
      ${flags.length ? `<span class="swap-row__flag flag">Adds ${esc(flagNames(flags))}, which you avoid. Check the label.</span>` : ""}
      <span class="swap-row__title">${esc(r.title)}</span>
      ${r.detail && !(r.replaces.length && /^Replace /.test(r.title)) ? `<span class="swap-row__detail">${esc(r.detail)}</span>` : ""}
      ${r.met?.length ? `<span class="swap-row__goals">${r.met.map((m) => `<span class="pill pill--good">${esc(goalText(m))}</span>`).join("")}</span>` : r.outcome ? `<span class="swap-row__outcome">${esc(r.outcome)}</span>` : ""}
      ${cost.length ? `<span class="swap-row__cost">${esc(cost.join(" · "))}</span>` : ""}
      ${r.replaces.length && !/^Replace /.test(r.title) ? `<span class="swap-row__state">Replaces: ${esc(r.replaces.join(", "))}</span>` : ""}
      ${st ? `<span class="swap-row__state">${esc(st)}</span>` : ""}
    </span>
    ${icon("next", "icon swap-row__go")}
  </button></li>`;
}

// ------------------------------------------------------------ Home
// One suggestion fills the first view: a photo, the number your change is worth, and one line.
// Other picks (recommend() in the engine) and well-known dishes follow underneath.


const original = (r) => ({ portions: openPortions(r), applied: [], versionKey: null });
/** Time and servings, set as two quiet facts. */
function metaLine(mins, portions) {
  return `<span class="meta-line">${mins ? `<span class="meta-line__item">${icon("clock", "icon icon--meta")}${esc(minutes(mins))}</span>` : ""}<span class="meta-line__item">${esc(plural(portions, "serving"))}</span></span>`;
}
function recipeRow(r) {
  const p = dishPhoto(r.id);
  return `<li><button type="button" class="row row--thumb" data-action="open" data-args="${args([r.id])}">
    <span class="row__text"><span class="row__title">${esc(r.title)}</span><span class="row__sub">${esc(r.subtitle)}</span>${metaLine(r.minutes, openPortions(r))}${cardFlag(r, original(r))}</span>
    ${p ? `<span class="thumb" data-initial="${ini(r.title)}">${photo({ ...p, alt: "" }, { sizes: "80px" })}</span>` : `<span class="thumb is-missing" data-initial="${ini(r.title)}" aria-hidden="true"></span>`}
  </button></li>`;
}

const rec_personalised = () => !!(state.goals.length || avoid().length);
const flagLabels = (keys) => listText(keys.map((k) => (String(k).startsWith("term:") ? k.slice(5) : ALLERGEN_FAMILIES.find((f) => f.key === k)?.label ?? k)));

function homeRecs() {
  return recommend({ focus: focusNutrient(), flags: avoid(), portionsFor: (r) => openPortions(r) });
}
/** Home's lead: the best pick that has a photo. With no preferences set, the change that explains Apnao fastest. */
function homeLead(rec) {
  if (!rec.personalised) { const r = getRecipe(FEATURE.recipeId); return { recipe: r, option: { kind: "swap", id: FEATURE.swapId }, portions: openPortions(r) }; }
  return rec.items.find((it) => dishPhoto(it.recipe.id)) ?? rec.items[0] ?? null;
}

/** A dish in the two-column grid: photo, name and one short line. The drawing shows only on a change. */
function dishCard(r, { action, a, line, item = null, flag = "", sample = false }) {
  return `<li><button type="button" class="card" data-action="${action}" data-args="${args(a)}">
    <span class="card__pic">${cardImage(r?.id, r?.title)}${item ? drawing(item, "card__cut") : ""}</span>
    <span class="card__name">${esc(String(r?.title).replace(/ \(.*\)$/, ""))}</span>
    <span class="card__line">${esc(line)}${sample ? " · example" : ""}</span>${flag}
  </button></li>`;
}

/** Ways in by the kind of dish. Rice is every dish cooked with it. */
const line = (paths) => `<svg viewBox="0 0 48 48" width="48" height="48" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths}</svg>`;
const BOWL = '<path d="M7 25h34c0 8.5-6 14-17 14S7 33.5 7 25Z"/><path d="M18 39v2.5h12V39"/>';
// Placeholders, one line drawing for each kind of dish, until the hand-drawn set replaces them.
const CATEGORIES = [
  { id: "rotis", label: "Rotis", ids: ["aloo-paratha", "pav-bhaji"], art: line('<circle cx="24" cy="24" r="17"/><path d="M17 17.5c1.5-1 3-1 4 0M28 15.5c1.200-.6 2.400-.4 3 .5M14.5 26c1-1 2.5-1 3.5 0M25 24.5c1.5-1 3.5-1 4.5.2M31.5 29c1-.6 2-.5 2.600.3M21 33c1.300-.8 2.800-.8 3.800.2"/>') },
  { id: "dals", label: "Dals", ids: ["masoor-dal", "chana-masala", "chana-palak"], art: line(`${BOWL}<path d="M17 19c-2-2.5 2-4.5 0-7M24 19c-2-2.5 2-4.5 0-7M31 19c-2-2.5 2-4.5 0-7"/>`) },
  { id: "sabzis", label: "Sabzis", ids: ["paneer-bhurji", "paneer-butter-masala", "chana-palak", "pav-bhaji", "goat-curry"], art: line('<path d="M10 21h28l-2.5 14a4 4 0 0 1-4 3.5h-15a4 4 0 0 1-4-3.5L10 21Z"/><path d="M10 25c-6-.5-6-7 0-6M38 25c6-.5 6-7 0-6M14 21c0-4 4-6 7-4 1-4.5 8-4.5 9 0 3-1 5 1 4.5 4"/>') },
  { id: "rice", label: "Rice", ids: ["chana-masala", "masoor-dal", "chana-palak", "punjabi-kadhi", "goat-curry"], art: line(`${BOWL}<path d="M10 25c1-8 7-13 14-13s13 5 14 13M18 20l2.5-1.5M25 17l2.5 1.5M29 22l2-1.5M22 23l2.5.3"/>`) },
  { id: "drinks", label: "Drinks", ids: ["masala-chai"], art: line('<path d="M13 18h20l-2 20a2.5 2.5 0 0 1-2.5 2.300h-11A2.5 2.5 0 0 1 15 38l-2-20ZM32.5 22.5c7-.5 7 9.5-1.200 9.5M14 25h18M19.5 13c-2-2 2-3.5 0-5.5M26.5 13c-2-2 2-3.5 0-5.5"/>') },
];

const greeting = () => { const h = new Date().getHours(); return h < 12 ? "Morning" : h < 17 ? "Afternoon" : "Evening"; };
const proteinOf = (r, st) => perShare(potNutrition(derive(r, st)), st.portions).protein?.mid;

function screenHome() {
  const lead = homeLead(homeRecs());
  const goals = GOALS.filter((g) => state.goals.includes(g.id)).map((g) => lowerFirst(g.label));
  const picked = [...(goals.length ? [listText(goals)] : []), ...(avoid().length ? [`no ${flagLabels(avoid())}`] : [])].join(", ");
  const saved = [...savedList()].sort((a, b) => (b.updatedAt ?? b.savedAt).localeCompare(a.updatedAt ?? a.savedAt)).filter((f) => getRecipe(f.recipeId)).slice(0, 3);
  return `<div class="screen screen--root screen--home">
    <div class="greet">
      <h1 class="greet__name" tabindex="-1">${greeting()}${state.name ? `, ${esc(state.name.split(" ")[0])}` : ""}</h1>
      <div class="day" role="img" aria-label="Protein today: ${DAY.eaten} of ${DAY.goal} grams"><span class="day__num">${DAY.eaten} / ${DAY.goal} g</span><span class="day__bar"><span style="width:${Math.round((DAY.eaten / DAY.goal) * 100)}%"></span></span><span class="day__label">protein today</span></div>
    </div>
    <section aria-labelledby="tonight-h">
      <h2 class="home__h" id="tonight-h">Cook this tonight</h2>
      ${lead ? homeLeadCard(lead) : `<p class="body">Every dish lists something you avoid. <button type="button" class="btn btn--link" data-action="allRecipes" data-args="[]">See them all</button></p>`}
      ${picked ? `<p class="note home__why">Picked for ${esc(picked)}. ${avoid().length ? "Always check labels. " : ""}<button type="button" class="btn btn--link" id="prefs-edit" data-action="editPrefs" data-args="[]">Change</button></p>` : ""}
    </section>
    <section aria-labelledby="browse-h">
      <h2 class="home__h" id="browse-h">Browse by dish</h2>
      <ul class="strip">${CATEGORIES.map((c) => `<li><button type="button" class="kind" data-action="category" data-args="${args([c.id])}"><span class="kind__tile">${c.art}</span><span class="kind__name">${c.label}</span></button></li>`).join("")}</ul>
    </section>
    <section aria-labelledby="saved-h">
      <h2 class="home__h" id="saved-h">Your saved</h2>
      <ul class="strip">${saved.map(savedCard).join("")}</ul>
    </section>
  </div>`;
}

/** Tonight's dish. The photo opens the recipe, and the chip goes straight to its swaps. */
function homeLeadCard(it) {
  const p = dishPhoto(it.recipe.id);
  const base = { portions: it.portions, applied: [], versionKey: null };
  const info = it.option ? optionInfo(it.recipe, it.option, it.portions) : null;
  const m = metricOf(derive(it.recipe, base), it.portions);
  const d = it.option ? metricDelta(compare(it.recipe, base, it.option), metricOf(compare(it.recipe, base, it.option).after, it.portions), it.portions) : null;
  const what = info ? (/^No /.test(info.label) ? lowerFirst(info.label) : `+ ${lowerFirst(info.label)}`) : "";
  const gain = d ? ` → ${d.text}${["protein", "fiber"].includes(m.key) ? ` ${m.key}` : ""}` : "";
  return `<div class="tonight">
    ${p ? photo({ ...p, alt: "" }, { eager: true, cls: "tonight__photo" }) : ""}
    <button type="button" class="tonight__open" data-action="openLead" data-args="[]" aria-label="${esc(`${it.recipe.title}: ${m.num} ${m.unit} ${m.words}. Open recipe`)}">
      <span class="tonight__name">${esc(it.recipe.title.replace(/ \(.*\)$/, ""))}</span>
      <span class="tonight__per">${esc(`${m.num} ${m.unit} ${m.words}`)}</span>
    </button>
    ${info ? `<button type="button" class="tonight__swap" data-action="openLeadSwaps" data-args="[]" aria-label="${esc(`See swaps: ${what}${gain}`)}">${esc(what + gain)}</button>` : ""}
  </div>`;
}

/** One saved version: the dish, what you changed, and the protein it gives. */
function savedCard(f) {
  const r = getRecipe(f.recipeId);
  const st = { portions: f.portions, applied: f.applied ?? [], versionKey: f.versionKey ?? null };
  const c = st.applied.length || st.versionKey ? compare(r, { ...st, applied: [], versionKey: null }, { kind: "state", applied: st.applied, versionKey: st.versionKey }) : null;
  const added = c ? changeLines(r, c).find((l) => !l.out)?.item : null;
  const protein = proteinOf(r, st);
  return `<li><button type="button" class="kept" data-action="savedItem" data-args="${args([f.id])}">
    <span class="kept__pic">${cardImage(r.id, r.title)}</span>
    <span class="kept__name">${esc(r.title.replace(/ \(.*\)$/, ""))}</span>
    <span class="kept__line">${c ? esc(added ? `With ${lowerFirst(shortLabel(added))}` : versionOf(f)) : "As it is"}</span>
    ${protein != null ? `<span class="kept__num">${Math.round(protein)} g protein</span>` : ""}
  </button></li>`;
}

// ------------------------------------------------------------ Search

/** Four ingredients most kitchens have, as a way in without typing. */
const PANTRY = [["fresh-tomatoes", "Tomato", "tomato", "tile-tomato"], ["onion", "Onion", "onion", "tile-onion"], ["spinach-fresh", "Palak", "palak", "tile-leaf"], ["chickpeas", "Chana", "chana", "tile-chana"]];

function screenSearch(e) {
  const q = e.query ?? "";
  const results = q.trim() ? searchRecipes(q) : null;
  return `<div class="screen screen--root">
    <h1 class="h1" tabindex="-1">What do you have?</h1>
    <div class="search" role="search">
      <div class="search__field">${icon("search")}<input id="search" type="search" autocomplete="off" placeholder="A dish or an ingredient" value="${esc(q)}" data-input="search" aria-label="Search dishes" aria-describedby="search-count">
      ${q ? `<button type="button" class="chip__close" data-action="clearSearch" data-args="[]" aria-label="Clear search">${icon("close")}</button>` : ""}</div>
    </div>
    <p class="visually-hidden" id="search-count" role="status">${results ? (results.length ? `${plural(results.length, "dish", "dishes")} found` : "No dishes found") : ""}</p>
    ${results
      ? results.length ? `<ul class="rows">${results.map(recipeRow).join("")}</ul>`
        : `<section class="empty"><h2 class="h2">No dishes with “${esc(q.trim())}” yet</h2>${btn(`See all ${PUBLISHED.length} recipes`, "allRecipes", { kind: "primary" })}</section>`
      : `<ul class="pantry">${PANTRY.map(([id, name, term, tile]) => `<li><button type="button" class="pantry__tile ${tile}" data-action="searchFor" data-args="${args([term])}">${drawing(id)}<span>${name}</span></button></li>`).join("")}</ul>
      <ul class="group part">${linkRow("All recipes", "allRecipes", String(PUBLISHED.length))}</ul>`}
  </div>`;
}

function screenAll(e) {
  const kind = CATEGORIES.find((c) => c.id === e?.category);
  const title = kind?.label ?? "All recipes";
  return `${appbar(title)}
  <div class="screen">
    <h1 class="h1" tabindex="-1">${title}</h1>
    <ul class="rows">${(kind ? PUBLISHED.filter((r) => kind.ids.includes(r.id)) : PUBLISHED).map(recipeRow).join("")}</ul>
  </div>`;
}

// ------------------------------------------------------------ Recipe

/** A short name for a change, for the version switch and "with …": Paneer, More paneer, No cashews. */
function optionInfo(recipe, option, portions) {
  const c = compare(recipe, { portions, applied: [], versionKey: null }, option);
  const line = changeLines(recipe, c)[0];
  const name = (id) => shortLabel(id).replace(/^(frozen|fresh|neutral|canned|dried|ground|red) /, "").replace(/^brown basmati/, "brown");
  const label = !line.item ? getSwap(option.id) ? swapName(getSwap(option.id)) : line.text
    : line.out ? `No ${name(line.item)}` : /^Use (more|less) /.test(line.text) ? `${line.text.includes("more") ? "More" : "Less"} ${name(line.item)}` : name(line.item);
  return { label: upperFirst(label), item: line.out ? null : line.item, target: c.target };
}
const withLabel = (label) => (/^No /.test(label) ? lowerFirst(label) : `with ${lowerFirst(label)}`);
const sameVersion = (a, b) => (a.versionKey ?? null) === (b.versionKey ?? null) && [...a.applied].sort().join() === [...b.applied].sort().join();

/** The recipe's switch: as it is, then up to two changes. One that avoids what you avoid always comes first. */
function switchOptions(recipe, e) {
  const base = { portions: e.portions, applied: [], versionKey: null };
  const focus = focusNutrient();
  const lists = (option) => flaggedIn(compare(recipe, base, option).after, avoid()).length > 0;
  const flaggedNow = flaggedIn(derive(recipe, base), avoid()).length > 0;
  // The way around what you avoid: the one Home showed, if it was one, else the engine's own.
  const required = flaggedNow ? (e.suggest && !lists(e.suggest) ? { option: e.suggest } : flagAlternative(recipe, base, avoid())) : null;
  const { singles } = swapRows(recipe, base, focus);
  const gain = (r) => gainOf(r.compare, "protein") ?? -99;
  const free = [...singles].filter((r) => r.status === "supported" && !rowFlags(r).length && !(required && lists(r.option))).sort((a, b) => gain(b) - gain(a) || (gainOf(b.compare, "fiber") ?? 0) - (gainOf(a.compare, "fiber") ?? 0));
  const ranked = rankForFocus(free, focus);
  const options = [required?.option, e.suggest, ...ranked.matches.map((r) => r.option), ...ranked.others.map((r) => r.option)].filter(Boolean);
  const out = [];
  for (const option of options) {
    if (out.length === 2) break;
    const isRequired = option === required?.option;
    const info = optionInfo(recipe, option, e.portions);
    const label = isRequired ? `No ${flagNames(flaggedIn(derive(recipe, base), avoid()))}` : info.label;
    if (out.some((x) => x.label === label || sameVersion(x.target, info.target)) || (!isRequired && option !== e.suggest && label.length > 14)) continue;
    out.push({ ...info, option, label, required: isRequired, gain: gainOf(compare(recipe, base, option), "protein") ?? 0 });
  }
  return out.sort((a, b) => b.required - a.required || a.gain - b.gain);
}

/** The number a version leads with: your first goal, else protein. */
const METRIC_WORDS = { protein: "protein a serving", fiber: "fiber a serving", kcal: "a serving", fat: "fat a serving", minutes: "from start to finish" };
function metricOf(derived, portions) {
  const per = perShare(potNutrition(derived), portions);
  const key = [toGoals(focusNutrient())[0]?.key, "protein", "minutes"].find((k) => k && (k === "minutes" ? derived.minutes : per[k]?.mid) != null) ?? "minutes";
  const f = key === "minutes" ? { num: String(derived.minutes ?? "—"), unit: "min" } : figure(per[key], key);
  return { key, words: METRIC_WORDS[key], ...f };
}
/** How far a change moves that number, from the rounded figures on screen so they always add up. */
function metricDelta(c, m, portions) {
  const per = perShare(potNutrition(c.before), portions);
  const was = m.key === "minutes" ? c.before.minutes : Number(figure(per[m.key], m.key)?.num ?? NaN);
  const value = Number(m.num) - was;
  if (!Number.isFinite(value) || value === 0) return null;
  const num = `${value > 0 ? "+" : "−"}${Math.abs(value)}`;
  return { value, num, text: `${num} ${m.unit}`, words: m.key === "minutes" ? `${plural(Math.abs(value), "minute")} ${value > 0 ? "longer" : "quicker"}` : `${Math.abs(value)} ${m.unit} ${value > 0 ? "more" : "less"}` };
}
const bigNumber = (num, unit) => `<span class="big${String(num).length > 2 || unit.length > 1 ? " big--long" : ""}">${esc(num)}<span class="big__unit">${esc(unit)}</span></span>`;

function screenRecipe(e) {
  const recipe = getRecipe(e.recipeId);
  const cur = rs(e);
  const base = { portions: cur.portions, applied: [], versionKey: null };
  const derived = derive(recipe, cur);
  const pot = potNutrition(derived);
  const per = perShare(pot, e.portions);
  const check = checkTarget(recipe, cur);
  const blocked = check.status === "blocked";
  const isOriginal = !cur.applied.length && !cur.versionKey;
  const c = isOriginal ? null : compare(recipe, base, { kind: "state", applied: cur.applied, versionKey: cur.versionKey });
  const options = switchOptions(recipe, e);
  const at = options.find((o) => sameVersion(o.target, cur));
  const item = c ? at?.item ?? changeLines(recipe, c).find((l) => !l.out)?.item : null;
  const m = metricOf(derived, e.portions);
  const d = c ? metricDelta(c, m, e.portions) : null;
  const dm = c && m.key !== "minutes" ? (c.after.minutes ?? 0) - (c.before.minutes ?? 0) : 0;
  const time = c ? (dm ? `${Math.abs(dm)} ${Math.abs(dm) === 1 ? "minute" : "minutes"} ${dm > 0 ? "longer" : "quicker"}` : m.key !== "minutes" ? "same time" : null) : m.key !== "minutes" && derived.minutes ? `${derived.minutes} minutes` : null;
  const allergy = c ? [...c.disclosure.introduced.map((x) => `Adds ${x.family}`), ...c.disclosure.removed.map((x) => `Leaves out ${x}`)] : [];
  // One primary button at a time: when this version lists something you avoid and a change
  // leaves it out, that change leads and cooking it as it is steps back.
  const flagged = flaggedIn(derived, avoid());
  const way = isOriginal && flagged.length ? options.find((o) => o.required) : null;
  const saved = findFavorite(state.saved, { recipeId: recipe.id, ...cur });
  const diffs = c ? differences(c) : [];
  const told = [["Texture", "Texture"], ["Taste", "Taste"], ["Richness", "Taste"], ["Day before", "The day before"], ["Before you start", "Before you start"], ["New step", "Extra step"]]
    .map(([kind, name]) => ({ name, text: diffs.find((x) => x.kind === kind)?.text })).filter((x) => x.text).filter((x, i, all) => all.findIndex((y) => y.name === x.name) === i).slice(0, 3);
  const p = dishPhoto(recipe.id);
  const allergens = allergenItems(derived);
  const includes = includesShort(derived);
  const noun = pot.kind === "fixture";
  const missing = ["protein", "fiber", "kcal", "carbs", "fat"].filter((n) => per[n].mid == null);
  const rangeRows = ["protein", "fiber", "kcal", "fat"].map((n) => range(per[n], n) ? `${NUTRIENT_LABEL[n]} ${range(per[n], n)}` : null).filter(Boolean);
  // Each choice shows its ingredient and its own number, so the picker is already the comparison.
  const pick = (label, o, on) => {
    const n = metricOf(derive(recipe, o?.target ?? base), e.portions);
    const picture = o ? (o.item ? drawing(o.item, "pick__cut") : "") : p ? `<span class="pick__dish">${photo(p)}</span>` : `<span class="pick__dish" aria-hidden="true">${esc(ini(recipe.title))}</span>`;
    return `<button type="button" class="pick" data-action="choose" data-args="${args([o?.option ?? null])}" aria-pressed="${on}"><span class="pick__pic">${picture}</span><span class="pick__name">${esc(label)}</span><span class="pick__num">${esc(n.num)} ${esc(n.unit)}</span></button>`;
  };
  // The two bars share one scale. The words beside them carry the same facts.
  const was = c ? Number(m.num) - (d?.value ?? 0) : 0;
  const bar = (label, value, mine) => `<li class="versus__row${mine ? " is-mine" : ""}"><span>${esc(label)}</span><span class="versus__track" aria-hidden="true"><span style="width:${Math.max(4, Math.round((value / Math.max(was, Number(m.num))) * 100))}%"></span></span><b>${esc(value)} ${esc(m.unit)}</b></li>`;
  const mine = at && !at.required ? upperFirst(withLabel(at.label)) : "Your version";
  const costs = [time, ...allergy].filter(Boolean).map((x, i) => (i ? lowerFirst(x) : upperFirst(x))).join(", ");
  return `<div class="float"><button type="button" class="round round--light" data-action="back" data-args="[]" aria-label="Back">${icon("back")}</button>
    <button type="button" class="round round--light" data-action="save" data-args="[]" aria-pressed="${!!saved}" aria-label="${saved ? "Saved" : "Save this version"}" ${blocked ? "disabled" : ""}>${icon(saved ? "bookmark-filled" : "bookmark")}</button></div>
  <div class="dish${p ? "" : " dish--plain"}">${p ? `<span class="dish__photo" data-initial="${ini(recipe.title)}">${photo(p, { eager: true })}</span>` : ""}${item ? drawing(item, "dish__cut") + (p ? drawing(item, "dish__cut dish__cut--small") : "") : ""}</div>
  <div class="screen screen--recipe">
    <h1 class="h1" tabindex="-1">${esc(recipe.title)}</h1>
    ${status(e.note, "save-status")}
    ${options.length ? `<div class="picks" role="group" aria-label="Choose a version, compared by ${esc(m.words)}">${pick("As it is", null, isOriginal)}${(at || isOriginal ? options : options.slice(0, 1)).map((o) => pick(o.label, o, o === at)).join("")}${at || isOriginal ? "" : `<button type="button" class="pick" data-action="swaps" data-args="[]" aria-pressed="true"><span class="pick__pic">${item ? drawing(item, "pick__cut") : ""}</span><span class="pick__name">Yours</span><span class="pick__num">${esc(m.num)} ${esc(m.unit)}</span></button>`}</div>` : ""}
    ${avoid().length ? flagCallout(derived) : ""}
  </div>
  <section class="panel change${c ? ` is-changed ${fieldClass(item)}` : ""}" id="panel" tabindex="-1" aria-label="${esc(derived.label)}">
    <p class="panel__num">${d ? bigNumber(d.num, m.unit) : bigNumber(m.num, m.unit)}</p>
    <p class="panel__line">${esc(upperFirst(m.words))}</p>
    ${d ? `<ul class="versus">${bar("As it is", was, false)}${bar(mine, Number(m.num), true)}</ul>` : ""}
    ${costs ? `<p class="panel__cost">${esc(costs)}</p>` : ""}
    ${check.status === "untested" ? `<p class="panel__line">Not written to be used together: ${esc(check.untested.map(lowerFirst).join("; "))}</p>` : ""}
    ${blocked ? `<p class="panel__line" role="alert">${esc(check.reasons.join(" "))}</p>` : ""}
    <div class="actions">
      ${way ? btn(`Make it ${esc(way.label.replace(/^No /, "without "))}`, "choose", { kind: "primary", a: [way.option] }) : ""}
      ${btn(way ? "Cook it as it is" : "Start cooking", "cook", { kind: way ? "secondary" : "primary", id: "start-cooking", attrs: blocked ? "disabled" : "" })}
    </div>
  </section>
  <div class="screen">
    ${told.length ? `<section class="part" aria-labelledby="told-h"><h2 class="h2" id="told-h">${esc(at && !at.required ? upperFirst(withLabel(at.label)) : "What changes")}</h2>
      <dl class="told">${told.map((x) => `<div><dt>${x.name}</dt><dd>${esc(x.text)}</dd></div>`).join("")}</dl></section>` : ""}
    <section class="part" aria-labelledby="ing-h">
      <h2 class="h2" id="ing-h">What you need</h2>
      ${servingsControl(e)}
      ${ingredientList(derived)}
    </section>
    <section class="part" aria-label="More about this recipe">
      ${singlesCount(recipe) ? `<ul class="group">${linkRow("Other ways to change it", "swaps")}</ul>` : ""}
      <details class="disclosure disclosure--row"><summary>Read all the steps</summary>
        <ol class="method">${derived.steps.map((x) => `<li${x.added || x.changedBy.length ? ' class="is-yours"' : ""}>${skim(x.text)}${x.added || x.changedBy.length ? `<span class="visually-hidden"> (your change)</span>` : ""}</li>`).join("")}</ol></details>
      <details class="disclosure disclosure--row" id="estimate-details"><summary>The numbers</summary>
        <dl class="nums">${numRows(per, ["protein", "fiber", "kcal", "carbs", "fat"])}</dl>
        <p class="note">Estimates for one serving${includes ? `. ${esc(includes)}` : ""}. ${noun
          ? `Worked out from typical values, so each could be about 15% higher or lower${rangeRows.length ? `: ${esc(rangeRows.join(", "))}` : ""}.`
          : "Written with the recipe, not measured."}${missing.length ? ` ${esc(upperFirst(listText(missing.map((n) => NUTRIENT_LABEL[n].toLowerCase()))))} unavailable.` : ""}</p>
        ${btn("How estimates work", "about", { kind: "link" })}</details>
      ${allergens.length ? `<details class="disclosure disclosure--row"><summary>Labels to check</summary><ul class="plain">${allergens.map((x) => `<li>${esc(x)}</li>`).join("")}</ul></details>` : ""}
    </section>
    <p class="note part">Not kitchen-tested yet. Protein and times are estimates.</p>
  </div>`;
}
const singlesCount = (recipe) => swapRows(recipe, original(recipe), null).singles.length;

// ------------------------------------------------------------ describing a change

/** Plain lines for a change: one per ingredient swapped, added or left out, grouped by the family it leaves out. */
function changeLines(recipe, c) {
  const slotItem = (slot) => recipe.raw.ingredients?.find((i) => i.slot === slot)?.item ?? null;
  const rowOf = (slot) => c.rows.find((r) => r.slot === slot);
  const amt = (l) => (l?.entries?.length ? l.entries.map((x) => qty(x.qty, x.unit)).join(" + ") : null);
  const qtyOf = (slot, item) => { const r = rowOf(slot); const e = r?.after?.entries?.find((x) => x.itemId === item); if (!e) return null; const now = qty(e.qty, e.unit); const was = amt(r.before); return was && r.before.entries[0].unit === e.unit && r.before.entries[0].qty !== e.qty && r.before.entries[0].itemId !== item ? `${now}, was ${was}` : now; };
  const leaves = (oldId, newId) => { const gone = (ITEMS[oldId]?.contains ?? []).filter((f) => !(ITEMS[newId]?.contains ?? []).includes(f)); return gone[0] ?? null; };
  const swaps = c.newSwaps.length ? c.newSwaps : [];
  const lines = []; const seen = new Set();
  for (const s of swaps) {
    if (s.replace && slotItem(s.replace.slot) && s.replace.with?.[0]) {
      const old = slotItem(s.replace.slot); const nw = s.replace.with[0].item; seen.add(s.replace.slot);
      lines.push({ item: nw, text: `Use ${shortLabel(nw)} instead of ${shortLabel(old)}`, qty: qtyOf(s.replace.slot, nw), group: leaves(old, nw) });
    } else if (s.add?.length) {
      for (const a of s.add) { const r = c.rows.find((x) => x.after?.entries?.some((e) => e.itemId === a.item)); seen.add(r?.slot); lines.push({ item: a.item, text: `Add ${shortLabel(a.item)}`, qty: r ? amt({ entries: r.after.entries.filter((e) => e.itemId === a.item) }) : null, group: null }); }
    } else if (s.omit && slotItem(s.omit)) {
      seen.add(s.omit); lines.push({ item: slotItem(s.omit), text: `Leave out ${shortLabel(slotItem(s.omit))}`, qty: null, group: (ITEMS[slotItem(s.omit)]?.contains ?? [])[0] ?? null, out: true });
    }
  }
  // Amount-only rules ("More paneer or tofu"): their own line, unless a swap above already shows the new amount.
  for (const s of swaps.filter((x) => !x.replace && !x.add?.length && !x.omit)) {
    for (const a of s.adjust ?? []) {
      if (seen.has(a.slot)) { const l = lines.find((x) => x.qty && rowOf(a.slot)?.after?.entries?.some((e) => e.itemId === x.item)); if (l) { const r = rowOf(a.slot); l.qty = `${amt(r.after)}, was ${amt(r.before)}`; } continue; }
      const r = rowOf(a.slot); const item = r?.after?.entries?.[0]?.itemId ?? slotItem(a.slot);
      if (!r || !item) continue;
      seen.add(a.slot);
      lines.push({ item, text: `Use ${a.factor > 1 ? "more" : "less"} ${shortLabel(item)}`, qty: `${amt(r.after)}, was ${amt(r.before)}`, group: null });
    }
  }
  if (!lines.length) lines.push({ item: null, text: c.option.kind === "version" ? versionLabel(recipe, c.target) : changeSummary(c).short, qty: null, group: null });
  return lines;
}

// ------------------------------------------------------------ Explore swaps

const CHANGE_GROUPS = [
  { kind: "add", label: "Add an ingredient" },
  { kind: "replace", label: "Replace an ingredient" },
  { kind: "omit", label: "Leave something out" },
  { kind: "adjust", label: "Change amounts" },
];
const FILTERS = [
  { id: "all", label: "All" },
  { id: "protein", label: "More protein" },
  { id: "fiber", label: "More fiber" },
  { id: "missing", label: "Missing an ingredient" },
  { id: "dietary", label: "Dietary" },
];

function screenSwaps(t) {
  const e = recEntry();
  const recipe = getRecipe(e.recipeId);
  const cur = rs(e);
  const focus = focusNutrient();
  const { singles, bundles, inUse } = swapRows(recipe, cur, focus);
  const all = [...singles, ...bundles];
  const avail = FILTERS.filter((f) => f.id === "all" || all.some((r) => r.reasonsFor.includes(f.id)));
  const filter = avail.some((f) => f.id === t.filter) ? t.filter : "all";
  const keep = (r) => filter === "all" || r.reasonsFor.includes(filter);
  const r0 = rankForFocus(singles.filter(keep), focus);
  const ranked = { matches: flaggedLast(r0.matches), others: flaggedLast(r0.others) };
  const bundleRows = flaggedLast(bundles.filter(keep));
  const ask = t.ask ? ingredientAnswer(recipe, cur, t.ask) : null;
  const label = versionLabel(recipe, cur);
  // Group by what the change does, so adding, replacing, leaving out and changing amounts
  // aren't all called a swap.
  const kindOf = (r) => (r.option.kind === "swap" ? changeKind(getSwap(r.option.id)) : "replace");
  const groups = CHANGE_GROUPS.map((g) => ({ ...g, rows: ranked.others.filter((r) => kindOf(r) === g.kind) })).filter((g) => g.rows.length);
  return `${appbar("Adapt", { close: "Close, keep the current recipe" })}
  <div class="screen">
    <h1 class="h1" tabindex="-1">Adapt ${esc(lowerFirst(recipe.title))}</h1>
    <p class="meta">Now: ${esc(label)}</p>
    ${avail.length > 2 ? `<div class="chips" role="group" aria-label="Filter changes">${avail.map((f) => `<button type="button" class="chip" data-action="filter" data-args="${args([f.id])}" aria-pressed="${f.id === filter}">${esc(f.label)}</button>`).join("")}</div>` : ""}

    ${inUse.length ? `<section class="section" aria-labelledby="inuse-h"><h2 class="h2" id="inuse-h">Your changes</h2>
      <ul class="applied">${inUse.map((u) => {
        const ing = u.id === "version" ? { id: null, name: u.name } : swapIngredient(recipe, { kind: "remove", id: u.id }, u.name);
        // With one change, removing it is just the original, so it goes straight back. With
        // more, removing one makes a new version, so it opens a preview first.
        const only = inUse.length === 1;
        const act = only ? `data-action="revertOriginal" data-args="[]"` : `data-action="preview" data-args="${args([{ kind: "remove", id: u.id }])}"`;
        return `<li class="applied__row ${fieldClass(ing.id)}">${ingredientAvatar(ing.id, ing.name)}<span class="applied__name">${esc(u.title ?? u.name)}</span>
          <button type="button" class="btn btn--secondary btn--sm btn--with-icon" ${act} aria-label="${esc(only ? `Undo ${lowerFirst(u.title ?? u.name)} and go back to the original` : u.aria)}">${icon("minus")}<span>${only ? "Undo" : "Remove"}</span></button></li>`;
      }).join("")}</ul>
</section>` : ""}

    ${focus ? `<section class="section" aria-labelledby="focus-h"><h2 class="h2" id="focus-h">For your goals</h2>
      ${ranked.matches.length ? `<ul class="swap-list">${ranked.matches.map((r) => swapRow(r)).join("")}</ul>`
        : `<p class="note">No change here meets ${esc(goalsText())}${filter !== "all" ? " under this filter" : ""}.</p>`}</section>` : ""}

    ${groups.map((g) => `<section class="section" aria-labelledby="g-${g.kind}-h"><h2 class="h2" id="g-${g.kind}-h">${g.label}</h2>
      <ul class="swap-list">${g.rows.map((r) => swapRow(r)).join("")}</ul></section>`).join("")}

    ${bundleRows.length ? `<section class="section" aria-labelledby="bundles-h"><h2 class="h2" id="bundles-h">Combinations</h2>
      <p class="note">Written to be used together.${cur.applied.length ? " Choosing one replaces the changes it doesn't include." : ""}</p>
      <ul class="swap-list">${bundleRows.map((r) => swapRow(r)).join("")}</ul></section>` : ""}

    ${!singles.length && !bundles.length ? `<p class="body">No changes are written for this dish yet. It's ready to cook as written.</p>` : ""}

    ${recipe.model === "catalogue" ? `<section class="section" aria-labelledby="ask-h"><h2 class="h2" id="ask-h">Replace a specific ingredient</h2>
      <label class="label label--quiet" for="ask">Ingredient</label>
      <select id="ask" class="select" data-change="ask">
        <option value="">Choose an ingredient</option>
        ${recipe.raw.ingredients.map((i) => `<option value="${esc(i.slot)}" ${t.ask === i.slot ? "selected" : ""}>${esc(ITEMS[i.item]?.name ?? i.item)}</option>`).join("")}
      </select>
      ${ask ? `<div class="answer" aria-live="polite">
        ${ask.rows.length ? `<ul class="swap-list">${flaggedLast(ask.rows).map((r) => swapRow(r, { prefix: "ask" })).join("")}</ul>` : ""}
        ${ask.notes.map((n) => `<p class="body">${n.label ? `<span class="strong">${esc(n.label)}:</span> ` : ""}${esc(n.text)}${n.link ? ` ${btn(esc(n.link.label), "open", { kind: "link", a: [n.link.id] })}` : ""}</p>`).join("")}
        ${!ask.rows.length && !ask.notes.length ? `<p class="body">No replacement for ${esc(ask.name)} is written yet.</p>` : ""}
      </div>` : ""}
    </section>` : ""}

    <p class="note section">Not kitchen-tested yet. Figures are estimates.</p>
  </div>`;
}

// ------------------------------------------------------------ Preview

/**
 * The change as pictures: the dish plus what's added, the ingredient and its replacement,
 * or the dish minus what's left out. Decorative; the heading says the same in words.
 */
function changeVisual(recipe, c) {
  const s = c.option.kind === "bundle" ? getSwap(c.bundle?.swaps?.[0]) : c.option.kind === "swap" || c.option.kind === "remove" ? getSwap(c.option.id) : null;
  const dish = dishPhoto(recipe.id);
  const item = (inner, label, cls = "") => `<span class="cv__item ${cls}">${inner}<span class="cv__label">${esc(label)}</span></span>`;
  const dishItem = dish ? item(`<span class="cv__dish" data-initial="${ini(recipe.title)}">${photo({ ...dish, alt: "" }, { sizes: "72px" })}</span>`, recipe.title) : "";
  const ing = (id, cls = "") => item(ingredientAvatar(id, ITEMS[id]?.name ?? id, { size: "lg" }), upperFirst(ITEMS[id]?.short ?? ITEMS[id]?.name ?? id), cls);
  const slotItem = (slot) => recipe.raw.ingredients?.find((i) => i.slot === slot)?.item ?? null;
  const removing = c.option.kind === "remove";
  let parts = null;
  if (s?.replace && slotItem(s.replace.slot) && s.replace.with?.[0]) parts = removing ? [ing(s.replace.with[0].item, "is-out"), "→", ing(slotItem(s.replace.slot))] : [ing(slotItem(s.replace.slot), "is-out"), "→", ing(s.replace.with[0].item)];
  else if (s?.add?.[0]) parts = [dishItem, removing ? "−" : "+", ing(s.add[0].item, removing ? "is-out" : "")];
  else if (s?.omit && slotItem(s.omit)) parts = removing ? [dishItem, "+", ing(slotItem(s.omit))] : [dishItem, "−", ing(slotItem(s.omit), "is-out")];
  if (!parts || !parts[0]) return dish ? `<div class="cv" aria-hidden="true">${dishItem}</div>` : "";
  return `<div class="cv" aria-hidden="true">${parts.map((x) => (x.length === 1 ? `<span class="cv__op">${x}</span>` : x)).join("")}</div>`;
}

/** A difference as a short signed figure, "+7 g", "−120 kcal", "+15 min". */
function delta(d, unit) {
  if (d == null) return null;
  const v = unit === "kcal" ? Math.round(d / 10) * 10 : Math.round(d);
  return v === 0 ? "Same" : `${v > 0 ? "+" : "−"}${Math.abs(v)} ${unit}`;
}

/** Two bars for one figure: hatched for now, solid for the change, with the values at the end. */
function pairBars(label, a, b, unit, { aria } = {}) {
  if (a == null && b == null) return `<div class="mb"><div class="mb__head"><span class="mb__label">${esc(label)}</span><span class="mb__na">Unavailable</span></div></div>`;
  const max = Math.max(a ?? 0, b ?? 0) || 1;
  const w = (v) => (v == null ? 0 : ((v / max) * 100).toFixed(1));
  const fmt = (v) => (v == null ? "—" : unit === "kcal" ? `${Math.round(v / 10) * 10}` : `${Math.round(v)}`);
  const d = a == null || b == null ? null : delta(b - a, unit);
  return `<div class="mb" role="img" aria-label="${esc(aria ?? `${label}: ${fmt(a)} to ${fmt(b)} ${unit}`)}">
    <div class="mb__head"><span class="mb__label">${esc(label)}</span>${d ? `<span class="mb__delta">${esc(d)}</span>` : ""}</div>
    <div class="mb__row"><span class="mb__track"><span class="bar__fill bar__fill--a" style="width:${w(a)}%"></span></span><span class="mb__val">${fmt(a)}</span></div>
    <div class="mb__row"><span class="mb__track"><span class="bar__fill bar__fill--b" style="width:${w(b)}%"></span></span><span class="mb__val">${fmt(b)} <span class="unit">${esc(unit)}</span></span></div>
  </div>`;
}

function screenPreview(t) {
  const e = recEntry();
  const recipe = getRecipe(e.recipeId);
  const cur = rs(e);
  const focus = focusNutrient();
  const row = rowFor(recipe, cur, t.option, focus);
  const c = row.compare;
  const blocked = c.check.status === "blocked";
  const nameA = versionLabel(recipe, cur) === "Original" ? "Original" : "Now";
  const nameB = c.option.kind === "remove" ? "Without it" : "With this change";
  const goalNutrients = toGoals(focus).map((g) => g.key).filter((k) => k !== "minutes");
  const lead = goalNutrients.find((n) => gainOf(c, n) != null)
    ?? ["protein", "fiber"].filter((n) => gainOf(c, n) != null).sort((x, y) => Math.abs(gainOf(c, y)) - Math.abs(gainOf(c, x)))[0] ?? "protein";
  const shown = [...new Set([lead, "protein", "fiber", "kcal"])];
  const more = ["carbs", "fat"].filter((n) => !shown.includes(n));
  const dm = c.after.minutes != null && c.before.minutes != null ? c.after.minutes - c.before.minutes : null;
  const disc = c.disclosure;
  const avoided = (family) => state.flags.some((k) => ALLERGEN_FAMILIES.find((f) => f.key === k)?.label === family);
  const diffs = differences(c);
  const eat = diffs.filter((d) => ["Texture", "Taste", "Richness", "Acidity", "Stays the same"].includes(d.kind));
  const prep = diffs.filter((d) => ["Day before", "Before you start", "Prep and cooking", "Adjust"].includes(d.kind));
  const stepDiffs = diffs.filter((d) => ["New step", "Changed step", "Removed step"].includes(d.kind));
  const amount = (l) => (!l || l.omitted || !l.entries.length ? null : l.entries.map((x) => qty(x.qty, x.unit)).join(" + "));
  const ingOf = (r) => r.after?.entries[0] ?? r.before?.entries[0] ?? null;
  const ingName = (r) => { const x = ingOf(r); return x ? (x.itemId ? ITEMS[x.itemId]?.name ?? x.itemId : x.label) : r.slot; };
  const includes = includesShort(c.after);
  const met = goalsMet(c, focus);
  const applyLabel = c.option.kind === "remove" ? "Remove it" : c.check.status === "untested" ? "Apply untested change" : "Apply this change";
  // At a glance: what you gain, what it costs, what it adds. Good news is filled, costs are outlined.
  const lg = gainOf(c, lead);
  const glance = [
    lg != null && Math.abs(lg) >= 0.5 ? { text: `${delta(lg, "g")} ${lead}`, good: met.some((m) => m.goal.key === lead) || lg > 0 } : null,
    dm ? { text: `${delta(dm, "min")}`, ic: "clock", good: dm < 0 } : null,
    ...met.filter((m) => m.goal.key !== lead && m.goal.key !== "minutes").map((m) => ({ text: goalText(m), good: true })),
    ...disc.introduced.map((x) => ({ text: `Adds ${x.family}`, flag: true, warn: avoided(x.family) })),
    ...disc.removed.map((x) => ({ text: `No ${x}`, good: true })),
  ].filter(Boolean);
  return `${appbar("Preview", { close: "Close preview, keep the current recipe" })}
  <div class="screen screen--sheet">
    <p class="eyebrow">${esc(recipe.title)} · ${plural(e.portions, "serving")}</p>
    <h1 class="h1" tabindex="-1">${esc(c.option.kind === "remove" ? `Remove ${lowerFirst(getSwap(c.option.id) ? swapName(getSwap(c.option.id)).replace(/^Add /, "") : row.title)}` : row.title)}</h1>
    ${changeVisual(recipe, c)}
    ${glance.length ? `<ul class="glance" aria-label="At a glance">${glance.map((g) => `<li class="glance__item${g.good ? " is-good" : ""}${g.flag ? " is-flag" : ""}${g.warn ? " is-warn" : ""}">${g.ic ? icon(g.ic, "icon icon--glance") : ""}${esc(g.text)}</li>`).join("")}</ul>` : ""}
    ${row.replaces.length ? `<p class="callout"><span class="strong">Replaces:</span> ${esc(row.replaces.join(", "))}</p>` : ""}
    ${disc.introduced.some((x) => avoided(x.family)) ? `<p class="callout callout--allergen" id="allergen-note"><span class="strong">Adds something you avoid.</span> Check the label.</p>` : ""}
    ${blocked ? `<div class="warn" role="alert"><p class="strong">Can't apply this to the current recipe.</p><ul class="plain">${c.check.reasons.map((r) => `<li>${esc(r)}</li>`).join("")}</ul></div>` : ""}
    ${c.check.status === "untested" ? `<p class="warn"><span class="strong">Untested combination.</span> ${esc(c.check.untested.map(lowerFirst).join("; "))}.</p>` : ""}

    <section class="section" aria-labelledby="pv-pot-h"><h2 class="h2 h2--icon" id="pv-pot-h">${icon("pot", "icon icon--h2")}In the pot</h2>
      <ul class="pot">${c.rows.length ? c.rows.map((r) => { const x = ingOf(r); const was = amount(r.before); const now = amount(r.after); return `<li class="pot__row">
        ${ingredientAvatar(x?.itemId ?? null, ingName(r), { size: "sm" })}
        <span class="pot__item"><span class="pot__name">${esc(ingName(r))}</span>
        <span class="pot__qty">${was ? `<s>${esc(was)}</s>` : `<span class="pot__new">New</span>`}${now ? ` ${esc(now)}` : ` <span class="pot__out">Left out</span>`}</span></span>
      </li>`; }).join("") : `<li class="pot__row"><span class="pot__name">No ingredient changes</span></li>`}</ul>
    </section>

    <section class="section" aria-labelledby="pv-num-h">
      <div class="block__head"><h2 class="h2 h2--icon" id="pv-num-h">${icon("list", "icon icon--h2")}Per serving</h2><span class="block__aside">Estimate${includes ? ` · ${esc(lowerFirst(includes))}` : ""}</span></div>
      <p class="legend" aria-hidden="true"><span><i class="sw sw--a"></i>${esc(nameA)}</span><span><i class="sw sw--b"></i>${esc(nameB)}</span></p>
      <div class="mbs">${shown.map((n) => pairBars(NUTRIENT_LABEL[n], c.perA[n]?.mid, c.perB[n]?.mid, n === "kcal" ? "kcal" : "g")).join("")}</div>
      ${more.length ? `<details class="disclosure"><summary>Carbs and fat</summary><div class="mbs">${more.map((n) => pairBars(NUTRIENT_LABEL[n], c.perA[n]?.mid, c.perB[n]?.mid, "g")).join("")}</div></details>` : ""}
    </section>

    <section class="section" aria-labelledby="pv-time-h">
      <h2 class="h2 h2--icon" id="pv-time-h">${icon("clock", "icon icon--h2")}Time</h2>
      <div class="mbs">${pairBars("Total", c.before.minutes, c.after.minutes, "min")}</div>
      ${prep.length ? `<ul class="plain">${prep.map((d) => `<li><span class="strong">${esc(d.kind)}:</span> ${esc(d.text)}</li>`).join("")}</ul>` : ""}
    </section>

    ${eat.length ? `<section class="section" aria-labelledby="pv-eat-h"><h2 class="h2 h2--icon" id="pv-eat-h">${icon("info", "icon icon--h2")}Will you like it?</h2>
      <dl class="facts facts--stack">${eat.map((d) => `<div><dt>${esc(d.kind)}${d.who ? ` · ${esc(d.who)}` : ""}</dt><dd>${esc(d.text)}</dd></div>`).join("")}</dl></section>` : ""}

    ${stepDiffs.length ? `<details class="disclosure"><summary>Method changes (${stepDiffs.length})</summary><ol class="method">${stepDiffs.map((d) => `<li><span class="diffs__kind">${esc(d.kind)}</span> ${skim(d.text)}${d.was ? `<span class="was">Was: ${esc(d.was)}</span>` : ""}</li>`).join("")}</ol></details>` : ""}
    <p class="note">Not kitchen-tested yet. Figures could be 15% higher or lower.</p>
  </div>
  <div class="sheet-actions">
    ${blocked ? "" : btn(applyLabel, "apply", { kind: "primary", id: "apply" })}
    ${btn(blocked ? "Close" : nameA === "Original" ? "Keep original" : "Keep as is", "back", { kind: "secondary" })}
  </div>`;
}

// ------------------------------------------------------------ Cook

/** Things to know before step 1: overnight prep, or an ingredient you avoid. */
function cookBefore(derived) {
  const applied = derived.applied.map(getSwap);
  return [...new Set(applied.flatMap((x) => [...(x.planAhead ? [x.planAhead] : []), ...(x.requires ?? [])]))];
}
/** The pages of the cook view: "before" when there's something to know first, then one per step. */
function cookPages(e) {
  const derived = derive(getRecipe(e.recipeId), rs(e));
  return [...(cookBefore(derived).length || flaggedIn(derived, avoid()).length ? ["before"] : []), ...derived.steps.map((x) => x.id)];
}
/** The drawing for a step: the first ingredient it names that has one. */
function stepItem(text) {
  let rest = text;
  for (let i = 0; i < 6; i++) {
    const id = itemNamedIn(rest);
    if (!id || hasDrawing(id)) return id;
    rest = rest.toLowerCase().replaceAll((ITEMS[id].short ?? ITEMS[id].name.split(/[,(]/)[0]).trim().toLowerCase(), " ").replaceAll(ITEMS[id].name.split(/[,(]/)[0].trim().toLowerCase(), " ");
  }
  return null;
}

/** One step at a time. A step that comes from your change is the only one on colour. */
function screenCook(t) {
  const e = recEntry();
  const recipe = getRecipe(e.recipeId);
  const derived = derive(recipe, rs(e));
  const pages = cookPages(e);
  const i = Math.max(0, pages.indexOf(t.cookStep ?? pages[0]));
  const step = derived.steps.find((x) => x.id === pages[i]) ?? null;
  const last = i === pages.length - 1;
  const yours = !!step && (step.added || step.changedBy.length > 0);
  const topRow = `<div class="cook__top"><button type="button" class="round round--light" data-action="back" data-args="[]" aria-label="Stop cooking">${icon("close")}</button>
    ${t.cookJumped ? btn("Back to your step", "cookReturn", { kind: "link" }) : btn("Ingredients", "cookIngredients", { kind: "link" })}</div>`;
  if (t.cookJumped) return `<div class="cook">${topRow}<h1 class="h1" tabindex="-1">What you need</h1><p class="note">For ${plural(e.portions, "serving")}.</p>${ingredientList(derived)}</div>`;
  const text = step ? step.cookText ?? step.text : "";
  const cut = text.search(/[.!?] (?=[A-Z])/);
  const head = cut > 0 ? text.slice(0, cut + 1) : text;
  const item = step ? (step.added ? getSwap(step.added === true ? step.changedBy[0] : step.added)?.add?.[0]?.item : null) ?? stepItem(head) ?? stepItem(text) : null;
  return `<div class="cook change${yours ? ` is-changed ${fieldClass(item)}` : ""}">
    ${topRow}
    <div class="cook__progress" role="progressbar" aria-label="Steps" aria-valuemin="1" aria-valuemax="${pages.length}" aria-valuenow="${i + 1}">${pages.map((_, k) => `<span class="${k <= i ? "is-on" : ""}"></span>`).join("")}</div>
    <div class="cook__pic">${item ? drawing(item) : ""}</div>
    <div class="cook__text">
      ${yours ? `<p class="cook__yours">${step.added ? "Your step" : "Changed for you"}</p>` : ""}
      <h1 class="h1${head.length > 75 ? " h1--long" : ""}" tabindex="-1">${step ? esc(head.replace(/\.$/, "")) : "Before you start"}</h1>
      ${step ? (cut > 0 ? `<p>${skim(text.slice(cut + 2))}</p>` : "") : `${cookBefore(derived).map((x) => `<p>${esc(x)}</p>`).join("")}${flagCallout(derived)}`}
    </div>
    <div class="cook__nav">
      ${i > 0 ? btn("Back", "cookGo", { kind: "link", a: [-1] }) : "<span></span>"}
      ${last ? btn("Done", "doneCooking", { kind: "primary" }) : `<button type="button" class="round round--big" data-action="cookGo" data-args="[1]" aria-label="Next step">${icon("next")}</button>`}
    </div>
  </div>`;
}

function screenFinish(t) {
  const b = findHistory(t.historyId);
  const recipe = getRecipe(b.recipeId);
  const derived = derive(recipe, { portions: b.plannedPortions, applied: b.applied ?? [], versionKey: b.versionKey ?? null });
  const p = parseCount(t.packInput ?? String(b.containers ?? b.plannedPortions), { max: 24, noun: "containers" });
  const per = t.packed && b.containers ? perShare(potNutrition(derived), b.containers) : null;
  const saved = findFavorite(state.saved, { recipeId: b.recipeId, portions: b.plannedPortions, applied: b.applied ?? [], versionKey: b.versionKey ?? null });
  const minus = `<button type="button" class="btn btn--step" data-action="packStep" data-args="[-1]" aria-label="One fewer container" ${p.ok && p.value <= 1 ? "disabled" : ""}>−</button>`;
  const plus = `<button type="button" class="btn btn--step" data-action="packStep" data-args="[1]" aria-label="One more container" ${p.ok && p.value >= 24 ? "disabled" : ""}>+</button>`;
  return `${appbar("Cooked")}
  <div class="screen">
    <h1 class="h1" tabindex="-1">${esc(recipe.title)} is cooked</h1>
    <p class="version-line"><span class="strong">${esc(derived.label)}</span> · ${plural(b.plannedPortions, "serving")} · ${esc(date(b.cookedAt))}</p>
    <p class="body">Added to your cooking history.</p>
    <details class="disclosure section" ${t.packInput != null || t.packed ? "open" : ""}>
      <summary>Packing for later (optional)</summary>
      <p class="note">Split the pot into equal containers to see what each one holds. Skip this if you're eating now.</p>
      <div class="servings">
        <label class="servings__label" for="pack-containers">Containers</label>
        <div class="stepper">${minus}<input id="pack-containers" class="stepper__input" type="text" inputmode="numeric" autocomplete="off" value="${esc(t.packInput ?? b.containers ?? b.plannedPortions)}" data-input="pack" ${t.packError ? 'aria-invalid="true" aria-describedby="pack-error"' : ""}>${plus}</div>
        ${t.packError ? `<p class="error" id="pack-error" role="alert">${esc(t.packError)}</p>` : ""}
      </div>
      ${btn("Save packing details", "packSave", { kind: "secondary" })}
      ${per ? `<div id="pack-status" tabindex="-1" role="status"><p class="body">Saved: ${plural(b.containers, "container")}. Each holds about ${b.containers === b.plannedPortions ? "one serving" : `${(b.plannedPortions / b.containers).toFixed(1).replace(/\.0$/, "")} servings`}.</p>
        <dl class="nums">${numRows(per, ["protein", "fiber", "kcal"])}</dl><p class="note"><span class="tag">Estimate</span> Per container.</p></div>` : ""}
    </details>
    ${status(t.note, "finish-status")}
    <div class="actions">
      ${btn("Done", "finish", { kind: "primary" })}
      ${saved ? `<p class="note">This version is in Saved.</p>` : btn("Save recipe", "save", { kind: "secondary", ic: "bookmark" })}
    </div>
  </div>`;
}

// ------------------------------------------------------------ Saved

function versionOf(rec) {
  const r = getRecipe(rec.recipeId);
  return r ? versionLabel(r, { portions: rec.portions ?? rec.plannedPortions, applied: rec.applied ?? [], versionKey: rec.versionKey ?? null }) : rec.versionLabel ?? "Original";
}

/** Card image: the dish photo in a 4:5 frame, or a monochrome initial when there's none. */
function cardImage(recipeId, title) {
  const p = dishPhoto(recipeId);
  return p ? `<span class="card-img" data-initial="${ini(title)}">${photo({ ...p, alt: "" }, { sizes: "(max-width: 420px) 45vw, 180px" })}</span>`
    : `<span class="card-img card-img--empty" aria-hidden="true">${ini(title)}</span>`;
}

function screenSaved() {
  const list = [...savedList()].sort((a, b) => (b.updatedAt ?? b.savedAt).localeCompare(a.updatedAt ?? a.savedAt));
  return `<div class="screen screen--root">
    <h1 class="h1" tabindex="-1">Saved</h1>
    ${list.length ? `<ul class="cards cards--wall">${list.map((f) => {
        const r = getRecipe(f.recipeId);
        const st = { portions: f.portions, applied: f.applied ?? [], versionKey: f.versionKey ?? null };
        const c = r && (st.applied.length || st.versionKey) ? compare(r, { portions: f.portions, applied: [], versionKey: null }, { kind: "state", applied: st.applied, versionKey: st.versionKey }) : null;
        return dishCard(r ?? { title: f.recipeTitle }, { action: "savedItem", a: [f.id], line: c ? versionOf(f) : "As it is", item: c ? changeLines(r, c).find((l) => !l.out)?.item : null, flag: r ? cardFlag(r, st) : "", sample: f.sample });
      }).join("")}</ul>`
      : `<section class="empty">
        <h2 class="h2">Nothing saved yet</h2>
        <p class="body">Save a recipe or a variation from its page, before or after you cook it. It stays here at the size you saved it.</p>
        ${btn("Explore recipes", "explore", { kind: "primary" })}
      </section>`}
  </div>`;
}

function screenSavedItem(t) {
  const f = findSaved(t.id);
  if (!f) return `${appbar("Saved")}<div class="screen"><h1 class="h1" tabindex="-1">Not found</h1>${btn("Back to Saved", "back", { kind: "primary" })}</div>`;
  const r = getRecipe(f.recipeId);
  const p = dishPhoto(f.recipeId);
  const from = f.copiedFrom ? findSaved(f.copiedFrom) : null;
  const minus = `<button type="button" class="btn btn--step" data-action="copyStep" data-args="[-1]" aria-label="One fewer serving">−</button>`;
  const plus = `<button type="button" class="btn btn--step" data-action="copyStep" data-args="[1]" aria-label="One more serving">+</button>`;
  return `${appbar("Saved")}
  ${p ? `<figure class="hero"><span class="media media--wide" data-initial="${ini(r?.title ?? f.recipeTitle)}">${photo(p, { eager: true })}</span></figure>` : ""}
  <div class="screen">
    <h1 class="h1" tabindex="-1">${esc(r?.title ?? f.recipeTitle)}</h1>
    <dl class="facts">
      <div><dt>Version</dt><dd>${esc(versionOf(f))}</dd></div>
      <div><dt>Servings</dt><dd>${f.portions}</dd></div>
      <div><dt>Saved</dt><dd>${f.sample ? `Example` : esc(date(f.savedAt))}</dd></div>
      ${from ? `<div><dt>Copied from</dt><dd>${plural(from.portions, "serving")} version</dd></div>` : ""}
    </dl>
    <div class="actions">${btn("Open this version", "openSaved", { kind: "primary" })}</div>
    <section class="block" aria-labelledby="copy-h">
      <h2 class="h2" id="copy-h">Make a different-sized copy</h2>
      <p class="note">Saves the same version at another size. This one stays at ${plural(f.portions, "serving")}.</p>
      <div class="servings">
        <label class="servings__label" for="copy-portions">Servings</label>
        <div class="stepper">${minus}<input id="copy-portions" class="stepper__input" type="text" inputmode="numeric" autocomplete="off" value="${esc(t.copyInput ?? f.portions)}" data-input="copy" ${t.copyError ? 'aria-invalid="true" aria-describedby="copy-error"' : ""}>${plus}</div>
        ${t.copyError ? `<p class="error" id="copy-error" role="alert">${esc(t.copyError)}</p>` : ""}
      </div>
      ${btn("Save copy", "copySave", { kind: "secondary" })}
      ${status(t.note, "copy-status")}
    </section>
  </div>`;
}

function screenHistory() {
  const list = allHistory();
  return `${appbar("Cooking history")}
  <div class="screen">
    <h1 class="h1" tabindex="-1">Cooking history</h1>
    <ul class="group">${list.map((b) => mediaRow(b.recipeId, `${esc(getRecipe(b.recipeId)?.title ?? b.recipeTitle)}${b.sample ? ` <span class="tag tag--demo">Example</span>` : ""}`, versionOf(b),
      `Cooked ${date(b.cookedAt ?? b.savedAt)} · ${plural(b.plannedPortions, "serving")}${b.containers != null ? ` · ${plural(b.containers, "container")}` : ""}`, "historyItem", [b.id])).join("")}</ul>
  </div>`;
}

function screenHistoryItem(t) {
  const b = findHistory(t.id);
  if (!b) return `${appbar("Cooking history")}<div class="screen"><h1 class="h1" tabindex="-1">Not found</h1></div>`;
  const r = getRecipe(b.recipeId);
  const from = b.madeFrom ? findHistory(b.madeFrom) : null;
  const minus = `<button type="button" class="btn btn--step" data-action="againStep" data-args="[-1]" aria-label="One fewer serving">−</button>`;
  const plus = `<button type="button" class="btn btn--step" data-action="againStep" data-args="[1]" aria-label="One more serving">+</button>`;
  return `${appbar("Cooking history")}
  <div class="screen">
    <h1 class="h1" tabindex="-1">${esc(r?.title ?? b.recipeTitle)}</h1>
    <dl class="facts">
      <div><dt>Version</dt><dd>${esc(versionOf(b))}</dd></div>
      <div><dt>Cooked</dt><dd>${esc(date(b.cookedAt ?? b.savedAt))}</dd></div>
      <div><dt>Servings</dt><dd>${b.plannedPortions}</dd></div>
      ${b.containers != null ? `<div><dt>Packed</dt><dd>${plural(b.containers, "container")}</dd></div>` : ""}
      ${from ? `<div><dt>Made again from</dt><dd>${esc(date(from.cookedAt ?? from.savedAt))}</dd></div>` : ""}
    </dl>
    ${b.sample ? `<p class="note">An example, for trying the app.</p>` : ""}
    <div class="actions">${btn("Save this version", "saveFromHistory", { kind: "secondary", ic: "bookmark" })}</div>
    ${status(t.note, "history-status")}
    <section class="block" aria-labelledby="again-h">
      <h2 class="h2" id="again-h">Cook it again</h2>
      <div class="servings">
        <label class="servings__label" for="again-portions">Servings</label>
        <div class="stepper">${minus}<input id="again-portions" class="stepper__input" type="text" inputmode="numeric" autocomplete="off" value="${esc(t.againInput ?? b.plannedPortions)}" data-input="again" ${t.againError ? 'aria-invalid="true" aria-describedby="again-error"' : ""}>${plus}</div>
        ${t.againError ? `<p class="error" id="again-error" role="alert">${esc(t.againError)}</p>` : ""}
      </div>
      ${btn("Open recipe", "again", { kind: "primary" })}
    </section>
  </div>`;
}

// ------------------------------------------------------------ Profile and About

const chip = (label, action, arg, on, extra = "") => `<button type="button" class="chip" data-action="${action}" data-args="${args([arg])}" aria-pressed="${on}" ${extra}>${esc(label)}</button>`;
const goalChips = () => GOALS.map((g) => chip(g.label, "toggleGoal", g.id, state.goals.includes(g.id))).join("");
const flagChip = (f) => `<button type="button" class="chip" data-action="toggleFlag" data-args="${args([f.key])}" aria-pressed="${state.flags.includes(f.key)}">${esc(upperFirst(f.label))}</button>`;
/**
 * Ingredients to flag, one set of choices: the families, anything typed, then Other ingredient,
 * which opens a search field in place. Typed ones sit with the rest and are removed by a tap too.
 */
function flagChips() {
  const other = termOpen
    ? `<span class="chip chip--search">${icon("search", "icon chip__icon")}<label class="visually-hidden" for="flag-term">Other ingredient</label><input id="flag-term" class="chip__field chip__field--wide" type="text" list="term-list" autocomplete="off" maxlength="30" placeholder="Search ingredients" value="${esc(termDraft)}" data-input="term" ${termError ? 'aria-invalid="true" aria-describedby="term-error"' : ""}><datalist id="term-list">${TERM_SUGGESTIONS.map((n) => `<option value="${esc(n)}"></option>`).join("")}</datalist><button type="button" class="chip__close" data-action="closeTerm" data-args="[]" aria-label="Close search">${icon("close", "icon")}</button></span>`
    : `<button type="button" class="chip chip--other" data-action="openTerm" data-args="[]">${icon("plus", "icon chip__icon")}Other ingredient</button>`;
  return `${ALLERGEN_FAMILIES.map(flagChip).join("")}${state.flagTerms.map(termChip).join("")}${other}`;
}
const flagError = () => (termError ? `<p class="error" id="term-error" role="alert">${esc(termError)}</p>` : "");
const linkRow = (label, action, meta = "") => `<li><button type="button" class="row row--link" data-action="${action}" data-args="[]"><span class="row__title">${esc(label)}</span><span class="row__meta">${esc(meta)}</span>${icon("next", "icon row__go")}</button></li>`;
function mediaRow(recipeId, title, sub, meta, action, a) {
  const p = dishPhoto(recipeId);
  return `<li><button type="button" class="row row--media" data-action="${action}" data-args="${args(a)}">
    ${p ? `<span class="thumb thumb--sm" data-initial="${ini(title)}">${photo({ ...p, alt: "" }, { sizes: "56px" })}</span>` : `<span class="thumb thumb--sm card-img--empty" aria-hidden="true">${ini(title)}</span>`}
    <span class="row__text"><span class="row__title">${title}</span>${sub ? `<span class="row__sub">${esc(sub)}</span>` : ""}${meta ? `<span class="row__meta">${esc(meta)}</span>` : ""}</span>
    ${icon("next", "icon row__go")}
  </button></li>`;
}
/** Ingredient names for "Add an ingredient" suggestions. Any ingredient can be added, listed or not. */
const TERM_SUGGESTIONS = [...new Set(Object.values(ITEMS).map((it) => (it.short ?? it.name.split(",")[0]).toLowerCase()))].sort();
const termChip = (t) => `<button type="button" class="chip" data-action="removeTerm" data-args="${args([t])}" aria-pressed="true" aria-label="${esc(upperFirst(t))}, flagged. Remove">${esc(upperFirst(t))}${icon("close", "icon chip__x")}</button>`;

/** Default servings: As written, 2, 4, or Other, which becomes a number field in place. */
function servingsChips() {
  const custom = state.defaultServings != null && !SERVING_CHOICES.includes(state.defaultServings);
  const other = servingsEditing
    ? `<label class="visually-hidden" for="servings-other">Other number of servings</label><input id="servings-other" class="chip__field" type="text" inputmode="numeric" autocomplete="off" maxlength="2" placeholder="#" value="${custom ? state.defaultServings : ""}" data-input="servingsOther" ${servingsError ? 'aria-invalid="true" aria-describedby="servings-error"' : ""}>`
    : `<button type="button" class="chip" data-action="servingsOther" data-args="[]" aria-pressed="${custom}" ${custom ? `aria-label="Other: ${state.defaultServings} servings. Edit"` : ""}>${custom ? `Other: ${state.defaultServings}` : "Other"}</button>`;
  return `<div class="chips chips--one-line" role="group" aria-labelledby="servings-h">${SERVING_CHOICES.map((n) => chip(n == null ? "As written" : String(n), "setServings", n, !servingsEditing && state.defaultServings === n)).join("")}${other}</div>
    ${servingsError ? `<p class="error" id="servings-error" role="alert">${esc(servingsError)}</p>` : ""}`;
}

/** Goals and Ingredients to flag: the same choices in Profile and behind Home's Edit. */
const prefSections = () => `<section class="p-sec" aria-labelledby="goals-h">
      <h2 class="h2" id="goals-h">I want</h2>
      <div class="chips" role="group" aria-labelledby="goals-h">${goalChips()}</div>
    </section>
    <section class="p-sec" aria-labelledby="flags-h">
      <h2 class="h2" id="flags-h">I avoid</h2>
      <div class="chips" role="group" aria-labelledby="flags-h">${flagChips()}</div>
      ${flagError()}
      <p class="note">Always check labels too.</p>
    </section>`;

function screenPrefs() {
  return `${appbar("Home")}
  <div class="screen profile">
    <h1 class="h1" tabindex="-1">What suits you</h1>
    ${prefSections()}
    <p class="note p-foot">Saved as you choose.</p>
  </div>`;
}

function screenProfile() {
  const hist = allHistory();
  const initial = state.name ? esc(state.name.charAt(0).toUpperCase()) : icon("user");
  return `<div class="hello">${drawing("green-chili", "hello__cut")}<h1 class="h1" tabindex="-1">${state.name ? `Hi, ${esc(state.name)}` : "Hi"}</h1></div>
  <div class="screen screen--root profile">
    <div class="me">
      <span class="me__avatar" aria-hidden="true">${initial}</span>
      ${nameEditing
        ? `<div class="me__edit"><label class="visually-hidden" for="profile-name">Your name</label><input id="profile-name" class="field" type="text" maxlength="24" autocomplete="given-name" placeholder="Your name" value="${esc(state.name)}" data-input="name">${btn("Save", "saveName", { kind: "secondary" })}</div>`
        : `<div class="me__text"><span class="me__name">${state.name ? "Your name" : "Add your name"}</span><span class="row__meta">Saved on this device</span></div>
           <button type="button" class="btn btn--link" id="name-edit" data-action="editName" data-args="[]">${state.name ? "Edit" : "Add"}</button>`}
    </div>

    ${prefSections()}

    <section class="p-sec" aria-labelledby="servings-h">
      <h2 class="h2" id="servings-h">Default servings</h2>
      <p class="note">For recipes you open from now on.</p>
      ${servingsChips()}
    </section>

    <section class="p-sec p-sec--bare" aria-labelledby="history-h">
      <h2 class="visually-hidden" id="history-h">Cooking history</h2>
      <ul class="group">${linkRow("Cooking history", "history", plural(hist.length, "cook"))}</ul>
    </section>

    <section class="p-sec" aria-labelledby="about-h">
      <h2 class="h2" id="about-h">About</h2>
      <ul class="group">
        ${linkRow("How estimates work", "about")}
        ${linkRow("Allergens and labels", "labels")}
        ${linkRow("Photo credits", "credits")}
      </ul>
    </section>
    <p class="note p-foot">Settings never change a recipe you've already adapted or saved.</p>
  </div>`;
}

function screenLabels() {
  return `${appbar("About")}
  <div class="screen">
    <h1 class="h1" tabindex="-1">Allergens and labels</h1>
    <p class="body">Apnao marks allergen families only from the ingredient list each recipe was written with. It can't see the products you buy.</p>
    <ul class="plain">
      <li>Packaged ingredients, like stock, spice blends, paneer or tofu, can contain or be made alongside other allergens. Read the label every time.</li>
      <li>A recipe with no flag isn't safe for an allergy. It only means none of its listed ingredients carry that tag.</li>
      <li>A change can add an allergen. The preview says so before you apply it.</li>
      <li>If you're cooking for someone with an allergy, check with them and follow their guidance.</li>
    </ul>
  </div>`;
}

function screenCredits() {
  return `${appbar("About")}
  <div class="screen">
    <h1 class="h1" tabindex="-1">Photo credits</h1>
    <p class="body">${esc(PHOTO_CREDIT)}</p>
    <h2 class="h2 section">Dishes</h2>
    <ul class="rows">${Object.entries(DISH_PHOTOS).map(([id, p]) => { const c = DISH_CREDITS[id]; return `<li class="row"><span class="row__text"><span class="row__title">${esc(getRecipe(id)?.title ?? p.alt)}</span><span class="row__meta">${c ? `${esc(c.by)} · <a href="${esc(c.url)}" target="_blank" rel="noopener">Unsplash</a>` : "Pexels · photographer not yet recorded"}</span></span></li>`; }).join("")}</ul>
  </div>`;
}

function screenAbout() {
  return `${appbar("About")}
  <div class="screen">
    <h1 class="h1" tabindex="-1">How estimates work</h1>
    <section class="section"><h2 class="h2">How they're worked out</h2>
      <p class="body">Quantities are scaled from the original recipe, the whole pot is added up from typical values per 100 g of each ingredient, then divided by your servings. Rounding happens only for display.</p>
      <p class="body">They're estimates: not measured and not checked against a nutrition database. Each figure could be about 15% higher or lower. Where an ingredient has no value, the total shows as Unavailable rather than a guess.</p></section>
    <section class="section"><h2 class="h2">Testing</h2>
      <p class="body">The recipes are home-style versions written for this app. Neither the recipes nor the changes have been kitchen-tested yet.</p></section>
    <section class="section"><h2 class="h2">Photos</h2><p class="body">${esc(PHOTO_CREDIT)} Credits are under Profile.</p></section>
  </div>`;
}

// ------------------------------------------------------------ Onboarding
// Four short steps on a first visit, and from the Onboarding checkpoint or Profile.
// It only sets goals, flags and a name (all optional, all editable in Profile),
// starting from what's already set, so saved recipes and history are never touched.

const ONBOARDING = [
  { id: "welcome", title: "The food you grew up with, your way", copy: "", cta: "Get started" },
  { id: "change", title: "See what a swap does, before you cook", copy: "" },
  { id: "prefs", title: "Anything to plan around?", copy: "" },
  { id: "name", title: "What should we call you?", copy: "Optional. It stays on this device.", cta: "Start cooking" },
];

/** The featured change, from the real data: chana masala with tofu added, not a tofu dish. */
function changeDemo() {
  const recipe = getRecipe(FEATURE.recipeId);
  const c = rowFor(recipe, original(recipe), { kind: "swap", id: FEATURE.swapId }, null).compare;
  const dm = (c.after.minutes ?? 0) - (c.before.minutes ?? 0);
  return `<div class="swapdemo">
    <span class="swapdemo__photo" data-initial="${ini(recipe.title)}">${photo({ ...dishPhoto(recipe.id), alt: "Chana masala" }, { eager: true })}</span>
    ${drawing("paneer", "swapdemo__cut")}
    <div class="swapdemo__panel change is-changed ${fieldClass("paneer")}">${bigNumber(`+${Math.round(gainOf(c, "protein"))}`, "g")}
      <p>protein a serving, if you add paneer to your chana masala. It takes ${dm} minutes longer.</p></div>
  </div>`;
}

function screenOnboard(t) {
  const i = Math.min(ONBOARDING.length - 1, Math.max(0, t.step ?? 0));
  const st = ONBOARDING[i];
  const last = i === ONBOARDING.length - 1;
  let media = ""; let body = "";
  if (st.id === "welcome") media = `<div class="scatter" aria-hidden="true">${["fresh-tomatoes", "spinach-fresh", "paneer", "chickpeas"].map((id) => drawing(id)).join("")}</div>`;
  if (st.id === "change") body = changeDemo();
  if (st.id === "prefs") body = `<div class="onboard__groups">
    <div class="onboard__group"><h2 class="h2" id="ob-focus-h">I want</h2>
      <div class="chips" role="group" aria-labelledby="ob-focus-h">${goalChips()}</div></div>
    <div class="onboard__group"><h2 class="h2" id="ob-flags-h">I avoid</h2>
      <div class="chips" role="group" aria-labelledby="ob-flags-h">${flagChips()}</div>
      ${flagError()}
      <p class="note">Always check labels.</p></div>
  </div>`;
  if (st.id === "name") body = `<div>
    <label class="visually-hidden" for="ob-name">Your name</label>
    <input id="ob-name" class="field field--big" type="text" maxlength="24" autocomplete="given-name" placeholder="Your name" value="${esc(state.name)}" data-input="name"></div>`;
  return `<div class="onboard onboard--${st.id}">
    <div class="onboard__top">
      ${i > 0 ? `<button type="button" class="btn btn--icon" data-action="onboardBack" data-args="[]" aria-label="Back">${icon("back")}</button>` : "<span></span>"}
      <div class="onboard__progress" role="progressbar" aria-label="Onboarding" aria-valuemin="1" aria-valuemax="${ONBOARDING.length}" aria-valuenow="${i + 1}" aria-valuetext="Step ${i + 1} of ${ONBOARDING.length}">${ONBOARDING.map((_, k) => `<span class="${k <= i ? "is-on" : ""}"></span>`).join("")}</div>
      ${last ? "<span></span>" : btn("Skip", "onboardDone", { kind: "link", a: ["skipped"] })}
    </div>
    <div class="onboard__body"><div class="onboard__block">
      ${media}
      <div class="onboard__text">
        <h1 class="h1" tabindex="-1">${esc(st.title)}</h1>
        ${st.copy ? `<p class="onboard__copy">${esc(st.copy)}</p>` : ""}
      </div>
      ${body}
    </div></div>
    <div class="onboard__cta">${last ? `<button type="button" class="btn btn--primary btn--hero btn--with-icon" data-action="onboardDone" data-args="${args(["done"])}"><span>${esc(st.cta)}</span>${icon("next")}</button>` : btn(st.cta ?? "Next", "onboardNext", { kind: "primary" })}</div>
  </div>`;
}

const SCREENS = {
  onboard: screenOnboard,
  home: screenHome, search: screenSearch, all: screenAll, recipe: screenRecipe, swaps: screenSwaps, preview: screenPreview, cook: screenCook,
  finish: screenFinish, saved: screenSaved, savedItem: screenSavedItem, history: screenHistory, historyItem: screenHistoryItem,
  profile: screenProfile, prefs: screenPrefs, about: screenAbout, labels: screenLabels, credits: screenCredits,
};
const MODAL = new Set(["swaps", "preview"]);
const FULL = new Set([...MODAL, "onboard", "cook", "recipe"]); // no tab bar

function tabbar() {
  const d = draft();
  return `<nav class="tabbar" aria-label="Main">${TABS.map((t) => {
    const on = d.tab === t.id;
    return `<button type="button" class="tab${on ? " is-on" : ""}" data-action="tab" data-args="${args([t.id])}" ${on ? 'aria-current="page"' : ""}>${t.label}</button>`;
  }).join("")}</nav>`;
}

function rail() {
  return `<button type="button" class="rail__toggle" data-action="railToggle" data-args="[]" aria-expanded="${railOpen}" aria-controls="rail-inner">Demo controls</button>
  <div class="rail__inner${railOpen ? " is-open" : ""}" id="rail-inner">
    <h2 class="rail__title">Walk through Apnao</h2>
    <p class="rail__sub">From choosing a dish to cooking it again.</p>
    <ol class="rail__list">${JOURNEYS.map((j, k) => { const at = JOURNEYS.findIndex((x) => x.id === state.current); return `<li class="rail__step${k < at ? " is-done" : ""}${k === at ? " is-on" : ""}"><button type="button" class="rail__item" data-action="journey" data-args="${args([j.id])}" ${j.id === state.current ? 'aria-current="step"' : ""}><span class="rail__dot" aria-hidden="true"></span><span>${esc(j.label)}</span></button></li>`; }).join("")}</ol>
    <button type="button" class="rail__restart" data-action="restart" data-args="[]">Restart this checkpoint</button>
    ${flashRail ? `<p class="rail__note" role="status">${esc(flashRail)}</p>` : ""}
    ${storageNotice ? `<p class="rail__note" role="alert">${esc(storageNotice)}</p>` : ""}
  </div>`;
}

// ------------------------------------------------------------ render loop

const railEl = document.getElementById("rail");
const phoneEl = document.getElementById("phone");

function valid(e) {
  if (!e || !SCREENS[e.screen]) return false;
  if (e.screen === "recipe") return !!getRecipe(e.recipeId);
  if (["swaps", "preview", "cook"].includes(e.screen)) return !!recEntry();
  return true;
}

/**
 * Keeps connected phrases on one line by joining them with no-break spaces: a number and its
 * unit ("200 g"), a range ("10 to 12 minutes"), a lead-in ("about 6 minutes"), "per serving",
 * and a middle dot with the words before it. Visible text only, never attributes or fields.
 */
const NB = "\u00a0";
const joinPhrases = (t) => t
  .replace(/([\d¼½¾⅓⅔⅛]) (g|kg|ml|l|kcal|min|minutes?|seconds?|hours?|tsp|tbsp|cups?|cloves?|servings?|containers?|dish(?:es)?|changes|times)\b/g, `$1${NB}$2`)
  .replace(/(\d) to (?=\d)/g, `$1${NB}to${NB}`)
  .replace(/\b(about|for|to|of|instead of) (?=[\d¼½¾⅓⅔⅛])/gi, (m) => m.replace(/ /g, NB))
  .replace(/\bper serving\b/g, `per${NB}serving`)
  .replace(/ · /g, `${NB}· `);
function keepPhrases(rootEl) {
  const walk = document.createTreeWalker(rootEl, NodeFilter.SHOW_TEXT);
  while (walk.nextNode()) {
    const n = walk.currentNode;
    if (n.parentElement.closest("option, textarea, .h1")) continue;
    const next = joinPhrases(n.data);
    if (next !== n.data) n.data = next;
  }
}

// Over the photo the recipe's back and save buttons float. Past it they sit on a white bar, so
// they never land on top of the text or the Start cooking button.
let pastPhoto = null;
function watchPhoto() {
  pastPhoto?.disconnect();
  const dish = phoneEl.querySelector(".dish");
  if (!dish) return;
  pastPhoto = new IntersectionObserver((seen) => phoneEl.querySelector(".float")?.classList.toggle("is-bar", !seen.at(-1).isIntersecting), { rootMargin: "-84px 0px 0px" });
  pastPhoto.observe(dish);
}

function render() {
  draft();
  if (!stack().every(valid)) { state.drafts[state.current] = seedDraft(state.current); nav = { kind: "push" }; }
  const e = top();
  const active = document.activeElement;
  const keepId = active?.id && phoneEl.contains(active) ? active.id : null;
  const sel = keepId && active.selectionStart != null ? [active.selectionStart, active.selectionEnd] : null;
  const keepAction = !keepId && active?.dataset?.action ? { action: active.dataset.action, args: active.dataset.args, rail: railEl.contains(active) } : null;

  const modal = FULL.has(e.screen);
  applyTheme();
  phoneEl.innerHTML = `<div class="app${modal ? " app--modal" : ""}${e.screen === "onboard" ? " app--onboard" : ""}" data-screen="${e.screen}"><div class="statusbar" aria-hidden="true"></div>${SCREENS[e.screen](e)}${modal ? "" : tabbar()}</div>`;
  keepPhrases(phoneEl);
  watchPhoto();
  persist();
  railEl.innerHTML = rail();

  const n = nav; nav = null;
  if (n?.kind === "push") {
    setScroll(0);
    if (n.keepRail || keepAction?.rail || n.keepFocus) restore(keepAction);
    else phoneEl.querySelector("h1")?.focus({ preventScroll: true });
  } else if (n?.kind === "return" || n?.kind === "tab") {
    setScroll(e.scroll ?? 0);
    if (focusAfter) phoneEl.querySelector(focusAfter)?.focus({ preventScroll: true });
    else if (n.kind === "tab" || keepAction?.rail) restore(keepAction);
    else if (e.focusKey && !restore({ ...e.focusKey, rail: false })) phoneEl.querySelector("h1")?.focus({ preventScroll: true });
    else if (!e.focusKey) phoneEl.querySelector("h1")?.focus({ preventScroll: true });
  } else if (focusAfter) {
    const el = phoneEl.querySelector(focusAfter);
    if (el) { if (!el.matches("button, input, select, [tabindex]")) el.setAttribute("tabindex", "-1"); el.focus({ preventScroll: true }); }
  } else if (keepId) {
    const el = document.getElementById(keepId);
    if (el) { el.focus(); if (sel && el.setSelectionRange) try { el.setSelectionRange(...sel); } catch { /* not a text field */ } }
  } else if (keepAction) restore(keepAction);
  focusAfter = null;
}
function applyTheme() {
  const root = document.documentElement;
  root.dataset.theme = "light";
}
function restore(k) {
  if (!k) return false;
  const rootEl = k.rail ? railEl : phoneEl;
  const el = [...rootEl.querySelectorAll("[data-action]")].find((x) => x.dataset.action === k.action && x.dataset.args === k.args);
  el?.focus({ preventScroll: true });
  return !!el;
}

document.addEventListener("click", (ev) => {
  const t = ev.target.closest("[data-action]");
  if (!t || t.disabled || t.getAttribute("aria-disabled") === "true") return;
  const fn = actions[t.dataset.action];
  if (!fn) return;
  activator = { action: t.dataset.action, args: t.dataset.args };
  if (servingsEditing && !["servingsOther", "setServings"].includes(t.dataset.action)) {
    const p = parseCount(document.getElementById("servings-other")?.value ?? "", { noun: "servings" });
    if (p.ok) state.defaultServings = p.value;
    servingsEditing = false; servingsError = null;
  }
  if (termOpen && !["openTerm", "closeTerm", "addTerm"].includes(t.dataset.action)) { termOpen = false; termDraft = ""; termError = null; }
  if (t.dataset.action !== "restart" && t.dataset.action !== "railToggle") flashRail = null;
  nav = { kind: "push" };
  fn(...JSON.parse(t.dataset.args || "[]"));
  render();
});

document.addEventListener("input", (ev) => {
  const id = ev.target.dataset?.input;
  if (!id) return;
  const t = top();
  if (id === "portions") setPortions(t, ev.target.value);
  if (id === "search") t.query = ev.target.value;
  if (id === "copy") { t.copyInput = ev.target.value; t.copyError = null; t.note = null; }
  if (id === "again") { t.againInput = ev.target.value; t.againError = null; }
  if (id === "pack") { t.packInput = ev.target.value; t.packError = null; t.packed = false; }
  // Names and typed ingredients update state without re-rendering, so typing isn't interrupted.
  if (id === "name") { state.name = String(ev.target.value).slice(0, 24); persist(); return; }
  if (id === "term") {
    termDraft = ev.target.value; termError = null;
    // A suggestion picked from the list adds it straight away, like pressing Enter.
    const picked = ev.inputType === "insertReplacementText" || ev.inputType == null;
    if (picked && TERM_SUGGESTIONS.includes(cleanTerm(termDraft))) { activator = null; nav = null; actions.addTerm(); render(); }
    return;
  }
  if (id === "servingsOther") return; // read on Enter, so typing isn't interrupted
  nav = null;
  render();
});

document.addEventListener("change", (ev) => {
  const kind = ev.target.dataset?.change;
  if (!kind) return;
  if (kind === "ask") { top().ask = ev.target.value; focusAfter = "#ask"; }
  nav = null;
  render();
});

document.addEventListener("keydown", (ev) => {
  const enter = { again: "again", copy: "copySave", pack: "packSave", term: "addTerm", servingsOther: "servingsOtherDone", name: top().screen === "onboard" ? "onboardDone" : "saveName" }[ev.target.dataset?.input];
  if (ev.key === "Escape" && ev.target.dataset?.input === "term") { activator = null; actions.closeTerm(); render(); return; }
  if (ev.key === "Escape" && ev.target.dataset?.input === "servingsOther") { servingsEditing = false; servingsError = null; nav = null; focusAfter = '[data-action="servingsOther"]'; render(); return; }
  if (ev.key === "Enter" && enter) { ev.preventDefault(); activator = null; nav = null; actions[enter](); render(); }
  if (ev.key === "Escape" && MODAL.has(top().screen)) { activator = null; actions.back(); render(); }
});

// A photo that fails to load (missing file, offline) becomes its frame's initial-letter
// placeholder instead of an empty box.
document.addEventListener("error", (ev) => {
  const img = ev.target;
  if (img?.tagName !== "IMG") return;
  const frame = img.closest("[data-initial]");
  if (frame) frame.classList.add("is-missing");
}, true);

window.addEventListener("hashchange", () => {
  const id = hashId(location.hash);
  if (id && id !== state.current) { actions.journey(id); render(); }
});

history.replaceState(null, "", `#/${state.current}`);
render();

// Exposed for verification only; not used by the UI.
window.__app01 = { get state() { return state; }, storageMode, EDITORIAL_RECORD, replacedBy };
