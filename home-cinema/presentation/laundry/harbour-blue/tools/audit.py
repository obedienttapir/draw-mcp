"""Read the issued files back. Check that pricing references still agree.

No authoring libraries, Excel automation or external services are required.
This only reads saved calculation results. Analysing changed inputs requires
a recalculating workbook application.
"""
from math import isclose
from xml.etree import ElementTree as ET
from zipfile import ZipFile
import fitz
from PIL import Image

from joinery import OUT, B, T, S, alternate, units, boxes, fronts, rollup
from schedule import hardware, sources
from verify import verify
from package import gallery


def workbook():
    with ZipFile(OUT / 'Fleur-Schedules.xlsx') as z:
        assert z.testzip() is None
        shared = [''.join(e.itertext()) for e in ET.fromstring(z.read('xl/sharedStrings.xml'))]
        order = ET.fromstring(z.read('xl/workbook.xml')).findall('.//{*}sheet')
        assert len(order) == 10
        tabs = {}
        for i, sheet in enumerate(order, 1):
            t = {}
            page = ET.fromstring(z.read(f'xl/worksheets/sheet{i}.xml'))
            for c in page.iterfind('.//{*}c'):
                ref, kind = c.get('r'), c.get('t')
                assert kind != 'e', (sheet.get('name'), ref, 'cached Excel error')
                value = c.findtext('{*}v')
                if value is None:
                    continue
                if kind == 's':
                    value = shared[int(value)]
                if kind in (None, 'n') and value:
                    value = float(value)
                t[ref] = value
            tabs[sheet.get('name')] = t
        links = {r.get('Target') for p in z.namelist() if p.endswith('.rels')
                 for r in ET.fromstring(z.read(p)) if r.get('Type', '').endswith('/hyperlink')}
        assert {s[2] for s in sources.values()} <= links

    def check(name, row, cols, *items):
        for col, expected in zip(cols, items, strict=True):
            ref = col + str(row)
            actual = tabs[name].get(ref)
            ok = actual == expected
            if isinstance(expected, (int,float)) and isinstance(actual, (int,float)):
                ok = isclose(actual, expected, abs_tol=1e-7)
            assert ok, (name, ref, actual, expected)

    for name, records, cols, keys in [
        ('Parts', rollup(), 'BCDEGHI', 'id label mat qty l w t'),
        ('Cases', units, 'BCDEFGHIJKL', 'id label width depth height from to bottom top back face'),
        ('Fronts', fronts, 'BCDE', 'id label width height'),
        ('Drawers', boxes, 'BCDEFGHIJ', 'id opening width depth height x bottom runner travel')
    ]:
        for i, part in enumerate(records, 8):
            check(name, i, cols, *(part[k] for k in keys.split()))
    for i, f in enumerate(fronts, 8):
        if not f['axis']:
            check('Fronts', i, 'F', 'None')
            continue
        axis = f['dy'] if f['axis'] == 'V' else f['dx']
        check('Fronts', i, 'GHIJKLMN', f['axis'], f['cc'], f['u'], f['v'], f['dx'], f['dy'],
              axis-f['cc']/2, axis+f['cc']/2)
    for i, (code, qty, unit, where, item, notes, ref) in enumerate(hardware, 8):
        check('Hardware', i, 'BCDEFIJ', code, where, qty, unit, item, ref or None, notes)
    for i, idx in enumerate((0,2,1,3), 28):
        check('Oak', i, 'DE', T['holes'][idx], T['depth'])
    check('Oak', 23, 'DEFG', B['left'], B['right'], B['back'], B['front'])
    check('Oak', 24, 'DEF', B['openingLeft'], B['openingRight'], B['openingBack'])
    check('Sorter', 16, 'CD', *[m['d']['pitch']-m['gap'] for m in (S,alternate)])
    check('Hardware', 39, 'H', 309)
    check('Hardware', 40, 'H', len(hardware)-1)
    check('Site', 23, 'CEF', 57, 'Pending', 'Get data')
    print('XLSX checked against cases, stock, faces, hole offsets, runners, fittings and fixtures.')


def book():
    with fitz.open(OUT / 'Fleur-Harbour-Blue-Millwork.pdf') as doc:
        assert len(doc) == len(doc.get_toc()) == 30
        urls = set()
        for page in doc:
            assert tuple(page.rect) == (0,0,17*72,11*72)
            for link in page.get_links():
                if link['kind'] == fitz.LINK_URI:
                    urls.add(link['uri'])
                else:
                    # PyMuPDF reports /Fit as a one-based named target.
                    target = int(link['page']) - (link['kind'] == fitz.LINK_NAMED)
                    assert 0 <= target < len(doc)
                    if page.number != 1:
                        assert target == 1  # every sheet links back to the index
            # Detect collisions in distinct horizontal or vertical text blocks.
            words = sorted(page.get_text('words'), key=lambda w:w[1])
            for i, a in enumerate(words):
                assert page.rect.contains(fitz.Rect(a[:4]))
                if len(a[4]) < 2:
                    continue
                for b in words[i+1:]:
                    if b[1] >= a[3]:
                        break
                    if a[2] <= b[0] or b[2] <= a[0] or len(b[4]) < 2 or a[:4] == b[:4]:
                        continue
                    x, y = (fitz.Rect(p[:4]) for p in (a,b))
                    assert (x & y).get_area() <= .2*min(x.get_area(), y.get_area()), (page.number+1,a,b)
        assert {s[2] for s in sources.values()} <= urls
        assert B['model'] in doc[10].get_text() and T['model'] in doc[14].get_text()
        print(f'PDF verified. {len(doc)} sheets, {len(urls)} distinct external links.')


if __name__ == '__main__':
    verify()
    workbook()
    book()
    html = gallery('offline')
    views = list((OUT / 'views').glob('*.jpg'))
    assert len(views) == 27
    for file in views:
        assert "['"+file.stem+"'," in html
        with Image.open(file) as p:
            assert sorted(p.size) == [1080,1920]
            p.verify()
    print('27 views matched the offline gallery.')
