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

// Build each citation from the same author list and venue displayed on the page.
function bibtex(article) {
  const { venue, pages, volume, number, doi, arxiv, acceptedAt } = article.dataset;
  const authors = article.querySelector(".authors").textContent.split(" (")[0].replaceAll("*", "").split(", ");
  const title = article.querySelector("h3").textContent;
  const year = article.closest("section").id.replace("year-", "");
  const key = authors[0].split(" ").at(-1).toLowerCase() + year + article.id.replaceAll("-", "");
  const fields = { title: "{" + title + "}", author: authors.join(" and "), year };
  let type = "inproceedings";
  if (venue === "arXiv") {
    type = "misc";
    fields.eprint = arxiv;
    fields.archivePrefix = "arXiv";
    if (acceptedAt) fields.note = "Accepted at the " + acceptedAt;
  } else if (volume) {
    type = "article";
    fields.journal = venue;
    fields.volume = volume;
    if (number) fields.number = number;
  } else {
    fields.booktitle = venue;
  }
  if (pages) fields.pages = pages;
  if (doi) fields.doi = doi;
  fields.url = article.querySelector("h3 a").href;
  const lines = Object.entries(fields).map(([field, value]) => "  " + field + " = {" + value + "}");
  return "@" + type + "{" + key + ",\n" + lines.join(",\n") + "\n}";
}

const citation = document.querySelector("#citation");
const citationText = citation.querySelector("pre");
const copy = document.querySelector("#copy");
const figure = document.querySelector("#figure");
for (const paper of papers) {
  const cite = paper.querySelector(".cite");
  cite.hidden = false;
  cite.addEventListener("click", () => {
    citationText.textContent = bibtex(paper);
    copy.textContent = "Copy BibTeX";
    citation.showModal();
  });
  paper.querySelector(".preview").addEventListener("click", event => {
    event.preventDefault();
    const image = figure.querySelector("img");
    image.alt = paper.querySelector("img").alt;
    image.src = event.currentTarget.href;
    figure.showModal();
  });
}

copy.addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText(citationText.textContent);
    copy.textContent = "Copied";
  } catch {
    window.getSelection().selectAllChildren(citationText);
    copy.textContent = "Selected for manual copying";
  }
});

for (const dialog of [figure, citation]) {
  dialog.addEventListener("click", event => {
    if (event.target === dialog) dialog.close();
  });
}
