"""Erzeugt die Screenshots der Dokumentation (docs/img) mit Edge headless aus den Testseiten."""
import pathlib
import subprocess
import sys
import tempfile
from PIL import Image, ImageChops

root = pathlib.Path(__file__).resolve().parent.parent
import os
EDGE = os.environ.get('EC_BROWSER', r'C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe')
out = root / 'docs' / 'img'
out.mkdir(exist_ok=True)


def shot(page, name, width, height, scale=1, query=''):
    import time
    url = (root / 'test' / page).as_uri() + query + ('&' if '?' in query else '?') + 'still=1'
    dst = out / f'{name}.png'
    if dst.exists():
        dst.unlink()
    if os.environ.get('EC_SHOT'):
        subprocess.run(['node', os.environ['EC_SHOT'], url, str(dst), str(width), str(height), str(scale)], check=True)
        return dst
    for _ in range(4):
        prof = tempfile.mkdtemp(prefix='ec-edge-')
        proc = subprocess.Popen([EDGE, f'--user-data-dir={prof}', '--no-first-run', '--headless=new', '--disable-gpu', '--no-sandbox', '--hide-scrollbars',
                                 f'--window-size={width},{height}', f'--force-device-scale-factor={scale}', '--virtual-time-budget=6000',
                                 f'--screenshot={dst}', url], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        for _ in range(60):
            time.sleep(0.5)
            if dst.exists() and dst.stat().st_size > 0:
                time.sleep(0.5)
                break
        proc.kill()
        if dst.exists() and dst.stat().st_size > 0:
            return dst
    raise RuntimeError('kein Screenshot: ' + name)


def trim(path, bg=(17, 17, 17), pad=0, keep_top=True):
    im = Image.open(path).convert('RGB')
    bg = im.getpixel((im.width - 1, im.height - 1))  # Hintergrundfarbe der Seite = Pixel unten rechts
    diff = ImageChops.difference(im, Image.new('RGB', im.size, bg)).convert('L').point(lambda v: 255 if v > 4 else 0)
    box = diff.getbbox()
    if box:
        im = im.crop((0, 0, im.width, min(im.height, box[3] + pad)))
    im.save(path)


# Assistent: jeder Schritt der vier Karten
JOBS = [
    ('wizard.html', 'wiz-flow-1-solar', '?card=flow&step=0'),
    ('wizard.html', 'wiz-flow-2-netz', '?card=flow&step=1'),
    ('wizard.html', 'wiz-flow-3-batterie', '?card=flow&step=2'),
    ('wizard.html', 'wiz-flow-4-weitere-speicher', '?card=flow&step=3&cfg=flow&tab=Assistent'),
    ('wizard.html', 'wiz-flow-5-verbraucher', '?card=flow&step=5&cfg=flow&tab=Assistent'),
    ('wizard.html', 'wiz-flow-6-preise', '?card=flow&step=6&cfg=flow&tab=Assistent'),
    ('wizard.html', 'wiz-flow-7-aussehen', '?card=flow&step=7&cfg=flow&tab=Assistent'),
    ('wizard.html', 'wiz-flow-8-fertig', '?card=flow&step=8&cfg=flow&tab=Assistent'),
    ('wizard.html', 'wiz-devices-assistent', '?card=devices'),
    ('wizard.html', 'wiz-stats-1-zaehler', '?card=stats&step=0'),
    ('wizard.html', 'wiz-stats-2-kosten', '?card=stats&step=5'),
    ('wizard.html', 'wiz-room-1-raum', '?card=room&step=0&cfg=room&tab=Assistent'),
    ('wizard.html', 'wiz-room-2-zaehler', '?card=room&step=1&cfg=room&tab=Assistent'),
    ('wizard.html', 'wiz-room-3-herkunft', '?card=room&step=2&cfg=room&tab=Assistent'),
    ('wizard.html', 'wiz-room-4-preis', '?card=room&step=3&cfg=room&tab=Assistent'),
    ('wizard.html', 'wiz-room-5-auswertung', '?card=room&step=4&cfg=room&tab=Assistent'),
    ('wizard.html', 'wiz-room-6-aussehen', '?card=room&step=5&cfg=room&tab=Assistent'),
    ('wizard.html', 'wiz-room-7-fertig', '?card=room&step=6&cfg=room&tab=Assistent'),
]
# Karte der Raum-Abrechnung (Beispieldaten), je Bereich ein Bild
ROOM = [('room-kpis', 'head,kpis'), ('room-abrechnung', '0'), ('room-live', '1'), ('room-herkunft', '2'), ('room-grundlast', '3'),
        ('room-betriebszeiten', '4'), ('room-verlauf', '5'), ('room-archiv', '8')]
for name, show in ROOM:
    JOBS.append(('room-extra.html', name, '?show=' + show))
# Hauptbilder der Karten
JOBS.append(('flow.html', 'flow', '?shot=1'))
JOBS.append(('devices.html', 'devices', '?shot=1'))
JOBS.append(('stats.html', 'stats', '?shot=1'))
JOBS.append(('flow.html', 'flow-watt', '?shot=1&scene=morgen'))
JOBS.append(('flow.html', 'rest-an', '?shot=1&groups=5'))
JOBS.append(('flow.html', 'rest-aus', '?shot=1&groups=5&hiderest=1'))
JOBS.append(('flow.html', 'text-normal', '?shot=1&scene=morgen'))
JOBS.append(('flow.html', 'text-gross', '?shot=1&scene=morgen&textsize=gross'))
JOBS.append(('flow.html', 'text-sehr-gross', '?shot=1&scene=morgen&textsize=sehr_gross'))
JOBS.append(('flow.html', 'rest-ab-10', '?shot=1&groups=5&restmin=10'))
JOBS.append(('flow.html', 'pv2-bkw-verbraucher', '?shot=1&scene=bkw&pv2=cons'))
JOBS.append(('flow.html', 'pv2-bkw', '?shot=1&scene=bkw&pv2=1'))
JOBS.append(('room-extra.html', 'room-unterposten', '?show=7'))
JOBS.append(('room-extra.html', 'room-unterposten-live', '?show=1'))
JOBS.append(('flow.html', 'batterien-zwei', '?shot=1&scene=zwei&batteries=1'))
JOBS.append(('flow.html', 'batterien-zwei-schmal', '?shot=1&scene=zwei&batteries=1'))
JOBS.append(('flow.html', 'batterien-drei', '?shot=1&scene=zwei&batteries=3'))
JOBS.append(('flow.html', 'batterien-zwei-kurz-handy', '?shot=1&scene=zwei&batteries=1&compact=immer'))
# Farbschemen
for th in ['hell', 'warm', 'graphit']:
    JOBS.append(('flow.html', f'theme-{th}-flow', f'?theme={th}'))
    JOBS.append(('room-extra.html', f'theme-{th}-room', f'?theme={th}&show=head,kpis,0,1'))
for page, nm in [('devices.html', 'devices'), ('stats.html', 'stats')]:
    JOBS.append((page, f'theme-hell-{nm}', '?theme=hell'))
JOBS.append(('flow.html', 'theme-hell-flow-clean', '?theme=hell&shot=1'))
JOBS.append(('flow.html', 'batterie-grenze', '?shot=1&battery=reserve:10,max:95'))
JOBS.append(('flow.html', 'batterie-nutzbar', '?shot=1&battery=reserve:10,max:95,disp:nutzbar'))
JOBS.append(('flow.html', 'sammel-vorher', '?shot=1&groups=8'))
JOBS.append(('flow.html', 'sammel-breit', '?shot=1&groups=8&sammel=1'))
JOBS.append(('flow.html', 'sammel-schmal', '?shot=1&groups=8&sammel=1'))
JOBS.append(('flow.html', 'gruppen-vorher-handy', '?shot=1&grpdemo=1'))
JOBS.append(('flow.html', 'gruppen-reihe-handy', '?shot=1&grpdemo=1&gc=1'))
JOBS.append(('flow.html', 'gruppen-reihe-breit', '?shot=1&grpdemo=1&gc=1'))
JOBS.append(('flow.html', 'watt-only', '?shot=1&grpdemo=1&watt=1'))
JOBS.append(('flow.html', 'batterie-vorn-laedt', '?shot=1&scene=via1&viabat=1'))
JOBS.append(('flow.html', 'batterie-vorn-durchleitung', '?shot=1&scene=via2&viabat=1'))
JOBS.append(('flow.html', 'batterie-vorn-nachts', '?shot=1&scene=via3&viabat=1'))
JOBS.append(('flow.html', 'batterie-vorn-handy', '?shot=1&scene=via1&viabat=1'))
JOBS.append(('flow.html', 'batterie-vorn-kurz-handy', '?shot=1&scene=via1&viabat=1&compact=immer'))
JOBS.append(('flow.html', 'kaskade-differenz', '?shot=1&scene=sun&kaskade=1'))
JOBS.append(('flow.html', 'kaskade-differenz-plus', '?shot=1&scene=sun&kaskade=2'))
JOBS.append(('stats.html', 'stats-preisfehler', '?shot=1&preisfehler=1'))
JOBS.append(('room-kaskade.html', 'room-kaskade', '?shot=1'))
JOBS.append(('room-kaskade.html', 'room-kaskade-mehrere', '?shot=1&multi=1'))
JOBS.append(('flow.html', 'kaskade-differenz-mehrere', '?shot=1&scene=sun&kaskade=3'))
# 3D-Ansicht und Kosten je Verbraucher
JOBS.append(('flow-3d.html', 'flow-3d', '?case=normal&demo=1'))
JOBS.append(('flow-3d.html', 'flow-3d-zwei', '?case=zwei&demo=1'))
JOBS.append(('flow-3d.html', 'flow-3d-flach', '?case=flach&demo=1'))
JOBS.append(('flow-3d.html', 'flow-3d-hell', '?case=zwei&theme=hell&demo=1'))
JOBS.append(('flow-3d.html', 'flow-3d-handy', '?case=normal&w=380&demo=1'))
JOBS.append(('stats-costs.html', 'kosten', '?scene=demo&tab=day'))
JOBS.append(('stats-costs.html', 'kosten-woche', '?scene=demo&tab=week'))
JOBS.append(('flow-homecolor.html', 'farbe-quelle-pv', '?pv=1300&grid=100&bat=0&style=3d'))
JOBS.append(('flow-homecolor.html', 'farbe-quelle-netz', '?pv=0&grid=900&bat=0&style=3d'))
JOBS.append(('stats-budget.html', 'budget-linear', '?goal=8000&cur=480'))
JOBS.append(('stats-budget.html', 'budget-history', '?goal=8000&cur=480&profile=history'))
JOBS.append(('flow-grid2.html', 'grid2-flow', '?style=3d&wp=1500'))
only = sys.argv[1:]
for page, name, q in JOBS:
    if only and name not in only:
        continue
    w, h = (560, 2000) if name.endswith('-handy') else (1100, 1400) if name in ('gruppen-reihe-breit', 'watt-only') else (560, 1500) if name in ('sammel-schmal', 'batterien-zwei-schmal') else (1100, 1400) if name.startswith(('sammel', 'flow-3d', 'kosten', 'farbe-quelle', 'budget', 'grid2')) else (1100, 3200) if page.startswith('room') else ((1100, 1400) if (page.startswith('theme') or name.startswith('theme') or name.startswith('batterie') or name in ('flow', 'devices', 'stats', 'stats-preisfehler', 'flow-watt', 'rest-an', 'rest-aus', 'rest-ab-10', 'pv2-bkw', 'pv2-bkw-verbraucher', 'text-normal', 'text-gross', 'text-sehr-gross')) else (560, 1100))
    p = shot(page, name, w, h, 1.5 if w < 1000 else 1, q)
    trim(p, pad=6)
    if name in ('budget-linear', 'budget-history'):  # nur die Kachel Jahresbudget
        im = Image.open(p); im.crop((0, 428, im.width, 668)).save(p)
    if name in ('kosten', 'kosten-woche'):  # nur Kopf und Bereich "Kosten je Verbraucher"
        im = Image.open(p); top = im.crop((0, 0, im.width, 78)); mid = im.crop((0, 238, im.width, 730))
        out_im = Image.new('RGB', (im.width, 78 + mid.height), im.getpixel((im.width - 1, im.height - 1))); out_im.paste(top, (0, 0)); out_im.paste(mid, (0, 78)); out_im.save(p)
    if name == 'wiz-stats-2-kosten':  # nur die ersten beiden Verbraucher
        im = Image.open(p); im.crop((0, 0, im.width, 1060)).save(p)
    if name == 'wiz-devices-assistent':  # nur den Assistentenkasten (Formular gibt es im Test nicht)
        im = Image.open(p); im.crop((0, 0, im.width, 318)).save(p)
    print(name)
