# Prepares img/ from the site's catalogue: upscaled hero doors, entrance photos, and an atlas of the whole catalogue.
import glob, json, os
from PIL import Image, ImageFilter
H = os.path.dirname(os.path.abspath(__file__)); D = os.path.join(H, '../../img/door'); O = os.path.join(H, 'img')
op = lambda n: Image.open(f'{D}/{n}.jpg').convert('RGB')
def up(n, k):
    a = op(n); a = a.resize((a.width * k, a.height * k), Image.LANCZOS)
    a.filter(ImageFilter.UnsharpMask(3, 90, 2)).save(f'{O}/{n}.jpg', quality=88)
for n in ['bd-20001-b-02', 'bd-70002-b-02', 'bd-70003-b-02', 'bd-20007-b-01']: up(n, 4)
for n in ['bd-60005-a-02', 'bd-60001-b-01', 'bd-20001-b-03']: up(n, 2)
for n in ['bd-20001-b-01', 'ra-2206']: op(n).save(f'{O}/{n}.jpg', quality=90)
skip = {'ra-2106', 'ra-2107', 'bd-20007-b-01'}
cells, x, y, h, W = [], 0, 0, 300, 4000; ims = []
fs = [os.path.basename(f)[:-4] for f in sorted(glob.glob(f'{D}/*.jpg'))]
for n in fs:
    a = op(n)
    if n in skip or a.width >= a.height or n.startswith('ra-70'): continue    # doors only, no entrance photos or interior doors
    a = a.crop((0, 0, a.width, int(a.height * .982)))
    w = round(a.width * h / a.height)
    if x + w > W: x = 0; y += h + 2
    ims.append((a.resize((w, h), Image.LANCZOS), x, y)); cells.append([x, y, w]); x += w + 2
at = Image.new('RGB', (W, y + h)); [at.paste(a, (i, j)) for a, i, j in ims]
at.save(f'{O}/atlas.jpg', quality=84); json.dump({'h': h, 'cells': cells}, open(f'{O}/atlas.json', 'w')); print(len(cells), at.size)
