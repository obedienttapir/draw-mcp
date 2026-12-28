"""Create print and web derivatives of the planner photos."""
from pathlib import Path
import os
from PIL import Image
from joinery import OUT

source=Path(os.environ.get('HB_RENDER_DIR',OUT/'4K'))
out=OUT/'views'
out.mkdir(exist_ok=True)
files=sorted(source.glob('*.jpg'))
if not files:raise SystemExit(f'No images in {source}. Run capture.py first.')
for src in files:
    with Image.open(src) as image:
        assert sorted(image.size)==[2160,3840],src
        image.thumbnail((1920,1920),Image.Resampling.LANCZOS)
        image.save(out/src.name,quality=91,optimize=True,subsampling=0)
print(len(files),'coordinated views')
