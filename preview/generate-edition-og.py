"""Generate consistent 1200×630 OG layouts using the existing selected garment concepts.
Do not modify original photos. Source product IDs from the same catalogue generator."""
from PIL import Image, ImageDraw, ImageFont, ImageOps
from pathlib import Path
import json
root=Path(__file__).resolve().parents[1]
public=root/'public'
out=public/'edition-og'
out.mkdir(exist_ok=True)
hanken=public/'fonts/edition/hanken-grotesk.ttf'
serif=Path('/usr/share/fonts/truetype/noto/NotoSerif-Regular.ttf')
if not serif.exists(): serif=Path('/usr/share/fonts/truetype/dejavu/DejaVuSerif.ttf')
font=lambda f,s: ImageFont.truetype(str(f),s)
brand=font(serif,34); detail=font(hanken,23); kicker=font(hanken,20)
def wrap(draw,text,maxw,face):
    lines=[]; line=''
    for word in text.split():
        test=(line+' '+word).strip()
        if line and draw.textlength(test,font=face)>maxw: lines.append(line);line=word
        else: line=test
    if line: lines.append(line)
    return lines
def mark(draw,x,y,scale=.075):
    paths=[([(389.5,95.5),(524.5,434.5),(693,576.5),(455,483),(525.5,437.5),(390.5,315.5),(253.5,437),(325.5,483.5),(86,576.5),(253.5,435.5)],'#858b80'), ([(389,42),(694.5,577.5),(525,434.5),(390,95),(253,435.5),(83.5,576.5)],'#f1ebe0'), ([(387.5,317),(326.5,482.5),(254,439.5)],'#f1ebe0'), ([(391,317),(525,438),(452,480.5)],'#f1ebe0')]
    for pts,color in paths: draw.polygon([(x+(a-72)*scale,y+(b-30)*scale) for a,b in pts],fill=color)
items=json.loads((root/'preview/edition-og-input.json').read_text())
for p in items:
    canvas=Image.new('RGB',(1200,630),'#202c1e');d=ImageDraw.Draw(canvas)
    pic=Image.open(public/p['image'].lstrip('/')).convert('RGB')
    photo=ImageOps.fit(pic,(560,630),method=Image.Resampling.LANCZOS,centering=(.5,.26))
    canvas.paste(photo,(640,0))
    mark(d,54,45);d.text((116,53),'A D R E N L',font=brand,fill='#f1ebe0')
    d.text((57,172),'BATCH 01   /   '+p['tier'].upper(),font=kicker,fill='#c9cebd')
    face=font(serif,63)
    lines=wrap(d,p['name'],525,face)
    if len(lines)>3: face=font(serif,54);lines=wrap(d,p['name'],525,face)
    y=222
    for line in lines: d.text((54,y),line,font=face,fill='#f1ebe0');y+=72
    d.line((57,495,565,495),fill='#75826e',width=1)
    d.text((57,522),'One numbered edition of 500',font=detail,fill='#e1e4d9')
    d.text((57,563),'ADRENL.COM',font=kicker,fill='#aab6a6')
    canvas.save(out/(p['id']+'.jpg'),quality=87,optimize=True,progressive=True)
# Homepage uses the approved landscape campaign, with concise brand line.
canvas=Image.open(public/'img/revamp-preview/edition/desktop-clean-poster.jpg').convert('RGB')
canvas=ImageOps.fit(canvas,(1200,630),method=Image.Resampling.LANCZOS,centering=(.5,.15))
panel=Image.new('RGBA',(1200,630));d=ImageDraw.Draw(panel);d.rectangle((0,360,1200,630),fill=(10,16,9,135));canvas=Image.alpha_composite(canvas.convert('RGBA'),panel).convert('RGB');d=ImageDraw.Draw(canvas)
mark(d,50,400);d.text((110,404),'A D R E N L',font=brand,fill='#f1ebe0');d.text((48,470),'Take the long way.',font=font(serif,65),fill='#f1ebe0');d.text((53,558),'BATCH 01   /   12 DESIGNS',font=kicker,fill='#f1ebe0');canvas.save(out/'batch01.jpg',quality=88,optimize=True,progressive=True)
print(f'Generated {len(items)+1} OG images at 1200×630.')
