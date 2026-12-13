"use strict";

const sourceUrl = "https://raw.githubusercontent.com/trimstray/the-book-of-secret-knowledge/master/README.md";
const bookUrl = "https://github.com/trimstray/the-book-of-secret-knowledge";
const search = document.querySelector("#search");
const status = document.querySelector("#status");
const chapters = document.querySelector("#chapters");
const retry = document.querySelector("#retry");
let entries = [];

function render() {
  const query = search.value.trim().toLowerCase();
  const matches = entries.filter((entry) => entry.title.toLowerCase().includes(query));
  chapters.replaceChildren();

  for (const entry of matches) {
    const link = document.createElement("a");
    link.className = "chapter";
    link.href = `${bookUrl}${entry.anchor}`;
    link.textContent = entry.title;
    chapters.append(link);
  }

  status.textContent = matches.length
    ? `${matches.length} ${matches.length === 1 ? "chapter" : "chapters"} found.`
    : "No chapters match your search.";
}

async function loadChapters() {
  search.disabled = true;
  retry.hidden = true;
  status.textContent = "Loading chapters from GitHub…";
  try {
    const response = await fetch(sourceUrl);
    if (!response.ok) throw new Error("Unable to load the index");
    const markdown = await response.text();
    const contents = markdown.match(/^## .*Table of Contents[^\n]*\n([\s\S]*?)(?=^## )/m);
    if (!contents) throw new Error("Index not found");
    entries = Array.from(
      contents[1].matchAll(/^\s*- \*\*\[([^\]]+)\]\((#[a-z0-9-]+)\)\*\*/gm),
      (match) => ({ title: match[1], anchor: match[2] })
    );
    if (!entries.length) throw new Error("Index is empty");
    search.disabled = false;
    render();
  } catch {
    chapters.replaceChildren();
    status.textContent = "Could not load the chapter index. Please try again or visit the source on GitHub.";
    retry.hidden = false;
  }
}

search.addEventListener("input", render);
retry.addEventListener("click", loadChapters);
loadChapters();
