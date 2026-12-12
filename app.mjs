import { categories, hardware, modes } from "./recipes.mjs";
import { labels } from "./labels.mjs";
import { readState, searchFor, useDefaults, recommend, manifestFor, guideFor, eventCounterEnabled } from "./planner.mjs";
import { DEMO, synthesizeTransition } from "./demo.mjs";

const $ = id => document.getElementById(id);
let state = readState(location.search);
let guideOpen = false;
let demoWav;
let demoURL;

const t = key => labels[key];

function element(tag, content, className) {
  const node = document.createElement(tag);
  if (content != null) node.textContent = content;
  if (className) node.className = className;
  return node;
}

function button(label, variant, handler, id) {
  const node = element("button", label, "button " + variant);
  node.type = "button";
  if (id) node.id = id;
  node.addEventListener("click", handler);
  return node;
}

function selectOptions(select, records, active) {
  select.replaceChildren(...Object.entries(records).map(([id, record]) => new Option(record.label ?? record, id)));
  select.value = active;
}

function update(changes, { announcement = true, focus } = {}) {
  state = { ...state, ...changes };
  const next = location.pathname + searchFor(state) + location.hash;
  if (next !== location.pathname + location.search + location.hash) history.pushState(null, "", next);
  render(announcement);
  if (focus) $(focus)?.focus();
}


function download(blob, name) {
  const url = URL.createObjectURL(blob);
  const link = element("a");
  link.href = url;
  link.download = name;
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 30000);
}

function downloadJSON(data, filename) {
  download(new Blob([JSON.stringify(data, null, 2) + "\n"], { type: "application/json;charset=utf-8" }), filename);
}

async function copyGuide(guide, status, textArea) {
  try {
    await navigator.clipboard.writeText(guide);
    status.textContent = t("copied");
  } catch {
    const active = document.activeElement;
    textArea.hidden = false;
    textArea.value = guide;
    textArea.focus();
    textArea.select();
    try {
      if (document.execCommand("copy")) {
        textArea.hidden = true;
        active?.focus();
        status.textContent = t("copied");
        return;
      }
    } catch {
      // Keep the manual selection available.
    }
    status.textContent = t("manualCopy");
  }
}

function appendList(parent, title, items, kind = "ul") {
  const list = element(kind);
  for (const item of items) {
    const line = element("li");
    line.append(item);
    list.append(line);
  }
  parent.append(element("h4", title), list);
}

function renderGuide(manifest) {
  $("setup-panel").hidden = !guideOpen || !manifest;
  const body = $("setup-body");
  body.replaceChildren();
  if ($("setup-panel").hidden) return;
  body.append(element("p", manifest.setupStatusDetail));
  appendList(body, t("settings"), [...Object.entries(manifest.runtime), ...Object.entries(manifest.settings)]
    .map(([name, value]) => name + " · " + (Array.isArray(value) ? value.join(", ") : value)));
  appendList(body, t("setupTitle"), manifest.setup, "ol");
  body.append(manifest.launchCommand
    ? element("pre", manifest.launchCommand, "command")
    : element("p", t("noCommand"), "notice"));
  appendList(body, t("prompt"), [manifest.example.prompt]);
  appendList(body, t("limits"), [manifest.limitations, ...manifest.licenseNotes.slice(1)]);
  appendList(body, t("sources"), manifest.sources.map(({ label, url }) => {
    const a = element("a", label);
    a.href = url;
    return a;
  }));
}

