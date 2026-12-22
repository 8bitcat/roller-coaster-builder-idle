# Tornsidan med före och efter: python tools/omritning-sida.py "<läget>"
import sys, os; from PIL import Image
UT = 'D:/GamesProjects/kontrolltorn/app/rapporter/roller-coaster-builder-idle-omritning'; IN = 'tools/out/omritning'; os.makedirs(UT + '/b', exist_ok=True)
DEL = [('piren', 'Piren', 'Nya åk med riktiga åkare, nya stånd, nytt trä, nytt hav och nya besökare med egna kläder och frisyrer.', [('start', 'Första starten'), ('tom-park', 'Tom park'), ('piren-nere', 'Entrén'), ('piren-mitt', 'Mitten av piren'), ('piren-uppe', 'Drakbergbanan'), ('drake-last', 'Drakbergbanan, inte köpt'), ('bygge', 'Byggen som pågår'), ('trasig', 'Trasiga åk'), ('fyrverkeri', 'Kvällens fyrverkeri')]),
 ('zoner', 'De andra zonerna', 'Varje zon har egen mark, egen stig, eget pynt och ett eget åk.', [('skog', 'Skogsdalen'), ('spok', 'Spökkullen'), ('rymd', 'Rymdhamnen'), ('kristall', 'Kristallviken')]),
 ('rutor', 'Menyerna', 'Alla ikoner är omritade. Bygglistan, pirkartan och personalen visar nu riktiga bilder ur parken.', [('ruta-bygg', 'Bygg'), ('ruta-karusell', 'Karusellen'), ('ruta-bergbana', 'Bergbanan'), ('ruta-personal', 'Personal'), ('ruta-pirkarta', 'Pirkartan'), ('ruta-uppdrag', 'Pips uppdrag'), ('ruta-butik', 'Butiken'), ('ruta-drake', 'Erbjudandet om drakbergbanan'), ('ruta-gava', 'Dagens gåva'), ('ruta-fyrverkeri', 'Fyrverkeriet'), ('ruta-vanner', 'Kompisar'), ('ruta-meny', 'Menyn'), ('ruta-borta', 'Kassan'), ('ruta-stjarna', 'Ny stjärna'), ('ruta-notis', 'Notiser')]),
 ('ikon', 'Appikonen', 'Pip i bergbanevagnen med loopen bakom.', [('ikon', 'Appikonen')])]
Image.open('assets/ui/appicon.png').convert('RGB').save(IN + '/ikon-efter.png'); Image.open('tools/out/ikon-fore.png').convert('RGB').save(IN + '/ikon-fore.png')
n = 0; ut = ''
for i, h, om, l in DEL:
    ut += f'<section id="{i}"><h2>{h}</h2><p class="om">{om}</p><div class="gal">'
    for f, t in l:
        n += 1; ut += f'<div class="ruta"><h3>{t}</h3><div class="par">'
        for s, S in (('fore', 'Före'), ('efter', 'Efter')):
            b = Image.open(f'{IN}/{f}-{s}.png').convert('RGB'); b.save(f'{UT}/b/{f}-{s}.jpg', quality=88, optimize=True, subsampling=0)
            ut += f'<figure><img loading="lazy" width="{b.width}" height="{b.height}" src="b/{f}-{s}.jpg" alt="{t}, {S.lower()}"><figcaption class="{s}">{S}</figcaption></figure>'
        ut += '</div></div>'
    ut += '</div></section>'
nav = ''.join(f'<a href="#{i}">{h}</a> ' for i, h, _, _ in DEL)
open(UT + '/index.html', 'w', encoding='utf8', newline='\n').write(f'''<!doctype html><html lang="sv"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Roller Coaster Builder: Idle – omritningen, före och efter</title>
<style>
body{{margin:0;background:#3a2622;color:#fff4dc;font:16px/1.5 system-ui,sans-serif}}
header{{background:#7c4a2a;padding:18px 20px;border-bottom:4px solid #c23e3a}} h1{{margin:0 0 6px;font-size:22px;line-height:1.25}} header p{{margin:0 0 4px;color:#f2e0b8;max-width:70ch}}
nav{{position:sticky;top:0;background:#3a2622f2;padding:4px 12px;overflow-x:auto;white-space:nowrap;z-index:2;border-bottom:1px solid #7c4a2a}} nav a{{display:inline-block;padding:11px 8px;color:#f6d050;text-decoration:none;font-size:14px}}
main{{max-width:1400px;margin:0 auto;padding:12px}} section{{margin:0 0 32px;scroll-margin-top:52px}} h2{{font-size:20px;margin:12px 0 2px}} .om{{margin:0 0 12px;color:#e0c890;max-width:70ch}}
.gal{{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,420px),1fr));gap:14px}} .ruta{{background:#56321e;padding:10px;border-radius:8px}} h3{{margin:0 0 6px;font-size:16px}}
.par{{display:grid;grid-template-columns:1fr 1fr;gap:8px}} figure{{margin:0}} img{{width:100%;height:auto;display:block;border-radius:4px}} figcaption{{font-size:13px;color:#e0c890;padding-top:3px}} figcaption.efter{{color:#9ad67e;font-weight:600}}
</style></head><body><header><h1>Roller Coaster Builder: Idle – all grafik är omritad</h1><p>{n} vyer, före till vänster och efter till höger. Allt är ritat i kod i Drömgården-stilen.</p><p>{sys.argv[1]}</p></header><nav>{nav}</nav><main>{ut}</main></body></html>''')
print(n, 'vyer')
