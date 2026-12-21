#!/usr/bin/env python3
"""Resize and compress your portrait so the page loads fast.

Usage:
    pip install pillow
    python3 scripts/optimize_photo.py photo.jpg

Crops to the 4:5 shape the layout uses (keeping the top of the frame so faces
stay in view), resizes to 840x1050, strips metadata such as GPS location, and
overwrites the file as a progressive JPEG.
"""
import sys

from PIL import Image, ImageOps

TARGET = (840, 1050)  # 4:5, sharp enough for 2x displays at the 420px layout width


def main() -> int:
    if len(sys.argv) != 2:
        print(__doc__)
        return 1

    path = sys.argv[1]
    image = ImageOps.exif_transpose(Image.open(path)).convert("RGB")
    before = image.size
    image = ImageOps.fit(image, TARGET, Image.LANCZOS, centering=(0.5, 0.2))
    image.save(path, "JPEG", quality=82, optimize=True, progressive=True)
    print(f"{path}: {before[0]}x{before[1]} -> {TARGET[0]}x{TARGET[1]}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
