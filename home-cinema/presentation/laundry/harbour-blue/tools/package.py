"""Build a stand-alone HB-01 handoff, optionally with a separate 4K archive."""
import argparse
import base64
from io import BytesIO
from pathlib import Path
import re
from shutil import copyfile
from zipfile import ZipFile, ZIP_DEFLATED, ZIP_STORED
from PIL import Image

BASE = Path(__file__).resolve().parents[1]
ROOT = BASE.parents[2]
FILES = ('Fleur-Harbour-Blue-Millwork.pdf', 'Fleur-Schedules.xlsx',
         'Fleur-Joinery.dxf', 'Fleur-Cabinets.step')
GUIDE = """FLEUR   /   HARBOUR BLUE                               HB-01

Extract this entire folder. Open index.html in a browser.
For direct access, open the PDF or Excel workbook individually.
The gallery, documents and Planner.html work offline. Product links
need an internet connection. The planner requires WebGL 2.

PDF   Open the sheet index on page 2. Print at actual size on 17 x 11.
XLSX  Begin with Site. Enter finished readings and appliance manual data.
      The Sorter tab compares wall widths. The other sheets preserve
      the original pricing issue. Enter unit prices in Hardware.
DXF   Inches. Separate 1 to 1 sections, elevations and plans.
STEP  Millimetres. Closed assembly with reference objects.

Use for pricing. Confirm walls D and I, both appliance manuals,
service space, backing, exact hardware and the delivered sink and
faucet before cutting. Verify wet-area details with the trades.
The cabinetmaker must issue coordinated shop drawings for approval.
"""

def planner():
    html = (ROOT / 'index.html').read_text()
    title = '<title>Basement Planner</title>'
    assert title in html and 'KS1270AXBS' in html
    html = html.replace(title, '<title>Fleur · Harbour Blue | Basement Planner</title>'
                        '<script>if(!location.hash)location.hash="harbour"</script>', 1)
    for shape, key in [('wide', '01'), ('tall', '03')]:
        encoded = base64.b64encode((ROOT / 'src/previews' / (shape+'.webp')).read_bytes()).decode()
        assert encoded in html
        with Image.open(BASE / 'views' / (key+'.jpg')) as image:
            image.thumbnail((1080, 1080), Image.Resampling.LANCZOS)
            pic = BytesIO()
            image.save(pic, 'WEBP', quality=82)
        html = html.replace(encoded, base64.b64encode(pic.getvalue()).decode(), 1)
    return html.replace('Laundry with washer and dryer, chrome doors and bare concrete floor with a glass shower across the back',
                        'Harbour Blue laundry with white oak worktops and a fluted ceramic sink')

def gallery(version):
    html = (BASE / 'index.html').read_text().replace('../../../index.html#', 'Planner.html#')
    if version == 'offline':
        html = re.sub('<a [^>]*data-hosted[^>]*>.*?</a>', '', html)
    return html.replace('data-edition="repo"', 'data-edition="'+version+'"')

def export(dest, originals):
    if dest in (ROOT, BASE, originals) or dest in BASE.parents:
        raise ValueError('Use a separate export directory')
    dest.mkdir(exist_ok=True, parents=True)
    (dest / 'views').mkdir(exist_ok=True)
    versions = sorted((BASE / 'views').glob('*.jpg'))
    refs = re.findall(r"^ \['([0-9]{2})',", gallery('offline'), re.M)
    assert len(refs) == 27 and sorted(refs) == [f.stem for f in versions]
    if originals:
        (dest / '4K').mkdir(exist_ok=True)
        with ZipFile(dest / 'Fleur-4K.zip', 'w', compression=ZIP_STORED) as archive:
            for pic in versions:
                source = originals / pic.name
                with Image.open(source) as image:
                    assert sorted(image.size) == [2160,3840]
                    image.verify()
                copyfile(source, dest / '4K' / pic.name)
                archive.write(source, '4K/' + pic.name)
    for name in FILES:
        copyfile(BASE / name, dest / name)
    (dest / 'Planner.html').write_text(planner())
    (dest / 'Read-me.txt').write_text(GUIDE)
    with ZipFile(dest / 'Fleur-Harbour-Blue.zip', 'w', compression=ZIP_DEFLATED, compresslevel=8) as archive:
        archive.writestr('index.html', gallery('offline'))
        for name in (*FILES, 'Planner.html', 'Read-me.txt'):
            archive.write(dest / name, name)
        for pic in versions:
            copyfile(pic, dest / 'views' / pic.name)
            archive.write(pic, 'views/' + pic.name, compress_type=ZIP_STORED)
    (dest / 'index.html').write_text(gallery('hosted' if originals else 'offline'))
    archives = ['Fleur-Harbour-Blue.zip']
    if originals:
        archives.append('Fleur-4K.zip')
    for name in archives:
        with ZipFile(dest / name) as z:
            assert z.testzip() is None
            assert len(z.namelist()) == len(set(z.namelist()))
            print(f'{name}  {len(z.namelist())} files, {(dest / name).stat().st_size / 1e6:.1f} MB')

if __name__ == '__main__':
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument('directory', type=Path)
    ap.add_argument('--originals', type=Path, help='4K capture directory, for an additional web download')
    args = ap.parse_args()
    export(args.directory.resolve(), args.originals.resolve() if args.originals else None)
