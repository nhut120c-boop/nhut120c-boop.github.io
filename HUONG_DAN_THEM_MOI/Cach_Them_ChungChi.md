# GUIDE: ADDING A NEW CERTIFICATE / EXHIBIT

Everything on the `/exhibits/` page is generated from `_data/exhibits.yml` — you never edit HTML.
The page counts and sections update automatically.

### STEP 1 — Put the file in `cer/`

Copy the certificate image or PDF into `cer/`.

**Naming rule (important):** lowercase, no spaces, no brackets, no accents.
Spaces and `(1)` break URLs on GitHub Pages.

- ✅ `cer/google-ai-riser-2026.pdf`
- ✅ `cer/broncoctf-2026.jpg`
- ❌ `cer/Certificate (1).PDF`

### STEP 2 — Put a preview image in `cer/previews/`

Images (`.jpg` / `.png`) are used directly as the card thumbnail, so you can skip this step.

PDFs cannot be rendered as a thumbnail by the browser, so the card would only show a plain
"PDF" tile. Add a preview image so the real certificate is visible on the card:

```bash
# ImageMagick, first page of the PDF
convert -density 130 "cer/my-cert.pdf[0]" -background white -alpha remove \
        -resize '1400x1400>' -strip -quality 82 "cer/previews/my-cert.jpg"
```

### STEP 3 — Add the entry to `_data/exhibits.yml`

Paste under the right section: `ctf:`, `ai:` or `academic:`.

```yaml
  - title: "Competition or Certificate Name"
    stamp: "CERTIFICATE"        # short badge shown on the card
    date: "2026"
    description: >
      Detailed description of the achievement or award.
      Basic HTML is allowed (<strong>, <a href="...">, <br>).
    meta: "Domain: CTF"
    cer: "/cer/my-cert.pdf"                    # the real file (opens in lightbox / new tab)
    thumb: "/cer/previews/my-cert.jpg"         # optional, PDF only
```

Rules:

- `cer` accepts `.pdf`, `.jpg`, `.png`.
- `.jpg` / `.png` → thumbnail from the file itself, click to zoom.
- `.pdf` + `thumb` → real preview on the card, click opens the PDF in the lightbox.
- `.pdf` without `thumb` → "PDF" tile, still opens fine.
- No `cer` at all → card shows `NO ARTIFACT ATTACHED` (useful for e.g. team roles).

### STEP 4 — Push

```bash
git add .
git commit -m "feat: add certificate <name>"
git push origin main
```

GitHub Pages rebuilds in ~40s. After deploying, `Ctrl + F5` once to bypass the
10-minute browser cache on `style.css` / `main.js`.
