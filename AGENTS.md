## Cursor Cloud specific instructions

This is a static family memories website (GitHub Pages) with no build step, no package manager, and no server-side dependencies.

### Serving locally

```
python3 -m http.server 8080
```

Then open `http://localhost:8080/` in a browser.

### Key files

- `index.html` — Main HTML structure with Tailwind config and all modals
- `styles.css` — Custom CSS beyond Tailwind utilities
- `app.js` — All application logic (localStorage CRUD, rendering, modals, form handlers)

### Important notes

- Tailwind CSS is loaded at runtime from `cdn.tailwindcss.com` — internet access is required for styles to render.
- All user data (memories, timeline events, family members) is stored in the browser's `localStorage`. There is no backend.
- Photo uploads are converted to data URLs and stored in `localStorage`. Large photos may hit storage limits.
- Sample/seed data is auto-populated on first visit when `localStorage` is empty.

### Testing

There are no automated tests, linters, or build commands. Verify changes by opening the site in a browser after starting the local server. Key flows to test: adding memories, adding timeline events, adding family members, filtering memories by category, viewing memory details, and deleting items.
