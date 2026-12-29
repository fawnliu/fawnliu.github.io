"use strict";

const byId = (id) => document.getElementById(id);
// Main results in column order Overall, Backward, Instant, Future.
// Each row pairs a Direct run with a zero-shot Agentic run.
const models = [
  ["GPT-5.6-sol",         [49.79, 62.05, 58.91, 41.62], [60.63, 68.66, 71.43, 52.76]],
  ["Kimi-k3",             [40.44, 46.30, 50.17, 33.73], [53.18, 60.94, 61.43, 46.71]],
  ["Qwen3.5-397B-A17B",   [28.28, 32.44, 31.60, 25.39], [50.99, 55.75, 56.22, 46.93]],
  ["Doubao-Seed-2.0-Lite",[26.11, 25.67, 25.04, 26.80], [49.26, 52.76, 51.18, 47.28]],
  ["Gemini-3.8-Flash",    [26.67, 33.23, 36.97, 19.47], [45.60, 66.46, 67.82, 28.20]],
  ["Qwen3.5-27B",         [19.76, 27.40, 26.13, 14.30], [45.26, 49.76, 49.75, 41.67]],
  ["MOSS-VL-Realtime",    [26.09, 22.52, 21.34, 29.56], [29.45, 22.83, 20.84, 35.79]],
  ["JoyAI-VL-Interaction",[18.44, 24.09, 22.61, 14.69], [27.45, 24.09, 21.34, 31.58]],
  ["Qwen3.5-9B",          [10.84, 18.74, 19.75,  3.99], [24.65, 38.58, 37.82, 13.90]]
];
const metricButtons = document.querySelectorAll(".metrics button");
function renderResults(metric) {
  metricButtons.forEach((button, i) => button.setAttribute("aria-pressed", i === metric));
  const n = [821, 127, 238, 456][metric];
  const label = metricButtons[metric].textContent;
  byId("comparison").textContent = n + " questions · 0–100 points";
  byId("metric-caption").textContent = label + " scores of " + models.length + " models";
  const rows = models.map(([name, direct, agentic]) => [name, direct[metric], agentic[metric]]);
  rows.sort((a, b) => b[2] - a[2] || b[1] - a[1]);
  byId("scores").replaceChildren(...rows.map(([name, direct, agentic]) => {
    const row = document.createElement("tr");
    const delta = agentic - direct;
    const change = (delta > 0 ? "+" : "") + delta.toFixed(2);
    row.innerHTML =
      '<th scope="row">' + name + '</th>' +
      '<td class="bars"><div style="--direct:' + direct + '%;--agentic:' + agentic + '%"></div></td>' +
      '<td>' + direct.toFixed(2) + '</td><td>' + agentic.toFixed(2) + '</td>' +
      '<td class="' + (delta > 0 ? 'gain' : delta < 0 ? 'loss' : '') + '">' + change + '</td>';
    return row;
  }));
}
metricButtons.forEach((button, i) => button.addEventListener("click", () => renderResults(i)));
renderResults(0);

const csv = ["model,setting,future_trigger,overall_821,backward_127,instant_238,future_456"];
for (const [model, direct, agentic] of models) {
  for (const [setting, scores] of [["Direct", direct], ["Agentic", agentic]]) {
    csv.push([model, setting, "autonomous", ...scores.map(s => s.toFixed(2))].join(","));
  }
}
byId("export").href = "data:text/csv;charset=utf-8," + encodeURIComponent(csv.join("\r\n") + "\r\n");
byId("export").hidden = false;

const preview = byId("preview");
const detail = byId("detail");
const viewport = preview.querySelector(".viewport");
function setZoom(zoom) {
  byId("magnify").setAttribute("aria-pressed", zoom);
  byId("magnify").textContent = zoom ? "Fit to window" : "Zoom in";
  viewport.classList.toggle("magnified", zoom);
  viewport.scrollTo(0, 0);
}
for (const link of document.querySelectorAll(".zoom")) {
  link.addEventListener("click", event => {
    if (!preview.showModal || event.metaKey || event.ctrlKey || event.shiftKey) return;
    event.preventDefault();
    const image = link.querySelector("img");
    const source = image.currentSrc || image.src;
    detail.style.setProperty("--original-width", image.getAttribute("width") + "px");
    detail.src = source;
    detail.alt = image.alt;
    byId("preview-name").textContent = link.dataset.title;
    preview.showModal();
    setZoom(false);
    if (source !== link.href) {
      // Keep the cached preview visible during a slow or failed full-size request.
      const original = new Image();
      original.onload = () => {
        if (preview.open && detail.src === source) detail.src = original.src;
      };
      original.src = link.href;
    }
  });
}
byId("dismiss").addEventListener("click", () => preview.close());
preview.addEventListener("click", event => {
  if (event.target === preview) preview.close();
});
byId("magnify").addEventListener("click", () => setZoom(!viewport.classList.contains("magnified")));
detail.addEventListener("click", event => {
  const x = event.offsetX / detail.clientWidth;
  const y = event.offsetY / detail.clientHeight;
  setZoom(!viewport.classList.contains("magnified"));
  viewport.scrollTo(x * detail.clientWidth - viewport.clientWidth / 2, y * detail.clientHeight - viewport.clientHeight / 2);
});
