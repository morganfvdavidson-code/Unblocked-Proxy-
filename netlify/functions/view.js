// Optional Netlify Function example is intentionally not wired to the Python API.
// Set VITE/API_BASE_URL in app.js if you later put the Python API on another host.
exports.handler = async () => ({
  statusCode: 501,
  headers: { "content-type": "application/json" },
  body: JSON.stringify({ detail: "Configure the Python API URL in app.js to use the viewer." })
});
