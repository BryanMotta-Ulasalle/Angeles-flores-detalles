from pathlib import Path
from PIL import Image, ImageOps

media = Path(__file__).resolve().parents[1] / 'public' / 'media'
for source in sorted(media.glob('*-hd.webp')):
    image = ImageOps.exif_transpose(Image.open(source)).convert('RGB')
    for width in (320, 640, 960):
        resized = image.resize((width, round(image.height * width / image.width)), Image.Resampling.LANCZOS)
        resized.save(source.with_name(f'{source.stem}-{width}.webp'), 'WEBP', quality=80, method=6)
logo = ImageOps.exif_transpose(Image.open(media / 'logo-hd.png'))
logo.thumbnail((500, 250), Image.Resampling.LANCZOS)
logo.save(media / 'logo-web.webp', 'WEBP', quality=90, method=6)
print('Versiones adaptables generadas; originales conservados.')
