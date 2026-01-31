# Download My Pins

Bulk download high-resolution Pinterest images with AI-powered intelligent naming.

## Overview

This monorepo contains two tools that work together:

1. **Chrome Extension** (`packages/extension`) - Bulk download all high-resolution images from Pinterest boards and personal Pins pages
2. **Image Processor** (`packages/image-processor`) - Rust CLI that uses vision LLMs (Ollama/LLaVA) to intelligently rename your downloaded images based on their content

### Workflow

```
Pinterest Board → Chrome Extension → Downloaded Images → Image Processor → Intelligently Named Files
                  (bulk download)    (generic names)     (Ollama/LLaVA)   (descriptive names)
```

**Example:**
- Downloaded: `fantasy-board_pin-9184793843_001.jpg`
- After processing: `female-elf-with-blue-hair-and-sword.jpg`

## Features

### Chrome Extension
- **Page Detection**: Automatically detects Pinterest boards, user pins, saved pins, and search results
- **High-Resolution Extraction**: Converts thumbnail URLs to highest available resolution (originals > 736x > 474x > 236x)
- **Infinite Scroll Support**: Uses MutationObserver to track dynamically loaded pins
- **Smart Throttling**: Configurable delays and concurrent download limits to avoid rate limiting
- **Video Detection**: Identifies video pins and can skip or download thumbnails
- **Progress Tracking**: Real-time scan and download progress in the popup UI

### Image Processor (Rust CLI)
- **Vision LLM Integration**: Uses Ollama with LLaVA model to "see" images
- **Intelligent Naming**: Generates descriptive filenames based on image content
- **Batch Processing**: Process entire directories with configurable concurrency
- **Dry Run Mode**: Preview renames without making changes
- **Async Runtime**: Built on Tokio for efficient parallel processing

## Prerequisites

- **Node.js** 22 LTS (see `.nvmrc`)
- **pnpm** 8+ for workspace management
- **Rust** stable channel (see `rust-toolchain.toml`)
- **Ollama** with a vision model (llava, llava-llama3, bakllava, etc.)

## Quick Start

### 1. Clone and Install

```bash
git clone https://github.com/yourusername/download-my-pins.git
cd download-my-pins
nvm use              # Use correct Node version
pnpm install         # Install all dependencies
```

### 2. Set Up Environment

```bash
cp .env.example .env
# Edit .env with your preferences
```

### 3. Build the Chrome Extension

```bash
pnpm build:extension
```

Then load the extension in Chrome:
1. Go to `chrome://extensions/`
2. Enable "Developer mode"
3. Click "Load unpacked"
4. Select `packages/extension/dist`

### 4. Download Images from Pinterest

1. Navigate to a Pinterest board or your Pins page
2. Click the extension icon
3. Click "Scan Board" to discover all pins
4. Click "Download All" to save images

### 5. Process Images with AI (Optional)

First, ensure Ollama is running with a vision model:

```bash
ollama pull llava
ollama serve
```

Then process your downloaded images:

```bash
pnpm build:processor
pnpm process:images
```

Or run directly with options:

```bash
cd packages/image-processor
cargo run --release -- process ./downloads --dry-run  # Preview changes
cargo run --release -- process ./downloads ./output   # Process to output dir
```

## Project Structure

```
/
├── .env.example              # Environment configuration template
├── .gitignore                # Git ignore rules
├── .nvmrc                    # Node.js version (22)
├── rust-toolchain.toml       # Rust toolchain (stable)
├── package.json              # Root pnpm workspace scripts
├── pnpm-workspace.yaml       # Workspace configuration
├── README.md                 # This file
├── TODO.md                   # Development roadmap
├── docs/                     # Additional documentation
└── packages/
    ├── extension/            # Chrome Extension
    │   ├── package.json      # Extension dependencies
    │   ├── manifest.json     # Chrome extension manifest (V3)
    │   ├── vite.config.ts    # Vite + CRXJS bundler config
    │   ├── tsconfig.json     # TypeScript configuration
    │   └── src/
    │       ├── background/   # Service worker (downloads, messaging)
    │       ├── content/      # Content script (DOM analysis)
    │       ├── popup/        # Extension popup UI
    │       └── lib/          # Shared utilities
    │           ├── messages.ts     # Message types & helpers
    │           ├── pinterest.ts    # URL parsing, page detection
    │           └── dom-analysis.ts # Pin extraction, selectors
    └── image-processor/      # Rust CLI
        ├── Cargo.toml        # Rust dependencies
        └── src/
            └── main.rs       # CLI entry point
```

## Scripts

