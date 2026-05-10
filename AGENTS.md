## Cursor Cloud specific instructions

This is a static single-page site (GitHub Pages) with no build step, no package manager, and no dependencies to install.

### Serving locally

```
python3 -m http.server 8080
```

Tailwind CSS is loaded at runtime from `cdn.tailwindcss.com`, so internet access is required for styles to render.

### Testing

There are no automated tests, linters, or build commands. Verify changes by opening `http://localhost:8080/` in a browser after starting the local server.
