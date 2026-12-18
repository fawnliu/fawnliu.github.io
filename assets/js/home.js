const sections = [...nav.querySelectorAll('a[href^="#"], a[data-section]')].map(link => ({
  link,
  target: document.querySelector(link.dataset.section || link.hash)
}));

function updateNavigation() {
  // The last two sections can share a row or reach the page bottom before the header.
  const atBottom = window.scrollY > 0 &&
    window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2;
  let current = sections[0];
  for (const section of sections) {
    const top = section.target.getBoundingClientRect().top;
    if (top > 100 && !atBottom) continue;
    current = section;
    if (top >= 0 && section.target.matches(":target")) break;
  }

  if (current.link.hasAttribute("aria-current")) return;
  for (const { link } of sections) {
    if (link === current.link) link.setAttribute("aria-current", "location");
    else link.removeAttribute("aria-current");
  }
}

window.addEventListener("scroll", updateNavigation, { passive: true });
window.addEventListener("resize", updateNavigation);
window.addEventListener("hashchange", updateNavigation);
updateNavigation();

// Keep the existing counter on the public site. Local previews must not record hits.
if (location.hostname === "fawnliu.github.io") {
  const map = document.getElementById("visitor-map");
  // The widget inserts its container before the separate count request completes.
  const observer = new MutationObserver(() => {
    const counter = map.querySelector(".mapmyvisitors-visitors");
    if (counter && /\d/.test(counter.textContent)) {
      map.classList.add("ready");
      observer.disconnect();
    }
  });
  observer.observe(map, { childList: true, subtree: true, characterData: true });
  const tracker = document.createElement("script");
  tracker.id = "mapmyvisitors";
  tracker.src = "https://mapmyvisitors.com/map.js?cl=ffffff&w=a&t=tt&d=lWcaaN2W18tnPGJKJtzN2DVZQXVt15bcWtd-PUy49fU";
  tracker.onerror = () => observer.disconnect();
  map.append(tracker);
}
