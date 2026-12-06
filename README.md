# Clearview Web Viewer

A minimal Netlify frontend plus a Python FastAPI backend. This is an **administrator-approved website text viewer**, not an open proxy and not a tool for bypassing school, workplace, or network restrictions.

## Project layout

- `index.html`, `styles.css`, `app.js` — frontend
- `netlify.toml` — Netlify configuration
- `api/main.py` — Python API
- `api/requirements.txt` — Python dependencies
- `api/Procfile` — command for hosts that support Procfile deployments

## 1. Deploy the Python API

Deploy the `api` folder to a Python host that supports FastAPI (for example, Render or Railway).

Use:
- Build/install command: `pip install -r requirements.txt`
- Start command: `uvicorn main:app --host 0.0.0.0 --port $PORT`

Set environment variables on the backend:
- `ALLOWED_HOSTS` — comma-separated exact hostnames you are authorized to make available, e.g. `example.com,docs.python.org`
- `FRONTEND_ORIGIN` — your Netlify site origin, e.g. `https://your-site.netlify.app`

The API deliberately accepts only HTTPS and exact allowlisted hostnames. It blocks private/local IP addresses, refuses redirects, and returns text only.

## 2. Connect the frontend to the API

Open `app.js`. Change the fetch URL from:

```js
fetch("/api/view", {
```

to:

```js
fetch("https://YOUR-PYTHON-API-HOST/view", {
```

Replace the example with your actual backend URL. Do not include a trailing slash before `/view`.

## 3. Deploy the frontend to Netlify

1. Create a GitHub repository and upload the frontend files (`index.html`, `styles.css`, `app.js`, `netlify.toml`, and the `netlify` folder).
2. In Netlify, choose **Add new site → Import an existing project**.
3. Select your repository.
4. Set the publish directory to `.`. No build command is needed.
5. Deploy the site.
6. Copy your Netlify URL into the backend's `FRONTEND_ORIGIN` environment variable, then redeploy/restart the API.

## 4. Local testing

In one terminal:

```bash
cd api
python -m venv .venv
# Windows:
.venv\\Scripts\\activate
# macOS/Linux:
source .venv/bin/activate
pip install -r requirements.txt
set ALLOWED_HOSTS=example.com,docs.python.org
set FRONTEND_ORIGIN=http://localhost:8888
uvicorn main:app --reload --port 8000
```

In another terminal, serve the frontend from the project root:

```bash
python -m http.server 8888
```

For local testing, update `app.js` to call `http://localhost:8000/view`.

## Important

- Add only domains you own or have explicit permission to make available.
- This is a text preview, not a full browser: interactive websites, logins, images, scripts, and many modern apps will not work.
- Do not put secrets in frontend code.
- A proxy does not override school or workplace network rules. Ask the network administrator for access to sites needed for class or approved activities.
