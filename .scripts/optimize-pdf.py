# /// script
# requires-python = ">=3.12,<3.13"
# dependencies = ["pikepdf==10.6.0", "pillow==12.2.0"]
# ///
"""Optimize image streams without rebuilding PDF pages, fonts, or links."""

import hashlib
import io
import json
import sys

import pikepdf
from PIL import Image


source, destination = sys.argv[1:]
with pikepdf.open(source) as document:
    masks = {
        obj.SMask.objgen
        for obj in document.objects
        if isinstance(obj, pikepdf.Stream) and obj.get("/SMask") is not None
    }
    images = [
        obj for obj in document.objects
        if isinstance(obj, pikepdf.Stream)
        and obj.get("/Subtype") == pikepdf.Name.Image
        and obj.objgen not in masks
        and not obj.get("/ImageMask", False)
        and obj.get("/TalksImageOptimizationVersion") != 1
    ]
    for obj in images:
        try:
            image = pikepdf.PdfImage(obj).as_pil_image()
            if image.mode not in ("RGB", "L"):
                continue
            original_size = image.size
            image.thumbnail((2000, 2000), Image.Resampling.LANCZOS)
            resized = image.size != original_size
            # Leave CMYK, indexed colors, unusual decode arrays, and color-key masks alone.
            if obj.get("/Decode") is not None or obj.get("/Mask") is not None:
                continue
            if obj.get("/SMask") is not None and not resized:
                continue
            encoded = io.BytesIO()
            image.save(encoded, format="JPEG", quality=85, optimize=True)
            data = encoded.getvalue()
            if len(data) >= len(obj.read_raw_bytes()):
                continue
            mask = obj.get("/SMask") if resized else None
            alpha_data = None
            if mask is not None:
                alpha = pikepdf.PdfImage(mask).as_pil_image().convert("L")
                alpha_data = alpha.resize(image.size, Image.Resampling.LANCZOS).tobytes()
        except (pikepdf.PdfError, pikepdf.UnsupportedImageTypeError, ValueError, OSError):
            # Unsupported encodings are skipped before modifying any PDF objects.
            continue

        # Mutation errors must fail the operation, never save a partially changed image.
        if mask is not None:
            mask.write(alpha_data)
            mask.Width, mask.Height = image.size
            mask.ColorSpace = pikepdf.Name.DeviceGray
            mask.BitsPerComponent = 8
            if "/DecodeParms" in mask:
                del mask.DecodeParms
        obj.write(data, filter=pikepdf.Name.DCTDecode)
        obj.Width, obj.Height = image.size
        obj.ColorSpace = pikepdf.Name.DeviceRGB if image.mode == "RGB" else pikepdf.Name.DeviceGray
        obj.BitsPerComponent = 8
        if "/DecodeParms" in obj:
            del obj.DecodeParms
        obj.TalksImageOptimizationVersion = 1

    # Per-slide Chromium exports often embed the same large image many times.
    # Share identical image XObjects without touching their placement or page content.
    shared = {}
    replacements = {}
    for obj in document.objects:
        if isinstance(obj, pikepdf.Stream) and obj.get("/Subtype") == pikepdf.Name.Image:
            signature = (
                hashlib.sha256(obj.read_raw_bytes()).digest(),
                tuple(sorted((str(k), str(v)) for k, v in obj.stream_dict.items())),
            )
            if signature in shared:
                replacements[obj.objgen] = shared[signature]
            else:
                shared[signature] = obj

    def replace_images(container):
        if isinstance(container, (pikepdf.Dictionary, pikepdf.Stream)):
            entries = list(container.items())
        elif isinstance(container, pikepdf.Array):
            entries = list(enumerate(container))
        else:
            return
        for key, value in entries:
            if not isinstance(value, pikepdf.Object):
                continue
            if value.is_indirect:
                if value.objgen in replacements:
                    container[key] = replacements[value.objgen]
            else:
                replace_images(value)

    for obj in document.objects:
        replace_images(obj)

    document.save(destination, compress_streams=True, object_stream_mode=pikepdf.ObjectStreamMode.generate)
    print(json.dumps({"pages": len(document.pages)}))
