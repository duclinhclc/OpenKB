# @openkb/ui

Web UI for OpenKB - Built with Astro + Preact

## Features

- 🎨 Clean, minimal design with light theme
- 🔍 Client-side full-text search using Fuse.js
- 📱 Responsive layout (sidebar + main content)
- ⚡ Static site generation (SSG) with client-side data fetching
- 🧩 Smart section rendering based on content type
- 📝 Timeline view for recent changes
- 🏗️ Modular component architecture

## Tech Stack

- **Astro** - Static site generator with islands architecture
- **Preact** - Lightweight React alternative for interactive components
- **Fuse.js** - Client-side fuzzy search
- **CSS Custom Properties** - Theming and styling

## Development

```bash
# Install dependencies
pnpm install

# Start dev server on port 4100
pnpm dev

# Build for production
pnpm build

# Preview production build
pnpm preview
```

## Project Structure

```
src/
├── components/          # Astro and Preact components
│   ├── header.astro    # Top navigation bar
│   ├── footer.astro    # Footer with version info
│   ├── kb-tree-nav.astro  # Sidebar navigation
│   ├── search-widget.tsx  # Preact search component
│   └── section-renderer.astro  # Section content renderer
├── layouts/
│   └── base-layout.astro  # Main HTML layout
├── lib/
│   ├── api-client.ts   # API fetch utilities
│   ├── format-helpers.ts  # Date/time formatting
│   └── section-content-renderer.ts  # Section rendering logic
├── pages/
│   ├── index.astro     # Home page with KB overview
│   ├── changes.astro   # Timeline of recent changes
│   ├── sources.astro   # Data sources information
│   └── sections/
│       ├── index.astro        # All sections list
│       └── [section].astro    # Dynamic section detail page
├── styles/
│   └── global.css      # Global styles and CSS variables
└── public/
    └── favicon.svg     # Site favicon
```

## Pages

### Home Page (`/`)
- KB overview with metadata
- Section cards grid
- Recent changes (last 5)

### All Sections (`/sections`)
- Card grid of all KB sections
- Preview text and last updated date

### Section Detail (`/sections/:section`)
- Smart rendering based on section type:
  - `company_overview` → Key-value pairs
  - `products`/`projects` → Card grid with status badges
  - `technology` → Architecture + tech stack tags
  - `operations` → Ordered lists for SOPs
  - `sales_marketing` → Key-value pairs
  - `decisions` → Table with date/decision/owner
  - `ai_notes` → Formatted text block

### Changes Timeline (`/changes`)
- Grouped by date
- Type badges (create/update/delete)
- Relative timestamps

### Sources (`/sources`)
- API information and status
- Supported formats
- Ingestion methods

## API Integration

The UI expects the API server to be running on `http://localhost:4101` by default.

Set `PUBLIC_API_URL` environment variable to override:

```bash
PUBLIC_API_URL=https://api.example.com pnpm dev
```

### API Endpoints Used

- `GET /kb/:org` - Full KB data
- `GET /kb/:org/sections/:section` - Single section
- `GET /changes?kb_id=:id&limit=:n` - Changes feed
- `GET /health` - API health check

## Search Feature

The search widget (`SearchWidget.tsx`):
1. Loads full KB on mount
2. Builds Fuse.js search index
3. Debounces search input (300ms)
4. Shows top 8 results with snippets
5. Dismisses on click outside

## Styling

CSS custom properties in `global.css`:
- Color scheme: Blue primary (#2563eb) with grays
- Spacing scale: xs/sm/md/lg/xl
- Border radius: sm/md/lg
- Responsive breakpoint: 768px

## Build Output

Static HTML files with hydrated Preact islands:
- Total bundle size: ~24KB (gzipped)
- 12 pages generated
- Client-side routing via standard links

## Environment Variables

- `PUBLIC_API_URL` - API base URL (default: `http://localhost:4101`)

## Code Quality

- All code files under 200 lines
- Kebab-case file naming
- TypeScript for type safety
- ESM module format
- Minimal dependencies
