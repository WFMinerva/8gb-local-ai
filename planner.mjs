import { VERSION, REFERENCE, categories, hardware, modes, recipes } from "./recipes.mjs";

export const DEFAULT = Object.freeze({ category: "image", use: "general", mode: "explore", pc: "reference" });
const audioCategories = new Set(["music", "sfx"]);
const valid = (options, id, fallback) => Object.hasOwn(options, id) ? id : fallback;

export function eventCounterEnabled(url) {
  return url.origin === "https://wfminerva.github.io" &&
    (url.pathname === "/8gb-local-ai/" || url.pathname === "/8gb-local-ai/index.html");
}

export function readState(search = "") {
  const params = new URLSearchParams(search);
  const category = valid(categories, params.get("category"), DEFAULT.category);
  const cases = categories[category].cases;
  const use = valid(cases, params.get("use"), Object.keys(cases)[0]);
  const clip = params.get("seconds");
  const seconds = audioCategories.has(category) ? clip ?? String(cases[use].duration) : "";
  return {
    category, use, seconds,
    mode: valid(modes, params.get("mode"), DEFAULT.mode),
    pc: valid(hardware, params.get("pc"), DEFAULT.pc),
    demo: params.get("demo") === "1" && category === "sfx" && use === "transition",
  };
}

export function searchFor(state) {
  const next = new URLSearchParams();
  if (state.category !== DEFAULT.category) next.set("category", state.category);
  const cases = categories[state.category].cases;
  if (state.use !== Object.keys(cases)[0]) next.set("use", state.use);
  if (audioCategories.has(state.category) && state.seconds !== String(cases[state.use].duration)) {
    next.set("seconds", state.seconds);
  }
  for (const field of ["mode", "pc"]) {
    if (state[field] !== DEFAULT[field]) next.set(field, state[field]);
  }
  if (state.demo) next.set("demo", "1");
  return next.toString() ? "?" + next.toString() : "";
}

export function useDefaults(category, use = Object.keys(categories[category].cases)[0]) {
  const selected = categories[category].cases[use];
  return { category, use, seconds: selected.duration === undefined ? "" : String(selected.duration), demo: false };
}

export function recommend(state) {
  const use = categories[state.category].cases[state.use];
  const decimal = /^(?:\d+(?:\.\d+)?|\.\d+)(?:e[+-]?\d+)?$/i;
  const seconds = use.duration !== undefined && decimal.test(state.seconds) ? Number(state.seconds) : null;
  let id = use.pick;
  let fallback = null;
  let prompt = use.prompt;
  if (state.category === "image" && state.mode === "commercial") {
    id = "local-typo-poster";
    if (state.use === "edit") {
      fallback = "edit";
      prompt = categories.image.cases.general.prompt;
    } else if (state.use === "broll") {
      fallback = "broll";
    }
  }
  if (id === "sa3-small-music" && seconds > 180 && seconds <= 300) {
    id = "sa3-medium";
    fallback = "duration";
  }
  const recipe = recipes[id];
  const invalid = Boolean(recipe.duration && (
    seconds === null || !Number.isFinite(seconds) ||
    seconds < recipe.duration[0] || seconds > recipe.duration[1]
  ));
  return { recipe, seconds, invalid, fallback, prompt };
}

export function manifestFor(state, result, copy) {
  if (result.invalid) throw new Error("The requested duration is outside the recipe range.");
  const { recipe, fallback, seconds, prompt } = result;
  const commercialMoss = recipe.id === "local-typo-poster" && state.mode === "commercial";
  const settings = { ...recipe.settings };
  if (commercialMoss) {
    settings.selectedSteps = settings.baseSteps;
    settings.acceleratedAdapterEnabled = false;
  }
  if (seconds !== null) settings.requestedSeconds = seconds;
  return {
    format: "8gb-local-ai.setup", version: VERSION, language: "en",
    presetId: recipe.id, model: recipe.model,
    selection: { category: state.category, useCase: state.use, intendedUse: state.mode, hardwareProfile: state.pc },
    hardwareEvidence: state.pc === "reference" ? "tested-reference-profile" : "unverified-selection",
    referenceHardware: REFERENCE,
    hardwareNote: copy.hardwareNote,
    recommendationNote: fallback ? copy[fallback] : null,
    setupStatus: recipe.status,
    setupStatusDetail: recipe.statusDetail,
    runtime: recipe.runtime,
    settings,
    setup: recipe.steps,
    launchCommand: recipe.command ?? null,
    example: { kind: "original-input-prompt", prompt: prompt },
    historicalMeasurements: recipe.metrics.map(([label, value]) => ({ label: label, value })),
    timingNotes: recipe.timing,
    licenseNotes: [recipe.license, ...(commercialMoss ? [copy.moss] : []), copy.assetNote],
    limitations: recipe.missing,
    sources: recipe.links.map(([label, url]) => ({ label, url })),
  };
}

export function guideFor(data, labels) {
  const section = (title, lines) => ["", "## " + title, ...lines, ""];
  return [
    "# " + data.model,
    data.presetId + " · v" + data.version,
    data.hardwareNote,
    data.setupStatusDetail,
    ...(data.recommendationNote ? [data.recommendationNote] : []),
    ...section(labels.settings, [
      ...Object.entries(data.runtime).map(([key, value]) => "- " + key + ": " + value),
      ...Object.entries(data.settings).map(([key, value]) => "- " + key + ": " + (Array.isArray(value) ? value.join(", ") : value)),
    ]),
    ...section(labels.setupTitle, data.setup.map((line, i) => (i + 1) + ". " + line)),
    ...(data.launchCommand ? ["```powershell", data.launchCommand, "```", ""] : [labels.noCommand, ""]),
    ...section(labels.prompt, [data.example.prompt]),
    ...section(labels.timingsTitle, [...data.historicalMeasurements.map(({ label, value }) => "- " + label + ": " + value), "", data.timingNotes]),
    ...section(labels.licenseTitle, data.licenseNotes.map(note => "- " + note)),
    ...section(labels.limits, [data.limitations]),
    ...section(labels.sources, data.sources.map(({ label, url }) => "- " + label + " — " + url)),
  ].join("\n");
}
