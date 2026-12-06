
const API_URL = "https://clearview-backend-1lsb.onrender.com/view";

const form = document.querySelector("#viewer-form");
const urlInput = document.querySelector("#url");
const message = document.querySelector("#message");
const preview = document.querySelector("#preview");
const currentUrl = document.querySelector("#current-url");
const openTab = document.querySelector("#open-tab");
const goButton = document.querySelector("#go-button");

let loadedUrl = "";

form.addEventListener("submit", async (event) => {
  event.preventDefault();

  const url = urlInput.value.trim();

  message.textContent = "Loading...";
  preview.textContent = "Please wait...";
  goButton.disabled = true;

  try {
    const response = await fetch(API_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ url })
    });

    const raw = await response.text();

    let data;
    try {
      data = JSON.parse(raw);
    } catch {
      throw new Error(
        "Server returned HTML instead of JSON. HTTP " +
        response.status + ". Check the Render service."
      );
    }

    if (!response.ok) {
      throw new Error(data.detail || "Request failed.");
    }

    loadedUrl = url;
    currentUrl.textContent = url;
    message.textContent = "Website loaded!";
    openTab.disabled = false;

    const heading = document.createElement("h2");
    heading.textContent = data.title || "Website";

    const paragraph = document.createElement("p");
    paragraph.textContent = data.text || "No text found.";

    preview.replaceChildren(heading, paragraph);

  } catch (error) {
    message.textContent = error.message;
    preview.textContent = "Unable to load the preview.";
    openTab.disabled = true;
  } finally {
    goButton.disabled = false;
  }
});

openTab.addEventListener("click", () => {
  if (loadedUrl) {
    window.open(loadedUrl, "_blank", "noopener,noreferrer");
  }
});
