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

## Prerequisites

- [Node.js](https://nodejs.org/) 18+
- [pnpm](https://pnpm.io/) 8+
- [Rust](https://rustup.rs/) 1.70+ (for image processor)
- [Ollama](https://ollama.ai/) with a vision model (for image processor)

## Quick Start

### 1. Clone and Install

```bash
git clone https://github.com/yourusername/download-my-pins.git
cd download-my-pins
pnpm install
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
├── .gitignore
├── package.json              # Root scripts (pnpm workspaces)
├── pnpm-workspace.yaml
├── README.md
├── TODO.md                   # Development roadmap
├── docs/                     # Additional documentation
└── packages/
    ├── extension/            # Chrome Extension (TypeScript)
    │   ├── package.json
    │   ├── README.md
    │   └── src/
    └── image-processor/      # Rust CLI for AI renaming
        ├── Cargo.toml
        ├── README.md
        └── src/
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

## License

MIT