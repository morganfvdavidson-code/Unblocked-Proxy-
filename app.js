
const API_URL = "https://clearview-backend-1lsb.onrender.com/view";

const form = document.querySelector("#viewerForm");
const urlInput = document.querySelector("#urlInput");
const result = document.querySelector("#result");
const submitButton = document.querySelector("#submitButton");

if (form) {
  form.addEventListener("submit", async (event) => {
    event.preventDefault();

    const url = urlInput.value.trim();

    if (!url) {
      result.textContent = "Enter a website address first.";
      return;
    }

    result.textContent = "Loading website...";
    if (submitButton) submitButton.disabled = true;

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
        throw new Error(data.detail || "Unable to load this website.");
      }

      result.textContent =
        `${data.title || "Website"}\n\n${data.text || "No text was found."}`;

    } catch (error) {
      result.textContent = "Error: " + error.message;
    } finally {
      if (submitButton) submitButton.disabled = false;
    }
  });
}
