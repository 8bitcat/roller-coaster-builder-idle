# Kontaktark: python tools/kontakt.py ut.png skala bild1 bild2 ...
import sys; from PIL import Image
ut, s, *b = sys.argv[1:]; im = [Image.open(x).convert('RGB') for x in b]; s = float(s)
im = [i.resize((int(i.width*s), int(i.height*s)), Image.LANCZOS) for i in im]
W = sum(i.width+6 for i in im); k = Image.new('RGB', (W, max(i.height for i in im))); x = 0
for i in im: k.paste(i, (x, 0)); x += i.width+6
k.save(ut)
