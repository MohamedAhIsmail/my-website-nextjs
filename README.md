# My Website

Public portfolio site. Next.js (App Router), React, Tailwind CSS and Framer Motion.

## Run it

```bash
npm install
npm run dev     # http://localhost:3000, needs the backend running on port 5000
npm run lint
npm run build
```

## Content

Everything on the page comes from the backend's `GET /api/public` and is edited
in the dashboard. A refresh shows a change at once in development, and within
about a minute in production. A section with no records is left out.

| Variable  | Use                                                                                                                |
| --------- | ------------------------------------------------------------------------------------------------------------------ |
| `API_URL` | The backend's address. Defaults to `http://localhost:5000` in development; required to build or run in production. |

`npm run build` reads the content too, so the backend has to be reachable, with
its profile filled in. To fill an empty database with the starting content, run
`npm run import:content` in the backend.

## Structure

| Path                  | What lives there                                                                                 |
| --------------------- | ------------------------------------------------------------------------------------------------ |
| `app/`                | Routes, metadata, `robots` and `sitemap`                                                         |
| `lib/api/`            | The one request for the site's content, and its types                                            |
| `features/<section>/` | One folder per section: `components`, `services` (API record to what the section shows), `types` |
| `components/`         | UI shared between sections                                                                       |
| `lib/`, `providers/`  | Helpers and app-wide providers                                                                   |

`app/page.tsx` is a server component. It fetches the content once, runs each
part through that feature's service and passes the result down as props, so
components never deal with the API.
