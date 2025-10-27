// public/app.js
// Client-side logic to fetch data from the Free Dictionary API
// and render it into the page.

const form = document.getElementById("lookup-form");
const input = document.getElementById("word-input");
const statusBox = document.getElementById("status");
const resultsBox = document.getElementById("results");

form.addEventListener("submit", async (evt) => {
  evt.preventDefault();

  const rawWord = input.value.trim();
  if (!rawWord) {
    showError("Please enter a word.");
    return;
  }

  // Show loading state
  statusBox.textContent = `Looking up "${rawWord}"...`;
  statusBox.classList.remove("error");
  resultsBox.innerHTML = "";

  try {
    const url = `https://api.dictionaryapi.dev/api/v2/entries/en/${encodeURIComponent(
      rawWord.toLowerCase()
    )}`;

    const response = await fetch(url);

    // Dictionary API returns 404 if it can't find a word
    if (!response.ok) {
      throw new Error("Word not found");
    }

    const data = await response.json();

    // The API returns an array. We'll just use the first entry.
    const entry = data[0];
    renderEntry(entry);

    // clear status if successful
    statusBox.textContent = "";
  } catch (err) {
    console.error(err);
    showError(
      `Sorry, I couldn't find a definition for "${rawWord}". Try another word.`
    );
  }
});

function showError(msg) {
  statusBox.textContent = msg;
  statusBox.classList.add("error");
  resultsBox.innerHTML = "";
}

function renderEntry(entry) {
  // entry.word, entry.phonetics[], entry.meanings[]
  const { word, phonetics = [], meanings = [] } = entry;

  // Try to grab the first available phonetic text
  let phoneticText = "";
  for (const p of phonetics) {
    if (p.text) {
      phoneticText = p.text;
      break;
    }
  }

  const headHTML = `
    <div class="word-head">
      <div class="word-title">${escapeHTML(word)}</div>
      ${
        phoneticText
          ? `<div class="word-phonetic">${escapeHTML(phoneticText)}</div>`
          : ""
      }
    </div>
  `;

  let meaningsHTML = "";
  meanings.forEach((meaning) => {
    const part = meaning.partOfSpeech || "";
    const defs = meaning.definitions || [];

    let defsListHTML = "<ol class='definition-list'>";
    defs.forEach((d) => {
      const defText = d.definition ? escapeHTML(d.definition) : "";
      const exText = d.example
        ? `<br><em>Example:</em> ${escapeHTML(d.example)}`
        : "";
      defsListHTML += `<li>${defText}${exText}</li>`;
    });
    defsListHTML += "</ol>";

    meaningsHTML += `
      <section class="meaning-block">
        <div class="part-of-speech">${escapeHTML(part)}</div>
        ${defsListHTML}
      </section>
    `;
  });

  resultsBox.innerHTML = headHTML + meaningsHTML;
}

// Basic XSS guard
function escapeHTML(str) {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}
