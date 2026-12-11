# VivuViet — Frontend

**[VivuViet](https://vivuviet.info.vn)** is a travel platform for exploring Vietnam's 34 provinces: their destinations, festivals and local services. It connects travelers with local tourism partners (hotels, homestays, tours, restaurants, transport), and gives partners and admins their own dashboards.

> A solo project. I designed the UI/UX in Figma, then built the frontend, the backend and the deployment myself.

| | |
|---|---|
| **Live site** | [vivuviet.info.vn](https://vivuviet.info.vn) |
| **Design** | [Figma](https://www.figma.com/design/ZNUj0E5Tvmf10UzOO5gxLX/VivuViet) |
| **Backend repo** | [VinHa28/vivuviet-backend](https://github.com/VinHa28/vivuviet-backend) |

## Tech stack

- **Framework:** Next.js 16 (App Router) and React 19
- **UI:** Tailwind CSS v4, Ant Design 6 (dashboards), Lucide and React Icons
- **Data:** Axios for client requests, `fetch` with Next.js caching in Server Components
- **Rich text:** a shared article editor for partners and admins
- **Deployment:** Docker (standalone Next.js output)

## Features

**For travelers**
- An interactive map of Vietnam on the home page to explore provinces
- A page for each province with its destinations, articles and recommended services
- A page for each destination with a gallery, related articles and services
- An offers page that filters services by province and type
- Upcoming and ongoing festivals and events

**For partners** (`/dashboard`)
- Partner registration, followed by admin approval
- Create and edit services. Province and destination are chosen from linked dropdowns.
- Premium partners can write articles with the rich-text editor.
- Notifications about moderation results

**For admins** (`/admin`)
- Review partners, services and articles, with a reason when rejecting
- Manage provinces (show or hide, banner) and destinations (draft or published, banner, gallery)
- Manage events
- Dashboard and statistics

## SEO and performance

- **Server-rendered pages with cached data.** Province, destination and listing pages render on the server and fetch with `next: { revalidate }` (ISR), so the HTML is ready for crawlers and the API is not called on every request.
- **Metadata on every public page:** titles, descriptions, Open Graph and canonical URLs. `htmlLimitedBots` makes Next.js put metadata in `<head>` for every client, including crawlers that do not run JavaScript.
- **Structured data:** JSON-LD on the home, province and destination pages.
- **Sitemap and robots:** `app/sitemap.js` builds the sitemap from the API, so new provinces and destinations are added automatically. `app/robots.js` keeps `/admin` and `/dashboard` out of search results.
- **Stable URLs.** Province pages stayed at `/destinations/<province-code>` when destinations were split out to `/diem-den/<slug>`, so indexed URLs did not break.
- **Images:** `next/image` serving images from Cloudinary.

## Routes

| Path | Page | Rendering |
|---|---|---|
| `/` | Home: map, featured services, events | Server + client |
| `/destinations` | All provinces | ISR |
| `/destinations/[code]` | Province page, e.g. `/destinations/quang-ninh` | ISR |
| `/diem-den/[slug]` | Destination page (published destinations only) | ISR |
| `/offers` | Search and filter services | Client |
| `/about` | About | Static |
| `/dashboard` | Partner dashboard | Client, authenticated |
| `/admin/login` | Admin login | Client |
| `/admin/*` | Admin panel: partners, services, articles, provinces, destinations, events, stats | Client, admin only |

The admin panel started as a separate Vite app and was later merged into this codebase, so one deployment now serves the whole product. The backend checks admin rights on every `/api/admin/*` endpoint; the client-side check only handles redirects.

## Project structure

```
app/
├── (site)/                 # Public layout (header and footer)
│   ├── page.jsx            # Home
│   ├── (public)/           # destinations, diem-den, offers, about
│   └── (partner)/          # partner dashboard
├── admin/
│   ├── login/
│   └── (panel)/            # admin pages sharing the AdminShell layout
├── sitemap.js
└── robots.js
components/
├── admin/                  # AdminShell, status tags, reject-reason modal…
├── partner-dashboard/      # service and article management
├── destination/ pages/     # province and destination page sections
├── home/ maps/ offers/     # home sections, Vietnam map, offers grid
├── seo/                    # JSON-LD
└── ui/                     # shared UI: buttons, modals, LocationFields, editor
services/                   # one API client module per backend area
lib/                        # axios instance, SEO helpers, auth guard
contexts/ hooks/            # auth context, data hooks
```

## Getting started

**Requirement:** Node.js 20 or later. The backend should be running; see [vivuviet-backend](https://github.com/VinHa28/vivuviet-backend).

```bash
git clone https://github.com/VinHa28/vivuviet-frontend.git
cd vivuviet-frontend
npm install
cp .env.example .env.local     # NEXT_PUBLIC_API_URL points to the backend
npm run dev                    # http://localhost:3000
```

| Variable | Description |
|---|---|
| `NEXT_PUBLIC_API_URL` | Backend base URL including `/api`, e.g. `http://localhost:5000/api` |

### Scripts

| Command | Description |
|---|---|
| `npm run dev` | Development server |
| `npm run build` | Production build |
| `npm start` | Serve the production build |
| `npm run lint` | ESLint |

### Docker

The Dockerfile is a multi-stage build that runs Next.js standalone output as a non-root user. `NEXT_PUBLIC_API_URL` is passed in at build time because Next.js inlines it into the client bundle.

```bash
# .env must contain NEXT_PUBLIC_API_URL
docker compose up -d --build   # http://localhost:3000
```

## Implementation notes

- **`lib/axios.js`** returns the response body (`{ success, message, data }`) and rejects with `{ message }`. Sending `FormData` requires `multipartConfig`, because the default header is JSON.
- **`components/ui/LocationFields.jsx`** shares the linked province and destination dropdowns between partner and admin forms. Changing the province clears the selected destination.
- **`components/ui/TextEditorModal.jsx`** is the article editor used by both partners and admins. Each page passes its own `onSubmit`.

## Author

**VinhHV**: UI/UX design, frontend, backend and deployment.
GitHub: [@VinHa28](https://github.com/VinHa28)
