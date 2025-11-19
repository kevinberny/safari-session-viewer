# Extension Icons

This directory should contain icon files in PNG format at various sizes.

## Required Icon Sizes

- `icon-16.png` - 16x16 pixels
- `icon-32.png` - 32x32 pixels
- `icon-48.png` - 48x48 pixels
- `icon-128.png` - 128x128 pixels

## Generating Icons from SVG

You can use the provided `icon.svg` file in the parent directory to generate these icons.

### Using ImageMagick (if installed)

```bash
# Convert SVG to PNG at different sizes
convert -background none ../icon.svg -resize 16x16 icon-16.png
convert -background none ../icon.svg -resize 32x32 icon-32.png
convert -background none ../icon.svg -resize 48x48 icon-48.png
convert -background none ../icon.svg -resize 128x128 icon-128.png
```

### Using RSVG (if installed)

```bash
rsvg-convert -w 16 -h 16 ../icon.svg > icon-16.png
rsvg-convert -w 32 -h 32 ../icon.svg > icon-32.png
rsvg-convert -w 48 -h 48 ../icon.svg > icon-48.png
rsvg-convert -w 128 -h 128 ../icon.svg > icon-128.png
```

### Using Online Tools

1. Open `../icon.svg` in a browser
2. Take screenshots at different zoom levels
3. Resize to the required dimensions using any image editor
4. Save as PNG files with the names listed above

### Using macOS Preview

1. Open `../icon.svg` in Preview
2. File > Export
3. Change format to PNG
4. Adjust resolution as needed
5. Save with appropriate filename

## Custom Icons

Feel free to replace the default SVG with your own design. The icon should be:
- Simple and recognizable at small sizes
- Representative of the session/window viewing functionality
- Visually distinct from other Safari extensions
