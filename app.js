// Download page: name the visitor's installer on the button, fill in version, date and sizes from GitHub's public
// release API, and run the demo videos. Every link works without this script; when the API fails, the text and sizes
// written in index.html stay.
"use strict";

const REPO = "dev-taosif-net/querithm-releases";
const LATEST = `https://github.com/${REPO}/releases/latest/download/`;
const CACHE_KEY = "querithm-release-v2";
const CACHE_MS = 15 * 60 * 1000; // the unauthenticated API allows 60 requests per hour per IP

const el = (id) => document.getElementById(id);

const DOWNLOADS = {
  windows: { label: "Windows", asset: "Querithm-windows-x64-setup.exe", note: "64-bit" },
  "macos-arm64": { label: "Mac", asset: "Querithm-macos-arm64.dmg", note: "Apple Silicon" },
  "macos-x64": { label: "Mac", asset: "Querithm-macos-x64.dmg", note: "Intel" },
  macos: { label: "Mac", asset: null, note: "Apple Silicon or Intel" }, // chip unknown: the visitor picks below
  linux: { label: "Linux", asset: "Querithm-linux-x64.AppImage", note: "AppImage" },
};

function detectOs() {
  const uad = navigator.userAgentData;
  const p = ((uad && uad.platform) || navigator.platform || "").toLowerCase();
  if ((uad && uad.mobile) || /android|iphone|ipad|ipod/i.test(navigator.userAgent)) return null;
  if (p.includes("win")) return "windows";
  if (p.includes("mac")) return navigator.maxTouchPoints > 1 ? null : "macos"; // iPadOS reports itself as a Mac
  return p.includes("linux") ? "linux" : null;
}

// Chromium browsers report the CPU; Safari and Firefox do not.
async function detectMacChip() {
  try {
    const { architecture } = await navigator.userAgentData.getHighEntropyValues(["architecture"]);
    return architecture === "x86" ? "macos-x64" : architecture === "arm" ? "macos-arm64" : "macos";
  } catch {
    return "macos";
  }
}

function showDownload(choice, version, size) {
  const get = el("get");
  get.textContent = `Download for ${choice.label}`;
  get.href = choice.asset ? LATEST + choice.asset : "#download";
  el("get-meta").textContent = [`Version ${version}`, size, choice.note].filter(Boolean).join(", ");
}

function markOs(os) {
  const card = document.querySelector(`.os [data-os="${os}"]`);
  card.classList.add("mine");
  card.querySelector("h3").insertAdjacentHTML("beforeend", "<small>Your system</small>");
  document.querySelector(`details[data-os="${os}"]`).open = true;
}

// Only the fields the page uses, with types checked: the response is external data.
function slim(release) {
  const version = /^v?(\d+(?:\.\d+)+)$/.exec(String(release.tag_name));
  const at = Date.parse(release.published_at);
  if (!version || !Array.isArray(release.assets)) throw new Error("unexpected API response");
  return {
    version: version[1],
    at: Number.isFinite(at) ? at : null,
    sizes: Object.fromEntries(release.assets.filter((a) => Number.isFinite(a.size) && a.size > 0).map((a) => [String(a.name), a.size])),
  };
}

async function fetchLatest() {
  try {
    const kept = JSON.parse(localStorage.getItem(CACHE_KEY));
    if (kept && Date.now() - kept.at < CACHE_MS && kept.release.sizes) return kept.release;
  } catch {
    // no storage or an unreadable entry: ask the API
  }
  const res = await fetch(`https://api.github.com/repos/${REPO}/releases/latest`, { headers: { Accept: "application/vnd.github+json" } });
  if (!res.ok) throw new Error(`GitHub API ${res.status}`);
  const release = slim(await res.json());
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify({ at: Date.now(), release }));
  } catch {
    // storage blocked or full: the page asks the API again next time
  }
  return release;
}

const formatSize = (bytes) => `${(bytes / (1024 * 1024)).toFixed(1)} MB`;

