# @download-my-pins/extension

Chrome extension to bulk download high-resolution images from Pinterest boards.

## Setup

1. Install dependencies from the monorepo root:
   ```bash
   pnpm install
   ```

2. Build the extension:
   ```bash
   pnpm build:extension
   ```

3. Load the extension in Chrome:
   - Go to `chrome://extensions/`
   - Enable "Developer mode" (top right)
   - Click "Load unpacked"
   - Select `packages/extension/dist`

## Development

```bash
# From the root directory
pnpm dev:extension
```

This starts Vite in dev mode with hot reload for the extension.

## Scripts

| Script | Description |
|--------|-------------|
| `pnpm dev` | Start dev server with hot reload |
| `pnpm build` | Build for production |
| `pnpm typecheck` | Run TypeScript type checking |
| `pnpm lint` | Run ESLint |
| `pnpm lint:fix` | Fix ESLint issues |
| `pnpm format` | Format code with Prettier |

## Project Structure

```
packages/extension/
├── manifest.json        # Chrome extension manifest (Manifest V3)
├── package.json
├── tsconfig.json
├── vite.config.ts
├── public/
│   └── assets/          # Extension icons
├── scripts/
│   └── create-icons.cjs # Script to generate placeholder icons
└── src/
    ├── background/      # Service worker (handles downloads, messages)
    │   └── index.ts
    ├── content/         # Content script (injected into Pinterest)
    │   └── index.ts
    ├── popup/           # Extension popup UI
    │   ├── index.html
    │   ├── index.ts
    │   └── styles.css
    └── lib/             # Shared utilities
        ├── index.ts
        ├── messages.ts  # Message passing types and functions
        └── pinterest.ts # Pinterest URL parsing utilities
```

## Features Status

- [x] Manifest V3 configuration
- [x] Service worker setup
- [x] Content script injection
- [x] Popup UI skeleton
- [x] Message passing infrastructure
- [x] Pinterest page type detection
- [ ] Pin scanning (Phase 2-4)
- [ ] Image URL extraction (Phase 3)
- [ ] Infinite scroll handling (Phase 4)
- [ ] Download queue & throttling (Phase 5)
- [ ] Download execution (Phase 6)
