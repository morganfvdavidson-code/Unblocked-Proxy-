const form = document.querySelector("#viewer-form");
const input = document.querySelector("#url");
const button = document.querySelector("#go-button");
const message = document.querySelector("#message");
const preview = document.querySelector("#preview");
const currentUrl = document.querySelector("#current-url");
const openTab = document.querySelector("#open-tab");

let lastAllowedUrl = "";

function showMessage(text, isError = false) {
  message.textContent = text;
  message.classList.toggle("error", isError);
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  const url = input.value.trim();
  if (!url) return;

  button.disabled = true;
  button.textContent = "Loading…";
  showMessage("Checking the approved-site list…");
  preview.replaceChildren();

  try {
    const response = await fetch("/api/view", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ url })
    });
    const data = await response.json();

    if (!response.ok) throw new Error(data.detail || "Unable to load this address.");

    const title = document.createElement("h2");
    title.className = "result-title";
    title.textContent = data.title || "Website text preview";

    const meta = document.createElement("div");
    meta.className = "result-meta";
    meta.textContent = data.url;

    const content = document.createElement("div");
    content.className = "result-content";
    content.textContent = data.text || "No readable text was found on this page.";

    preview.append(title, meta, content);
    currentUrl.textContent = data.url;
    lastAllowedUrl = data.url;
    openTab.disabled = false;
    showMessage("Loaded successfully. This is a safe text-only preview.");
  } catch (error) {
    const empty = document.createElement("div");
    empty.className = "empty-state";
    const heading = document.createElement("h2");
    heading.textContent = "Couldn't load that page";
    const detail = document.createElement("p");
    detail.textContent = error.message;
    empty.append(heading, detail);
    preview.append(empty);
    currentUrl.textContent = "No page loaded";
    lastAllowedUrl = "";
    openTab.disabled = true;
    showMessage(error.message, true);
  } finally {
    button.disabled = false;
    button.innerHTML = 'Open <span aria-hidden="true">→</span>';
  }
});

openTab.addEventListener("click", () => {
  if (lastAllowedUrl) window.open(lastAllowedUrl, "_blank", "noopener,noreferrer");
});