| Script | Description |
|--------|-------------|
| `pnpm build:extension` | Build Chrome extension for production |
| `pnpm dev:extension` | Run extension in development mode with hot reload |
| `pnpm build:processor` | Build Rust image processor |
| `pnpm process:images` | Run image processor on `$IMAGE_INPUT_DIR` |

## Configuration

Copy `.env.example` to `.env` and configure:

```bash
# Ollama Configuration
OLLAMA_HOST=http://localhost:11434
OLLAMA_MODEL=llava

# Image Processing Directories
IMAGE_INPUT_DIR=./downloads
IMAGE_OUTPUT_DIR=./output

# Processing Options
PROCESSOR_CONCURRENCY=2
PROCESSOR_DELAY_MS=500
```

## Documentation

- [Extension README](packages/extension/README.md) - Chrome extension details
- [Image Processor README](packages/image-processor/README.md) - CLI usage and options
- [TODO.md](TODO.md) - Development roadmap and architecture decisions

## How It Works

### Chrome Extension Architecture

The extension uses **Manifest V3** with the following components:

```
┌─────────────────────────────────────────────────────────────────────┐
│ Chrome Extension                                                     │
├─────────────────────────────────────────────────────────────────────┤
│                                                                      │
│  ┌──────────────┐    ┌───────────────┐    ┌──────────────────────┐  │
│  │   Popup UI   │◄──►│ Service Worker│◄──►│   Content Script     │  │
│  │  (React/TS)  │    │  (Background) │    │ (Injected into page) │  │
│  └──────────────┘    └───────────────┘    └──────────────────────┘  │
│        │                    │                       │               │
│        ▼                    ▼                       ▼               │
│  • Scan button       • Downloads API         • DOM analysis        │
│  • Progress bars     • Rate limiting         • Pin extraction      │
│  • Download button   • Message routing       • URL resolution      │
│                                              • MutationObserver    │
└─────────────────────────────────────────────────────────────────────┘
```

**Message Flow:**
1. User clicks "Scan Board" in popup
2. Popup sends `SCAN_PINS` message to content script
3. Content script analyzes DOM, extracts pin data
4. Content script returns array of `PinData` objects with high-res URLs
5. User clicks "Download All"
6. Background service worker uses `chrome.downloads` API
7. Downloads are throttled to avoid rate limiting

### Pinterest URL Resolution

Pinterest serves images at multiple resolutions. The extension automatically upgrades to the highest available:

| Resolution | URL Pattern | Size |
|------------|-------------|------|
| Thumbnail | `/236x/` | 236px wide |
| Medium | `/474x/` | 474px wide |
| Large | `/736x/` | 736px wide |
| **Original** | `/originals/` | Full resolution |

The extension attempts `originals` first, then falls back through the resolutions.

### Image Processor Pipeline

```
┌─────────────────┐     ┌─────────────────┐     ┌─────────────────┐
│  Input Image    │────►│   Ollama API    │────►│  Renamed File   │
│  (generic name) │     │   (LLaVA)       │     │  (descriptive)  │
└─────────────────┘     └─────────────────┘     └─────────────────┘
                              │
                              ▼
                        "Describe this
                         image in 3-5
                         words for a
                         filename"
```

The Rust CLI:
1. Reads images from input directory
2. Sends each to Ollama's vision API with a prompt
3. Receives description, sanitizes for filesystem
4. Renames/copies file with new descriptive name

## Development

### Extension Development

```bash
# Start dev server with hot reload
pnpm dev:extension

# In Chrome, load unpacked from packages/extension/dist
# Changes auto-reload (content scripts may need manual refresh)
```

### Image Processor Development

```bash
cd packages/image-processor

# Run in debug mode
cargo run -- process ./test-images --dry-run

# Build release binary
cargo build --release

# Run tests
cargo test
```

### Project Scripts

| Script | Description |
|--------|-------------|
| `pnpm build:extension` | Build Chrome extension for production |
| `pnpm dev:extension` | Run extension in dev mode with hot reload |
| `pnpm build:processor` | Build Rust image processor (release) |
| `pnpm process:images` | Run processor on `$IMAGE_INPUT_DIR` |

## Troubleshooting

### Extension Issues

**"Content script not ready"**
- Refresh the Pinterest page and try again
- The content script needs to inject before the extension can communicate

**No pins found**
- Make sure you're on a Pinterest board, pins page, or search results
- Pinterest may have changed their DOM structure (check console for errors)

**Rate limited**
- The extension will auto-pause and retry
- Increase delay in settings if this happens frequently

### Image Processor Issues

**"Cannot connect to Ollama"**
- Ensure Ollama is running: `ollama serve`
- Check `OLLAMA_HOST` in your `.env` file

**"Model not found"**
- Pull the vision model: `ollama pull llava`
- Or use a different model via `OLLAMA_MODEL`

## License

MIT