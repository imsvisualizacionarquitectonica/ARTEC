#!/usr/bin/env python3
"""Build a static Deep Zoom pyramid from the public, redacted SVG sheets.
Originals remain unmodified. Each file is rendered at 6144 px maximum side.
"""
from pathlib import Path
import math, json, shutil, subprocess, tempfile, xml.etree.ElementTree as ET
from PIL import Image

root = Path(__file__).resolve().parents[1]
src = root / "vivienda-vallines" / "planos-svg"
dst = root / "vallines-movil" / "planos-web"
dst.mkdir(parents=True, exist_ok=True)
files = sorted(src.glob("A_*.svg")) + sorted(src.glob("B_261216_vallines_PROPUESTA.p*.svg"))
assert len(files) == 29, f"Expected 29 sheets, got {len(files)}"
tile_size = 512
overlap = 1
manifest = {"version": 1, "max_side": 6144, "tile_size": tile_size, "plans": {}, "errors": []}
for path in files:
    name = path.stem
    descriptor = dst / f"{name}.dzi"
    pyramid = dst / f"{name}_files"
    try:
        # Rasterize from the already-redacted vectors, never the protected archives.
        with tempfile.TemporaryDirectory() as temp:
            rendered = Path(temp) / "sheet.png"
            with path.open("rb") as source_xml:
                _, xml_root = next(ET.iterparse(source_xml, events=("start",)))
                _, _, vw, vh = map(float, xml_root.attrib["viewBox"].replace(",", " ").split())
            dimension = "--width=6144" if vw >= vh else "--height=6144"
            subprocess.run(["rsvg-convert", dimension, "--keep-aspect-ratio", "--background-color=white", "--output", str(rendered), str(path)], check=True, timeout=160)
            with Image.open(rendered) as source:
                image = source.convert("RGB")
                width, height = image.size
                if min(width,height) < 1000 or max(width,height) > 6145 or abs(width/height-vw/vh)>0.01:
                    raise RuntimeError(f"Unexpected raster size {image.size}")
                maxlevel = math.ceil(math.log2(max(width,height)))
                stage = Path(temp) / "tiles"
                stage.mkdir()
                for level in range(maxlevel+1):
                    divisor = 2 ** (maxlevel-level)
                    w, h = math.ceil(width/divisor), math.ceil(height/divisor)
                    thumb = image if divisor==1 else image.resize((w,h), Image.Resampling.LANCZOS)
                    folder = stage / str(level)
                    folder.mkdir()
                    for row in range(math.ceil(h/tile_size)):
                        for col in range(math.ceil(w/tile_size)):
                            x0=max(0,col*tile_size-overlap); y0=max(0,row*tile_size-overlap)
                            x1=min(w,(col+1)*tile_size+overlap); y1=min(h,(row+1)*tile_size+overlap)
                            with thumb.crop((x0,y0,x1,y1)) as tile:
                                tile.save(folder / f"{col}_{row}.png", compress_level=6)
                    if thumb is not image: thumb.close()
                image.close()
            shutil.rmtree(pyramid, ignore_errors=True)
            shutil.copytree(stage, pyramid)
        descriptor.write_text(f'<Image xmlns="http://schemas.microsoft.com/deepzoom/2008" TileSize="{tile_size}" Overlap="{overlap}" Format="png"><Size Width="{width}" Height="{height}"/></Image>', encoding="utf-8")
        total = sum(f.stat().st_size for f in pyramid.rglob("*.png"))
        manifest["plans"][name] = {"width": width, "height": height, "bytes": total, "source_bytes": path.stat().st_size, "levels": maxlevel+1}
        print(f"{name}: {width}x{height}, {total:,} bytes in pyramid (source {path.stat().st_size:,})", flush=True)
    except Exception as exc:
        shutil.rmtree(pyramid, ignore_errors=True)
        descriptor.unlink(missing_ok=True)
        manifest["errors"].append({"name": name, "message": str(exc)[:300]})
        print(f"WARNING: {name}: {exc}", flush=True)
    # Write progressively, so a failed generation retains usable completed plans.
    (dst / "manifest.json").write_text(json.dumps(manifest, ensure_ascii=False, indent=2), encoding="utf-8")
print(f"Generated {len(manifest['plans'])}/{len(files)} pyramids; failed {len(manifest['errors'])}", flush=True)
