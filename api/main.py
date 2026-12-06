import ipaddress
import os
import socket
from urllib.parse import urlparse

import httpx
from bs4 import BeautifulSoup
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, HttpUrl

app = FastAPI(title="Clearview approved-site viewer")

# Set ALLOWED_HOSTS in your backend environment, comma-separated.
# Example: ALLOWED_HOSTS=example.com,docs.python.org
ALLOWED_HOSTS = {
    host.strip().lower()
    for host in os.getenv("ALLOWED_HOSTS", "example.com,docs.python.org").split(",")
    if host.strip()
}

# Set FRONTEND_ORIGIN to your deployed Netlify URL, e.g. https://your-site.netlify.app
FRONTEND_ORIGIN = os.getenv("FRONTEND_ORIGIN", "http://localhost:8888")

app.add_middleware(
    CORSMiddleware,
    allow_origins=[FRONTEND_ORIGIN],
    allow_credentials=False,
    allow_methods=["POST", "GET"],
    allow_headers=["Content-Type"],
)

class ViewRequest(BaseModel):
    url: HttpUrl

def validate_public_host(host: str) -> None:
    if not host or host.lower() not in ALLOWED_HOSTS:
        raise HTTPException(status_code=403, detail="That domain is not on the administrator-approved list.")

    try:
        addresses = socket.getaddrinfo(host, None)
    except socket.gaierror:
        raise HTTPException(status_code=400, detail="The domain could not be resolved.")

    for item in addresses:
        ip = ipaddress.ip_address(item[4][0])
        if not ip.is_global:
            raise HTTPException(status_code=403, detail="Private and local network addresses are blocked.")

@app.get("/")
def health():
    return {"status": "ok", "service": "Clearview approved-site viewer"}

@app.post("/view")
async def view_page(payload: ViewRequest):
    url = str(payload.url)
    parsed = urlparse(url)

    if parsed.scheme != "https":
        raise HTTPException(status_code=400, detail="Only HTTPS addresses are accepted.")
    if parsed.username or parsed.password:
        raise HTTPException(status_code=400, detail="URLs containing login credentials are not accepted.")

    host = (parsed.hostname or "").lower()
    validate_public_host(host)

    try:
        async with httpx.AsyncClient(
            timeout=10.0,
            follow_redirects=False,
            headers={"User-Agent": "ClearviewApprovedViewer/1.0"}
        ) as client:
            response = await client.get(url)
    except httpx.TimeoutException:
        raise HTTPException(status_code=504, detail="The website took too long to respond.")
    except httpx.RequestError:
        raise HTTPException(status_code=502, detail="The website could not be reached.")

    # Redirects are not followed, preventing redirects to unapproved destinations.
    if response.status_code in (301, 302, 303, 307, 308):
        raise HTTPException(status_code=400, detail="This page redirects. Open the destination directly if it is approved.")
    if response.status_code >= 400:
        raise HTTPException(status_code=502, detail=f"The website returned status {response.status_code}.")
    content_type = response.headers.get("content-type", "")
    if "text/html" not in content_type and "text/plain" not in content_type:
        raise HTTPException(status_code=415, detail="Only HTML and plain-text pages can be previewed.")

    raw = response.text[:1_000_000]
    soup = BeautifulSoup(raw, "html.parser") if "html" in content_type else None
    if soup:
        for tag in soup(["script", "style", "noscript", "svg"]):
            tag.decompose()
        title = soup.title.get_text(" ", strip=True) if soup.title else host
        text = soup.get_text(" ", strip=True)
    else:
        title, text = host, raw

    return {"url": url, "title": title[:200], "text": text[:20000]}
