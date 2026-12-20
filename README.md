# Le Minh Nhut — Case File & Log

Personal site of Le Minh Nhut (zerod) — Information Security student at KMA, Blue Team / SOC / DFIR, CTF Team Lead of NovaRun.

Built with **Jekyll** and hosted on **GitHub Pages**. No JavaScript frameworks, no CSS frameworks.

## Structure

| Path | Purpose |
| --- | --- |
| `index.html` | Home page (hero, focus areas, skills, repositories, contact) |
| `log/index.html` | Case Log — lists every post from `_posts/`, filterable by tag |
| `project/index.html` | Projects — lists docs from the `_projects` collection |
| `exhibits.html` | Achievements & Honors — certificates rendered from `_data/exhibits.yml` |
| `_layouts/` | `default` (shell), `post` (log entries / projects), `page` (generic page) |
| `_includes/` | `nav.html`, `footer.html`, `award-card.html` |
| `_data/repos.yml` | Featured repositories on the home page |
| `_data/exhibits.yml` | Certificates, awards, pending items |
| `assets/css/style.css` | Design system (CSS custom properties, dark theme) |
| `assets/js/main.js` | Loader, mobile nav, typewriter, filters, lightbox, copy-code, scroll reveal |
| `admin/` | Sveltia CMS config (edit content from `/admin/`) |
| `cer/` | Certificate files (images / PDF) |

## Add a new log entry

Create `_posts/YYYY-MM-DD-slug.md`:

```yaml
---
layout: post
title: "Challenge name"
tags: [writeup, ctf]   # use "note" for study notes
category: Forensics
excerpt: "One-line summary shown in the Case Log."
---

Content...
```

- `tags` containing `writeup` → appears under **CTF Writeups** filter.
- `tags` containing `note` → appears under **Study Notes** filter.
- Every post appears under **All**. Tags on a post link to `/log/?tag=<tag>`.

## Add a new certificate / exhibit

1. Put the file in `cer/` (use lowercase, no spaces or parentheses in the filename).
2. Add an entry under `ctf:`, `ai:`, or `academic:` in `_data/exhibits.yml`:

```yaml
  - title: "Competition or Certificate Name"
    stamp: "CERTIFICATE"
    date: "2026"
    description: >
      Detailed description of the achievement...
    meta: "Domain: CTF"
    cer: "/cer/new_certificate.pdf"
```

Images are shown as thumbnails; PDFs open in an in-page viewer (no PDF loads until clicked).

## Local development

```bash
bundle install
bundle exec jekyll serve
# open http://localhost:4000
```

## Deploy

GitHub Pages builds automatically from the `main` branch. Push your changes and wait for the Actions run to finish.

```bash
git add .
git commit -m "feat: update site"
git push origin main
```