function renderResult(result, announce) {
  const { recipe, fallback, invalid } = result;
  const pcMatches = state.pc === "reference";
  const extra = {
    edit: t("edit"), broll: t("broll"), duration: t("durationFallback"),
    hardwareNote: t(pcMatches ? "verifiedNote" : "unverifiedNote"), moss: t("moss"), assetNote: t("assetNote"),
  };
  const view = $("result");
  const overline = element("div", null, "overline");
  overline.append(element("span", t("suggestion")), element("span", t(pcMatches ? "matched" : "unmatched"),
    "hardware-tag" + (pcMatches ? "" : " unverified")));
  view.replaceChildren(overline, element("h3", recipe.model), element("p", recipe.description, "description"));
  if (!pcMatches) view.append(element("p", extra.hardwareNote, "notice"));
  if (fallback) view.append(element("p", extra[fallback], "notice"));
  if (invalid) view.append(element("p", t("invalid"), "notice"));

  const metrics = element("dl", null, "metrics");
  for (const [label, value] of recipe.metrics) {
    const metric = element("div");
    metric.append(element("dt", label), element("dd", value));
    metrics.append(metric);
  }
  view.append(metrics, element("p", recipe.timing, "result-note"),
    element("p", recipe.license, "license-note"));
  if (state.mode === "commercial" && recipe.id === "local-typo-poster") {
    view.append(element("p", extra.moss, "notice"));
  }
  view.append(element("p", recipe.statusDetail, "result-note"));

  if (announce) $("selection-status").textContent = invalid ? t("invalid") : recipe.model;
  if (invalid) {
    renderGuide(null);
    return;
  }

  const manifest = manifestFor(state, result, extra);
  const guide = guideFor(manifest, labels);
  const status = element("p", "", "copy-status");
  status.setAttribute("role", "status");
  const textArea = element("textarea", null, "manual-copy");
  textArea.readOnly = true;
  textArea.hidden = true;
  textArea.setAttribute("aria-label", t("setupTitle"));
  const actions = element("div", null, "result-actions");
  const toggle = button(t(guideOpen ? "hideSetup" : "openSetup"), "quiet", () => {
    guideOpen = !guideOpen;
    toggle.textContent = t(guideOpen ? "hideSetup" : "openSetup");
    toggle.setAttribute("aria-expanded", String(guideOpen));
    renderGuide(manifest);
    if (guideOpen) $("setup-title").focus();
  }, "toggle-setup");
  toggle.setAttribute("aria-expanded", String(guideOpen));
  toggle.setAttribute("aria-controls", "setup-panel");
  actions.append(
    button(t("download"), "primary", () => downloadJSON(manifest, recipe.id + ".setup.json"), "download-config"),
    button(t("copy"), "secondary", () => copyGuide(guide, status, textArea), "copy-setup"),
    toggle,
  );
  view.append(actions, status, textArea);
  renderGuide(manifest);
}

function renderDemo() {
  const audio = $("demo-audio");
  $("demo").hidden = !state.demo;
  if (state.demo && !demoURL) {
    demoWav ??= synthesizeTransition();
    demoURL = URL.createObjectURL(demoWav);
    audio.src = demoURL;
  } else if (!state.demo && demoURL) {
    audio.pause();
    audio.removeAttribute("src");
    audio.load();
    URL.revokeObjectURL(demoURL);
    demoURL = null;
  }
}

function render(announce = false) {
  $("categories").replaceChildren(...Object.entries(categories).map(([id, category]) => {
    const node = button(null, "category", () => {
      if (id === state.category) return;
      guideOpen = false;
      update(useDefaults(id), { focus: "category-" + id });
    }, "category-" + id);
    node.className = "category";
    node.setAttribute("aria-pressed", String(id === state.category));
    const symbol = element("span", category.symbol);
    symbol.setAttribute("aria-hidden", "true");
    node.append(symbol, element("span", category.label));
    return node;
  }));
  selectOptions($("use-case"), categories[state.category].cases, state.use);
  selectOptions($("use-mode"), modes, state.mode);
  selectOptions($("hardware"), hardware, state.pc);
  const result = recommend(state);
  const duration = $("duration");
  $("duration-field").hidden = !result.recipe.duration;
  duration.value = state.seconds;
  const range = result.recipe.duration;
  if (range) {
    duration.min = range[0];
    duration.max = state.use === "draft" ? 300 : range[1];
    $("duration-help").textContent = duration.min + "–" + duration.max + " s";
  }
  duration.setAttribute("aria-invalid", String(result.invalid));
  renderResult(result, announce);
  renderDemo();
}

$("use-case").addEventListener("change", event => update(useDefaults(state.category, event.target.value)));
$("use-mode").addEventListener("change", event => update({ mode: event.target.value }));
$("hardware").addEventListener("change", event => update({ pc: event.target.value }));
$("duration").addEventListener("change", event => update({ seconds: event.target.value }));
$("reset").addEventListener("click", () => {
  guideOpen = false;
  update(readState());
});
$("try-demo").addEventListener("click", () => {
  guideOpen = false;
  update({ ...useDefaults("sfx", "transition"), demo: true }, { focus: "demo-title" });
  const audio = $("demo-audio");
  audio.currentTime = 0;
  audio.play().catch(() => {
    // Native controls remain available if the browser blocks playback.
  });
});
$("close-demo").addEventListener("click", () => update({ demo: false }, { focus: "download-config" }));
$("download-wav").addEventListener("click", () => download(demoWav, "synthetic-transition.wav"));
$("download-demo").addEventListener("click", () => downloadJSON(DEMO, "synthetic-transition.demo.json"));
window.addEventListener("popstate", () => {
  guideOpen = false;
  state = readState(location.search);
  render(true);
});
render();

if (eventCounterEnabled(location)) {
  const snippet = $("event-counter").content.querySelector("script");
  const script = element("script");
  script.defer = snippet.defer;
  script.dataset.project = snippet.dataset.project;
  script.src = snippet.src;
  $("event-counter-disclosure").hidden = false;
  document.body.append(script);
}
