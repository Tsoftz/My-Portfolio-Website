# Anthony Chiaka — React portfolio

A complete React + Vite project with the full supplied portfolio collection, subtle repeatable scroll motion, and responsive microinteractions.

## Run locally

Use Node.js 22.12 or newer. From this folder:

```sh
npm ci
npm run dev
```

Open the local URL printed by Vite. Keep the terminal running while developing.

## Build and deploy

```sh
npm run build
npm run preview
```

The production site is generated in `dist/`. Upload the **contents of dist** to any static host. For Netlify or Vercel, use `npm run build` as the build command and `dist` as the output directory. Hash-based routes work without server rewrite rules, including individual design and document-page links.

The React project ZIP includes all editable sources and portfolio assets. The separate production ZIP contains the prebuilt website for immediate deployment. Serve through HTTP/HTTPS; opening the built index.html using file:// does not run an ES-module application reliably.

No environment variables, external image servers, API keys, databases, or paid animation packages are required. The source links, LinkedIn, Behance and email contact actions use external services. The image collection is bundled locally. The existing hosted Site remains owner-private; publishing this package to a public host is a separate audience decision.

## Included content

- 581 design entries, preserving the full current portfolio.
- 459 Drive campaign images, six original DTC beauty mockups, 15 documents with all 235 pages, 73 earlier portfolio boards, and 28 retained Figma designs.
- Category and subcategory filtering, search, 12-design pagination with numbered pages and Previous/Next controls, individual image views, document paging, source links, and shareable design URLs.
- Four project walkthroughs, responsive homepage, AI workflow section, résumé and contact links.
- Koonei experience dated **2024–2026**.

## Editing guide

| File | Purpose |
| --- | --- |
| `src/App.jsx` | React application, hash navigation, gallery state and notifications |
| `src/components/Sections.jsx` | Hero, featured work, About, contact and footer content |
| `src/components/Gallery.jsx` | Search, filters and reusable artwork cards |
| `src/components/DesignViewer.jsx` | Accessible native dialog, document pages and zoom |
| `src/components/ProjectDetail.jsx` | Case-study overview and keyboard-operable walkthrough |
| `src/components/CreativeLab.jsx` | AI workflow interaction |
| `src/components/Header.jsx` | Navigation, active section and Lagos clock |
| `src/hooks/useMotion.js` | Reversible scroll reveals, reduced-motion preference, progress and pointer tilt |
| `src/data/designs.json` | Artwork inventory and original source links |
| `src/data/projects.js` | Project walkthrough text and selected screen IDs |
| `src/data/categories.js` | Category names and Drive folder links |
| `src/styles.css` | Existing visual design and responsive layout |
| `src/motion.css` | Animation timing, easing and interaction states |
| `public/assets/` | Full-size artwork and optimized thumbnails |
| `public/Anthony-Chiaka-Resume.pdf` | Downloadable résumé supplied previously |

To replace a design, add its images under `public/assets/`, then update its inventory entry. Keep existing IDs to preserve shared design links. Website content is a snapshot; it does not synchronize automatically with Drive or Figma. The résumé PDF is preserved as supplied and is edited separately from the About section.

## Motion design

- Sections reset after leaving the viewport, replaying on both downward and upward scrolling.
- Small 18 px reveal movement with 520–620 ms easing and restrained stagger delays.
- Scroll-progress line, active navigation, and a compact floating navigation state.
- Gentle pointer-responsive gallery tilt, image lift, button press feedback, focus rings and hover treatments.
- Animated filter results, workbench captions, walkthrough screens, document imagery, dialog opening/closing and copy notifications.
- Reduced-motion preferences disable animation, transitions and smooth scrolling. Touch devices do not use pointer tilt.
- No scroll hijacking, continuous autoplay animation, cursor replacement or animation dependencies.

## Checks

```sh
npm test
npm run check:assets
npm run build
```

Tests cover collection coverage, category/search behavior, pagination boundaries, filter resets and viewer return state, empty folders, document bounds and deep links, scroll reveal replay, reduced motion, latest employment dates and keyboard walkthrough controls. The asset check verifies all 1,590 gallery image references.

Original artwork remains the designer’s work; client logos, product imagery and campaign claims are preserved as source designs. No new performance metrics have been added. Source inventory: `source-inventory.csv`.

Pagination replaces the grid on each page change and returns visitors to the collection controls. Search, discipline and subcollection changes reset to page 1; closing a design keeps the current collection page. All artwork and source links remain available.
