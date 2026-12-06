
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

  if (!url) return;

  message.textContent = "Loading website...";
  goButton.disabled = true;
  preview.textContent = "Please wait...";

  try {
    const response = await fetch(API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ url })
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.detail || "Could not load this website.");
    }

    loadedUrl = url;
    currentUrl.textContent = url;
    message.textContent = "Website loaded successfully!";
    openTab.disabled = false;

    preview.replaceChildren();

    const heading = document.createElement("h2");
    heading.textContent = data.title || "Website";

    const content = document.createElement("p");
    content.textContent = data.text || "No text was found.";

    preview.append(heading, content);

  } catch (error) {
    message.textContent = "Error: " + error.message;
    preview.textContent = "The website could not be loaded.";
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
