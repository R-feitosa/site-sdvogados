import sys
from PIL import Image
A, out = sys.argv[1], sys.argv[2]
for f, name in [("7e3adf23-image.png","advogados"),("b6f8c5d6-image.png","imoveis"),("e3fbd67a-image.png","eco"),("16c3aadd-image.png","academy")]:
    im = Image.open(A + f).convert("RGBA")
    c = im.crop(im.getchannel("A").getbbox())
    w = 720
    c = c.resize((w, round(c.height * w / c.width)), Image.LANCZOS)
    c.save(f"{out}/logo-{name}.webp", "WEBP", quality=90, method=6)
    print(name, c.size)
