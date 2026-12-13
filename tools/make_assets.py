"""Makes the WebP screens and dish pictures in assets/ from the app's store pictures (Pillow needed).

Reads store/source/raw/ and store/source/cutouts/, which the store screenshot run makes (see store/README.md
in the app repo). Usage: python tools/make_assets.py <app repo> assets
"""
import sys, os
from PIL import Image
src, dst = sys.argv[1], sys.argv[2]
raw = os.path.join(src, 'store/source/raw')
phones = {
  'library': 'phone/01-library.png', 'library-dark': 'phone/08-library-dark.png',
  'details': 'phone/02-details.png', 'cook': 'phone/03-cook.png', 'link-sheet': 'phone/04-add.png',
  'planner': 'phone/05-planner.png', 'shopping': 'phone/06-shopping.png',
  'palettes-dark': 'phone/07-palettes-dark.png', 'quick-recipe': 'phone/09-quick-recipe.png',
}
def save(im, path, q=80):
    im.save(path, 'WEBP', quality=q, method=6)
    print(os.path.basename(path), im.size, os.path.getsize(path)//1024, 'KB')
for name, rel in phones.items():
    im = Image.open(os.path.join(raw, rel)).convert('RGB')
    w = 600; h = round(im.height * w / im.width)
    save(im.resize((w, h), Image.LANCZOS), os.path.join(dst, 'screens', name + '.webp'))
im = Image.open(os.path.join(raw, 'tablet10-landscape/01-details.png')).convert('RGB')
save(im.resize((1400, 788), Image.LANCZOS), os.path.join(dst, 'screens', 'tablet-details.webp'))
for name in ['shakshuka', 'margherita-pizza', 'blueberry-pancakes', 'berry-smoothie-bowl']:
    im = Image.open(os.path.join(src, 'store/source/cutouts', name + '.png')).convert('RGBA')
    bbox = im.getbbox(); im = im.crop(bbox)
    im.thumbnail((440, 440), Image.LANCZOS)
    save(im, os.path.join(dst, 'dishes', name + '.webp'), 82)