function render(release, choice) {
  el("version").textContent = release.version;
  if (release.at) el("released").textContent = `Released on ${new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(release.at)}.`;
  el("whats-new").href = `https://github.com/${REPO}/releases/tag/v${release.version}`;
  for (const a of document.querySelectorAll("a[data-asset]")) {
    const size = release.sizes[a.dataset.asset], out = a.parentElement.querySelector(".size");
    if (size) out.textContent = formatSize(size);
    else {
      // this release has no such file: no dead link
      a.removeAttribute("href");
      a.classList.add("disabled");
      out.textContent = "not in this version";
    }
  }
  if (!choice) el("get-meta").textContent = `Version ${release.version} for Windows, macOS and Linux`;
  else {
    const size = choice.asset && release.sizes[choice.asset];
    showDownload(choice.asset && !size ? { ...choice, asset: null } : choice, release.version, size && formatSize(size));
  }
}

async function main() {
  const os = detectOs();
  let choice = null;
  if (os) {
    markOs(os);
    choice = DOWNLOADS[os === "macos" ? await detectMacChip() : os];
    const written = choice.asset && document.querySelector(`a[data-asset="${choice.asset}"]`).parentElement.querySelector(".size").textContent;
    showDownload(choice, el("version").textContent, written);
  }
  try {
    render(await fetchLatest(), choice);
  } catch {
    // rate-limited or offline: the links still point at the latest release
  }
}

// Demos: play while in view, steps follow the recording and jump to their part when clicked.
const icon = (d) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;
const still = matchMedia("(prefers-reduced-motion: reduce)");
for (const demo of document.querySelectorAll(".demo")) {
  const video = demo.querySelector("video"), screen = demo.querySelector(".screen");
  const steps = [...demo.querySelectorAll(".steps li")].map((li) => ({ at: +li.dataset.t, btn: li.firstElementChild }));
  let wants = !still.matches, seen = false;
  const tools = document.createElement("div");
  tools.className = "tools";
  const play = document.createElement("button"), big = document.createElement("button");
  play.type = big.type = "button"; big.innerHTML = icon("M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5"); big.title = "Enlarge";
  tools.append(play); if (screen.requestFullscreen || video.webkitEnterFullscreen) tools.append(big);
  demo.querySelector("figcaption").append(tools);
  const name = demo.dataset.name;
  big.setAttribute("aria-label", `Enlarge the ${name}`);
  const label = () => { const word = video.paused ? "Play" : "Pause"; play.innerHTML = icon(video.paused ? "M7 4.5v15l12-7.5z" : "M8.5 5v14M15.5 5v14"); play.title = word; play.setAttribute("aria-label", `${word} the ${name}`); };
  const sync = () => { if (wants && seen) video.play().catch(label); else video.pause(); };
  play.onclick = () => { wants = video.paused; seen = true; sync(); };
  big.onclick = () => { if (video.requestFullscreen) video.requestFullscreen().catch(() => {}); else video.webkitEnterFullscreen(); };
  video.onplay = video.onpause = label;
  const draw = () => {
    const t = video.currentTime, end = video.duration || Infinity;
    steps.forEach((s, i) => {
      const to = steps[i + 1] ? steps[i + 1].at : end, on = t >= s.at && t < to;
      s.btn.style.setProperty("--p", t >= to ? 1 : on && end < Infinity ? (t - s.at) / (to - s.at) : 0);
      if (on) s.btn.setAttribute("aria-current", "step"); else s.btn.removeAttribute("aria-current");
    });
  };
  let frame = 0;
  const tick = () => { cancelAnimationFrame(frame); draw(); if (!video.paused) frame = requestAnimationFrame(tick); };
  video.addEventListener("playing", tick); video.addEventListener("seeked", draw);
  steps.forEach((s) => { s.btn.onclick = () => {
    const go = () => { video.currentTime = s.at + 0.02; wants = true; seen = true; sync(); };
    if (video.readyState) go(); else { video.addEventListener("loadedmetadata", go, { once: true }); video.preload = "auto"; video.load(); }
  }; });
  new IntersectionObserver(([e]) => { if (document.fullscreenElement) return; seen = e.intersectionRatio >= 0.25; sync(); }, { threshold: [0, 0.25] }).observe(screen);
  label(); draw();
}

main();
