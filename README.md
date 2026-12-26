# My Website

Public portfolio site. Next.js (App Router), React, Tailwind CSS and Framer Motion.

## Run it

```bash
npm install
npm run dev     # http://localhost:3000
npm run lint
npm run build
```

## Structure

| Path | What lives there |
| --- | --- |
| `app/` | Routes, metadata, `robots` and `sitemap` |
| `features/<section>/` | One folder per section: `components`, `services` (data), `schemas` (validation), `types` |
| `components/` | UI shared between sections |
| `data/` | Content, as JSON |
| `lib/`, `providers/` | Helpers and app-wide providers |

`app/page.tsx` is a server component. It gets each section's data from that
feature's service and passes it down as props, so components never import data
themselves. To change where content comes from, change the service.
