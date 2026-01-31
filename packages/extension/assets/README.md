# Extension Assets

This folder contains static assets for the Chrome extension.

## Icons

The extension uses placeholder icons. To generate proper PNG icons:

1. Create or obtain a 128x128 PNG icon
2. Use an image editor or online tool to generate:
   - `icon-16.png` (16x16)
   - `icon-32.png` (32x32)
   - `icon-48.png` (48x48)
   - `icon-128.png` (128x128)

Alternatively, you can use the `icon.svg` as a base and convert it using tools like:
- ImageMagick: `convert icon.svg -resize 128x128 icon-128.png`
- Online SVG to PNG converters

## Placeholder Icons

For development, the build process will work without icons, but Chrome will show a default puzzle piece icon.
