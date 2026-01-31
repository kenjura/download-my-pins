# Download My Pins - Monorepo TODO

## Overview
A monorepo containing:
1. **Chrome Extension** - Bulk download high-resolution images from Pinterest boards and personal Pins pages
2. **Rust Image Processor** - CLI tool that uses vision LLMs (via Ollama) to intelligently rename downloaded images based on their content

---

## Phase 0: Monorepo Setup ✅ COMPLETE

### 0.1 Repository Structure ✅
- [x] Set up monorepo folder structure:
  ```
  /
    .env.example           # Ollama endpoint, model config
    .gitignore
    package.json           # Root scripts (pnpm workspaces)
    pnpm-workspace.yaml
    README.md
    /packages
      /extension           # Chrome Extension (TypeScript)
      /image-processor     # Rust CLI for AI renaming
  ```
- [x] Configure pnpm workspaces in `pnpm-workspace.yaml`
- [x] Create root `package.json` with workspace scripts:
  - [x] `pnpm build:extension` - Build Chrome extension
  - [x] `pnpm dev:extension` - Dev mode with hot reload
  - [x] `pnpm build:processor` - Build Rust CLI (cargo build --release)
  - [x] `pnpm process:images` - Run image processor
- [x] Create `.env.example` with:
  - [x] `OLLAMA_HOST` (default: http://localhost:11434)
  - [x] `OLLAMA_MODEL` (default: llava)
  - [x] `IMAGE_INPUT_DIR`
  - [x] `IMAGE_OUTPUT_DIR`

### 0.2 Shared Configuration ✅
- [x] Create root `.gitignore` (node_modules, target, dist, .env)
- [x] Set up root-level documentation
- [x] CI/CD moved to dedicated Phase 14

### 0.3 Node/Rust Environment ✅
- [x] Choose a node version (Node 22 LTS) and create `.nvmrc`
- [x] Create `rust-toolchain.toml` for stable Rust

---

## Phase 1: Chrome Extension - Project Setup ✅ COMPLETE

### 1.1 Extension Scaffolding ✅
- [x] Create `manifest.json` (Manifest V3)
  - [x] Define permissions: `activeTab`, `storage`, `downloads`, `scripting`
  - [x] Set host permissions for `*.pinterest.com` and `*.pinimg.com`
  - [x] Configure service worker (background script)
  - [x] Define content script injection rules
- [x] Create extension icon set (16x16, 32x32, 48x48, 128x128) - placeholder red icons
- [x] Set up extension folder structure:
  ```
  /packages/extension
    manifest.json
    package.json
    tsconfig.json
    vite.config.ts
    /public/assets   - Extension icons
    /scripts         - Build helper scripts
    /src
      /background    - Service worker
      /content       - Content scripts (injected into Pinterest)
      /popup         - Extension popup UI
      /lib           - Shared utilities (messages, pinterest URL parsing)
  ```

### 1.2 Extension Development Environment ✅
- [x] Initialize `packages/extension/package.json` with all scripts
- [x] Set up TypeScript configuration with path aliases
- [x] Configure Vite with CRXJS plugin for extension bundling
- [x] Add ESLint + Prettier for code quality
- [x] Create `.gitignore` for node_modules, dist, etc.

---

## Phase 2: Chrome Extension - Pinterest Page Detection & Analysis ✅ COMPLETE

### 2.1 Page Type Detection ✅
- [x] Detect when user is on a Pinterest board page (`/pin/`, `/board/`, `/<username>/`)
- [x] Detect personal Pins page vs. public boards
- [x] Detect saved pins sections
- [x] Handle different Pinterest URL patterns:
  - [x] `pinterest.com/<username>/`
  - [x] `pinterest.com/<username>/<board-name>/`
  - [x] `pinterest.com/<username>/pins/`
  - [x] `pinterest.com/<username>/_saved/`

### 2.2 Pinterest DOM Analysis ✅
- [x] Identify pin container elements in the DOM (comprehensive PIN_SELECTORS)
- [x] Map Pinterest's React/dynamic rendering structure (analyzeDOMStructure())
- [x] Identify image elements and their data attributes (extractAllPins())
- [x] Document Pinterest's image URL patterns for different resolutions (IMAGE_RESOLUTIONS)
- [x] Implement MutationObserver for infinite scroll pin detection (observePinAdditions())

**Implementation Notes:**
- Created `/packages/extension/src/lib/dom-analysis.ts` with comprehensive DOM utilities
- PIN_SELECTORS cover grid containers, pin links, images, video markers
- IMAGE_RESOLUTIONS: 236x (low), 474x (medium), 736x (high), originals (max)
- extractAllPins() returns PinData with pinId, URLs (thumbnail, highRes), altText, video detection
- observePinAdditions() uses MutationObserver to track dynamically loaded pins
- Updated content script to use new DOM analysis for SCAN_PINS message handling

---

## Phase 3: Chrome Extension - Image URL Extraction & Resolution Handling

### 3.1 High-Resolution Image URL Extraction
- [ ] Parse Pinterest's image URL structure:
  - [ ] Identify resolution indicators in URLs (e.g., `/236x/`, `/474x/`, `/736x/`, `/originals/`)
  - [ ] Create URL transformer to convert preview URLs to highest resolution
- [ ] Handle different image CDN patterns Pinterest uses
- [ ] Extract image metadata (original filename, dimensions if available)
- [ ] Handle video pins (extract thumbnail or skip)

### 3.2 Image Validation
- [ ] Verify high-res URL exists before adding to download queue
- [ ] Fallback to next-best resolution if original unavailable
- [ ] Detect and skip duplicate images
- [ ] Filter out UI elements, avatars, and non-pin images

---

## Phase 4: Chrome Extension - Infinite Scroll & Pagination Handling

### 4.1 Scroll Automation
- [ ] Implement intelligent auto-scroll mechanism
- [ ] Detect when new content loads (MutationObserver)
- [ ] Track scroll position and content boundaries
- [ ] Detect end-of-content indicators
- [ ] Handle scroll throttling to mimic human behavior

### 4.2 Pin Collection During Scroll
- [ ] Maintain Set of discovered pin URLs (deduplicated)
- [ ] Incrementally collect pins as they appear
- [ ] Show real-time count of discovered pins
- [ ] Allow user to stop collection early
- [ ] Handle page refresh/navigation gracefully

### 4.3 Pinterest API Interception (Alternative Approach)
- [ ] Intercept Pinterest's internal API calls for pin data
- [ ] Parse JSON responses for pin metadata
- [ ] Extract high-res URLs directly from API responses
- [ ] Handle pagination tokens/cursors from API

---

## Phase 5: Chrome Extension - Download Queue & Throttling System

### 5.1 Download Queue Manager
- [ ] Create queue data structure for pending downloads
- [ ] Implement priority ordering (FIFO or user-defined)
- [ ] Track download states: pending, downloading, completed, failed
- [ ] Support pause/resume functionality
- [ ] Persist queue state to `chrome.storage.local`

### 5.2 Intelligent Throttling
- [ ] Implement configurable concurrent download limit (default: 2-3)
- [ ] Add delay between downloads (configurable, default: 500-1000ms)
- [ ] Implement exponential backoff on rate limit (429) responses
- [ ] Detect bandwidth saturation and auto-adjust
- [ ] Add jitter to delays to appear more human-like

### 5.3 Rate Limit Handling
- [ ] Detect Pinterest rate limiting (HTTP 429, blocked responses)
- [ ] Implement automatic pause on rate limit detection
- [ ] Show user notification with cooldown timer
- [ ] Resume automatically after cooldown period
- [ ] Track rate limit patterns to optimize throttling

---

## Phase 6: Chrome Extension - Download Execution

### 6.1 Chrome Downloads API Integration
- [ ] Use `chrome.downloads.download()` for file saving
- [ ] Generate intermediate filenames: `{board-slug}_{pin-id}_{index}.{ext}`
  - [ ] These will be renamed by the Rust processor later
- [ ] Handle filename conflicts (append number)
- [ ] Allow user to choose download folder
- [ ] Support subfolder organization by board
- [ ] Generate `manifest.json` sidecar file with metadata:
  - [ ] Pin ID, board name, original URL, download timestamp
  - [ ] This helps the Rust processor with context

### 6.2 Download Progress Tracking
- [ ] Track individual file download progress
- [ ] Calculate overall batch progress
- [ ] Handle download failures with retry logic
- [ ] Log failed downloads for user review
- [ ] Generate completion report

---

## Phase 7: Chrome Extension - User Interface

### 7.1 Extension Popup
- [ ] Create popup UI with:
  - [ ] "Scan Board" button (starts pin collection)
  - [ ] Pin count display (discovered/selected)
  - [ ] "Download All" button
  - [ ] Progress bar during download
  - [ ] Pause/Resume/Cancel controls
  - [ ] Status messages area
- [ ] Show current page detection status
- [ ] Disable controls when not on Pinterest

### 7.2 In-Page UI Overlay (Optional Enhancement)
- [ ] Inject floating control panel on Pinterest pages
- [ ] Show scan progress in-page
- [ ] Allow pin selection/deselection
- [ ] Visual feedback during scroll automation

### 7.3 Settings Page
- [ ] Concurrent download limit slider (1-5)
- [ ] Delay between downloads (ms)
- [ ] Default download folder path
- [ ] Filename template customization
- [ ] Auto-scroll speed setting
- [ ] Enable/disable notifications

---

## Phase 8: Chrome Extension - Error Handling & Edge Cases

### 8.1 Network Error Handling
- [ ] Handle connection timeouts
- [ ] Retry failed downloads (configurable attempts)
- [ ] Handle partial downloads
- [ ] Graceful degradation on persistent failures

### 8.2 Pinterest-Specific Edge Cases
- [ ] Handle private boards (show appropriate message)
- [ ] Handle boards with 0 pins
- [ ] Handle extremely large boards (1000+ pins)
- [ ] Handle Pinterest layout changes
- [ ] Handle logged-out state

### 8.3 User Experience
- [ ] Show clear error messages
- [ ] Provide troubleshooting suggestions
- [ ] Allow export of failed URLs for manual download
- [ ] Confirmation dialogs for large downloads

---

## Phase 9: Rust Image Processor - Core Implementation

### 9.1 Project Setup
- [ ] Initialize Rust project in `packages/image-processor`:
  ```
  /packages/image-processor
    Cargo.toml
    /src
      main.rs           - CLI entry point
      config.rs         - Configuration loading
      ollama.rs         - Ollama API client
      processor.rs      - Image processing logic
      naming.rs         - Filename generation
    /tests
  ```
- [ ] Add dependencies to `Cargo.toml`:
  - [ ] `clap` - CLI argument parsing
  - [ ] `tokio` - Async runtime
  - [ ] `reqwest` - HTTP client for Ollama API
  - [ ] `serde` / `serde_json` - JSON parsing
  - [ ] `image` - Image loading/validation
  - [ ] `base64` - Image encoding for API
  - [ ] `dotenvy` - Environment variable loading
  - [ ] `indicatif` - Progress bars
  - [ ] `anyhow` / `thiserror` - Error handling

### 9.2 Ollama Vision API Integration
- [ ] Implement Ollama API client:
  - [ ] POST to `/api/generate` with image data
  - [ ] Support configurable model (llava, llava:13b, bakllava, etc.)
  - [ ] Handle streaming responses
- [ ] Create image description prompt:
  - [ ] "Describe this image in 5-10 words suitable for a filename. Focus on the main subject, style, and notable features. Use lowercase words separated by hyphens."
- [ ] Parse LLM response into clean filename
- [ ] Handle API errors and timeouts gracefully

### 9.3 Image Processing Pipeline
- [ ] Scan input directory for images (jpg, png, webp, gif)
- [ ] Load and validate images
- [ ] Read companion `manifest.json` if present for additional context
- [ ] Batch process with configurable concurrency
- [ ] Implement throttling to avoid overwhelming Ollama

### 9.4 Intelligent Filename Generation
- [ ] Sanitize LLM output for filesystem:
  - [ ] Remove special characters
  - [ ] Convert spaces to hyphens
  - [ ] Lowercase everything
  - [ ] Truncate to reasonable length (50 chars max)
- [ ] Handle filename collisions (append -1, -2, etc.)
- [ ] Preserve original extension
- [ ] Option to prepend index for ordering
- [ ] Option to include board name prefix

### 9.5 CLI Interface
- [ ] Implement CLI commands:
  ```
  pin-processor process <input-dir> [output-dir]
    --model <model>        # Ollama model (default: llava)
    --concurrency <n>      # Parallel requests (default: 2)
    --dry-run              # Preview renames without executing
    --prefix <string>      # Prefix for all filenames
    --keep-original        # Copy instead of move
    --ollama-host <url>    # Ollama API endpoint
  ```
- [ ] Add `--help` with examples
- [ ] Support reading config from `.env` file
- [ ] Progress bar showing processing status

### 9.6 Output & Reporting
- [ ] Display real-time progress (X/Y images processed)
- [ ] Show before/after filenames
- [ ] Generate rename log (JSON or CSV)
- [ ] Summary statistics at completion
- [ ] List any failures with reasons

---

## Phase 10: Rust Image Processor - Advanced Features

### 10.1 Smart Caching
- [ ] Cache LLM responses by image hash
- [ ] Skip already-processed images
- [ ] Store cache in SQLite or JSON file

### 10.2 Fallback Strategies
- [ ] If Ollama unavailable, fall back to original filename
- [ ] If LLM returns unusable response, use generic name + index
- [ ] Retry logic for transient failures

### 10.3 Alternative LLM Backends (Optional)
- [ ] Support OpenAI Vision API as alternative
- [ ] Support local llama.cpp with vision models
- [ ] Abstract LLM interface for easy backend switching

---

## Phase 11: Chrome Extension - Testing & QA

### 11.1 Unit Tests
- [ ] Test URL transformation logic
- [ ] Test throttling calculations
- [ ] Test queue management
- [ ] Test filename generation

### 11.2 Integration Tests
- [ ] Test on various Pinterest board types
- [ ] Test on boards with different sizes
- [ ] Test rate limit recovery
- [ ] Test download completion scenarios

### 11.3 Manual Testing Checklist
- [ ] Test on Chrome stable
- [ ] Test extension install/uninstall
- [ ] Test with slow network
- [ ] Test with large boards (500+ pins)
- [ ] Test pause/resume during download

---

## Phase 12: Rust Image Processor - Testing & QA

### 12.1 Unit Tests
- [ ] Test filename sanitization
- [ ] Test collision handling
- [ ] Test config parsing
- [ ] Test API response parsing

### 12.2 Integration Tests
- [ ] Test with real Ollama instance
- [ ] Test with various image types
- [ ] Test large batch processing
- [ ] Test error recovery

### 12.3 Manual Testing
- [ ] Test with different Ollama models
- [ ] Test dry-run mode
- [ ] Test on different image types (photos, art, screenshots)

---

## Phase 13: Documentation & Release

### 13.1 Root Documentation
- [ ] Write comprehensive root README:
  - [ ] Project overview and architecture
  - [ ] Quick start guide
  - [ ] Prerequisites (Node.js, Rust, Ollama)
  - [ ] Installation steps for both components
  - [ ] Workflow: Download → Process → Enjoy
- [ ] Create `.env.example` with all options documented
- [ ] Add LICENSE file

### 13.2 Extension Documentation
- [ ] Extension-specific README in `/packages/extension`
- [ ] Screenshots/GIFs of extension in action
- [ ] Troubleshooting guide

### 13.3 Image Processor Documentation
- [ ] Processor-specific README in `/packages/image-processor`
- [ ] CLI usage examples
- [ ] Ollama setup guide
- [ ] Supported models comparison

### 13.4 Release Preparation
- [ ] Create production build scripts
- [ ] Generate extension package (.zip)
- [ ] Build Rust binary for multiple platforms (optional)
- [ ] Prepare Chrome Web Store listing assets
- [ ] Write store description and privacy policy
- [ ] Create GitHub releases

---

## Architecture Decisions

### Monorepo Strategy
- **Package Manager**: pnpm with workspaces
- **Why Monorepo**: Shared documentation, unified versioning, single repo to clone
- **Why Separate Packages**: Different runtimes (browser vs native), independent release cycles

### Chrome Extension Technology Choices
- **Manifest Version**: V3 (required for new extensions)
- **Language**: TypeScript for type safety
- **Build Tool**: Vite with CRXJS plugin for hot reload during development
- **State Management**: Simple pub/sub pattern for UI updates
- **Storage**: `chrome.storage.local` for persistence

### Rust Image Processor Technology Choices
- **Language**: Rust for performance and reliability
- **Async Runtime**: Tokio for concurrent API requests
- **LLM Backend**: Ollama (local, free, supports LLaVA)
- **Why Rust over Python**: Faster startup, single binary distribution, better error handling

### Key Design Patterns
1. **Content Script ↔ Service Worker Communication**: Message passing for coordination
2. **Observer Pattern**: MutationObserver for DOM changes, download progress events
3. **Queue Pattern**: Managed download queue with throttling
4. **Strategy Pattern**: Different extraction strategies for different page types
5. **Pipeline Pattern**: Image processor stages (load → describe → rename → save)

### Rate Limiting Strategy (Extension)
- Start conservative: 2 concurrent downloads, 1s delay
- Monitor for 429 responses
- Exponential backoff: 2s → 4s → 8s → 16s on rate limits
- User-adjustable within safe limits

### Rate Limiting Strategy (Processor)
- Default 2 concurrent Ollama requests
- Configurable delay between requests
- Respect Ollama's processing capacity

### Image Resolution Strategy
Priority order for URL patterns:
1. `/originals/` - Original upload (highest quality)
2. `/736x/` - Large resolution
3. `/474x/` - Medium resolution
4. Fallback to whatever is in the DOM

### Image Naming Workflow
1. Extension downloads with temporary name: `{board}_{pin-id}_{index}.jpg`
2. Extension generates `manifest.json` with metadata
3. User runs Rust processor on download folder
4. Processor sends each image to Ollama LLaVA
5. LLM describes image in filename-friendly format
6. Processor renames: `female-elf-with-blue-hair-and-sword.jpg`

---

## Phase 14: CI/CD Pipeline

### 14.1 GitHub Actions - Extension
- [ ] Create `.github/workflows/extension.yml`
- [ ] Trigger on push/PR to `main` and `packages/extension/**`
- [ ] Setup Node.js with version from `.nvmrc`
- [ ] Install pnpm dependencies
- [ ] Run linting (`pnpm lint:extension`)
- [ ] Run unit tests (`pnpm test:extension`)
- [ ] Build extension (`pnpm build:extension`)
- [ ] Upload build artifact (extension.zip)

### 14.2 GitHub Actions - Image Processor
- [ ] Create `.github/workflows/processor.yml`
- [ ] Trigger on push/PR to `main` and `packages/image-processor/**`
- [ ] Setup Rust toolchain from `rust-toolchain.toml`
- [ ] Cache cargo dependencies
- [ ] Run `cargo fmt --check`
- [ ] Run `cargo clippy`
- [ ] Run `cargo test`
- [ ] Build release binary (`cargo build --release`)
- [ ] Upload binary artifact

### 14.3 Combined CI Workflow
- [ ] Create `.github/workflows/ci.yml` for full repo checks
- [ ] Run on all PRs to `main`
- [ ] Matrix build for processor (linux, macos, windows)
- [ ] Create GitHub Release on version tags
- [ ] Attach extension.zip and processor binaries to release

### 14.4 Quality Gates
- [ ] Require CI pass before merge
- [ ] Add status badges to README
- [ ] Configure branch protection rules

---

## Future Enhancements (Out of Scope for V1)
- [ ] Support for other Pinterest regions (pinterest.co.uk, etc.)
- [ ] Batch download multiple boards
- [ ] Download pin descriptions as metadata
- [ ] Firefox extension port
- [ ] ZIP archive option for downloads
- [ ] Cloud storage integration (Google Drive, Dropbox)
- [ ] In-browser LLM option using Transformers.js + BLIP (lighter but lower quality)
- [ ] GUI for image processor (Tauri or web-based)
- [ ] Automatic processing after download completes (extension triggers processor)
- [ ] Support for other vision models (GPT-4V, Claude Vision via API)
- [ ] Custom prompt templates for specialized naming (e.g., "focus on character race and class")
