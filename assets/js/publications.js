const papers = [...document.querySelectorAll(".publication")];
const years = [...document.querySelectorAll(".years a")].map(link => ({
  link,
  section: document.querySelector(link.hash)
}));

function selectYear() {
  const atBottom = window.scrollY > 0 && window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2;
  let current = years[0];
  for (const year of years) {
    if (atBottom || year.section.getBoundingClientRect().top <= 100) current = year;
  }
  if (current.link.hasAttribute("aria-current")) return;
  for (const { link } of years) {
    if (link === current.link) link.setAttribute("aria-current", "location");
    else link.removeAttribute("aria-current");
  }
}

window.addEventListener("scroll", selectYear, { passive: true });
window.addEventListener("resize", selectYear);
window.addEventListener("pageshow", selectYear);
selectYear();

const figure = document.querySelector("#figure");
const image = figure.querySelector("img");
for (const paper of papers) {
  paper.querySelector(".preview").addEventListener("click", event => {
    event.preventDefault();
    image.alt = paper.querySelector("img").alt;
    image.src = event.currentTarget.href;
    figure.showModal();
  });
}

figure.addEventListener("click", event => {
  if (event.target === figure) figure.close();
});
