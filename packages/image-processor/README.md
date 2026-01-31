# @download-my-pins/image-processor

Rust CLI tool to intelligently rename Pinterest images using vision LLMs (Ollama/LLaVA).

## Prerequisites

- [Rust](https://rustup.rs/) (1.70+)
- [Ollama](https://ollama.ai/) running locally with a vision model

## Setup

1. Install Ollama and pull a vision model:
   ```bash
   ollama pull llava
   ```

2. Build the processor:
   ```bash
   # From the root directory
   pnpm build:processor
   ```

## Usage

```bash
# Basic usage
pin-processor process ./downloads

# With output directory
pin-processor process ./downloads ./renamed

# Dry run (preview changes)
pin-processor process ./downloads --dry-run

# Custom model
pin-processor process ./downloads --model llava:13b

# With prefix
pin-processor process ./downloads --prefix "fantasy-art"

# Full options
pin-processor process ./downloads ./output \
  --model llava \
  --concurrency 2 \
  --prefix "pinterest" \
  --keep-original \
  --ollama-host http://localhost:11434
```

## Options

| Option | Default | Description |
|--------|---------|-------------|
| `--model` | `llava` | Ollama vision model to use |
| `--concurrency` | `2` | Number of parallel requests |
| `--dry-run` | `false` | Preview renames without executing |
| `--prefix` | none | Prefix for all filenames |
| `--keep-original` | `false` | Copy instead of move |
| `--ollama-host` | `http://localhost:11434` | Ollama API endpoint |

## How It Works

1. Scans input directory for images (jpg, png, webp, gif)
2. Sends each image to Ollama with a prompt asking for a filename-friendly description
3. Sanitizes the LLM response into a valid filename
4. Renames/copies the file with the new descriptive name
