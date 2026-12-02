"""Trace the approved illustration into editable SVG paths; no embedded raster.
The source image remains unchanged. Pillow is used only to read its pixels.
"""
from PIL import Image, ImageDraw
from pathlib import Path
from collections import defaultdict, deque


root=Path(__file__).resolve().parents[1]
source=root/'docs/rolling/approved-chef.png'
im=Image.open(source).convert('RGB'); W,H=im.size
ink=im.convert('L').point(lambda v:255 if v<150 else 0)

def simplify(p, tolerance=.65):
    if len(p)<3:return p
    a,b=p[0],p[-1]; dx,dy=b[0]-a[0],b[1]-a[1]; div=dx*dx+dy*dy
    best=0; idx=0
    for i,c in enumerate(p[1:-1],1):
        t=max(0,min(1,((c[0]-a[0])*dx+(c[1]-a[1])*dy)/div)) if div else 0
        d=(c[0]-a[0]-t*dx)**2+(c[1]-a[1]-t*dy)**2
        if d>best:best,idx=d,i
    if best>tolerance*tolerance:return simplify(p[:idx+1],tolerance)[:-1]+simplify(p[idx:],tolerance)
    return [a,b]

def trace(mask):
    px=mask.load(); edges=defaultdict(list)
    box=mask.getbbox()
    if not box:return ''
    x0,y0,x1,y1=box
    for y in range(y0,y1):
      for x in range(x0,x1):
        if not px[x,y]:continue
        if y==0 or not px[x,y-1]:edges[(x,y)].append((x+1,y))
        if x==W-1 or not px[x+1,y]:edges[(x+1,y)].append((x+1,y+1))
        if y==H-1 or not px[x,y+1]:edges[(x+1,y+1)].append((x,y+1))
        if x==0 or not px[x-1,y]:edges[(x,y+1)].append((x,y))
    paths=[]
    while edges:
      start=next(iter(edges)); cur=start; points=[]
      while True:
        points.append(cur); choices=edges[cur]; nxt=choices.pop()
        if not choices:del edges[cur]
        cur=nxt
        if cur==start:break
      area=abs(sum(points[i][0]*points[(i+1)%len(points)][1]-points[(i+1)%len(points)][0]*points[i][1] for i in range(len(points)))/2)
      if area<3:continue
      # Split closed loops at their farthest point before simplifying.
      k=max(range(len(points)),key=lambda i:(points[i][0]-start[0])**2+(points[i][1]-start[1])**2)
      pts=simplify(points[:k+1])+simplify(points[k:]+[start])[1:-1]
      if len(pts)<3:continue
      # Smooth pixel stair-steps while retaining sub-pixel outline accuracy.
      mids=[((pts[i][0]+pts[(i+1)%len(pts)][0])/2,(pts[i][1]+pts[(i+1)%len(pts)][1])/2) for i in range(len(pts))]
      fmt=lambda p:f'{p[0]:g} {p[1]:g}'
      d='M'+fmt(mids[-1])+''.join('Q'+fmt(pts[i])+' '+fmt(mids[i]) for i in range(len(pts)))+'Z'
      paths.append(d)
    return ''.join(paths)

def piece(poly):
    clip=Image.new('L',(W,H));ImageDraw.Draw(clip).polygon(poly,fill=255)
    out=Image.new('L',(W,H));out.paste(ink,mask=clip)
    return trace(out)

# Closed interior regions, retained as flat fills under the original ink.
seeds={'face':(760,280),'coat':(665,575),'collarNear':(665,392),'collarFar':(719,398),'armNear':(479,647),'armFar':(830,646),'shoeNear':(802,1125),'shoeFar':(409,1117)}
regions={}
for name,seed in seeds.items():
    seen=set([seed]);q=deque([seed]); pixels=ink.load()
    while q:
      x,y=q.popleft()
      for x2,y2 in [(x+1,y),(x-1,y),(x,y+1),(x,y-1)]:
        if 0<=x2<W and 0<=y2<H and not pixels[x2,y2] and (x2,y2) not in seen:
          seen.add((x2,y2));q.append((x2,y2))
    if len(seen)>W*H/2:raise ValueError(f'{name}: open region')
    mask=Image.new('L',(W,H));pixels=mask.load()
    for p in seen:pixels[p]=255
    regions[name]=trace(mask)

parts={
 'ink':trace(ink),
 'head':piece([(350,50),(870,50),(870,365),(736,365),(736,381),(664,381),(664,365),(350,365)]),
 'buttons':piece([(630,440),(738,440),(738,697),(630,697)]),
 'handNear':piece([(459,656),(492,677),(490,696),(484,720),(450,755),(389,760),(384,704),(420,671)]),
 'handFar':piece([(851,650),(887,667),(923,704),(920,754),(868,758),(821,719),(813,680)]),
 'shoe':piece([(707,1093),(780,1061),(819,1067),(858,1067),(908,1080),(908,1160),(698,1160)]),
 'pocket':piece([(750,457),(782,448),(826,523),(790,545),(755,486)]),
 **{name+'Fill':d for name,d in regions.items()}
}
symbols=''.join(f'<path id="chef-{key}" d="{parts[key]}"/>' for key in ['head','buttons','faceFill'])
(root/'public/img/rolling/chef-girl-parts.svg').write_text(f'<svg xmlns="http://www.w3.org/2000/svg"><defs>{symbols}</defs></svg>')
fills=''.join(f'<path fill="{("#fff" if name.startswith("coat") or name.startswith("collar") else "#fff7e9")}" d="{d}"/>' for name,d in regions.items())
svg=f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="300 40 650 1150"><title>Approved Bavo chef character — vector trace</title>{fills}<path fill="#30261b" fill-rule="evenodd" d="{parts["ink"]}"/></svg>'
(root/'public/img/rolling/chef-girl-approved.svg').write_text(svg)
print('Traced',len(parts),'layers;',len(svg),'bytes; source',im.size)
