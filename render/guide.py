"""Bind the survey, visitor guide and postal insert, with links to the game.
Run after npm run web and npm run map. Requires ReportLab and pypdf. No art is rasterized here.
"""
from pathlib import Path
import subprocess,json,re,shutil
from reportlab import rl_config
from reportlab.pdfgen import canvas
from reportlab.pdfbase import pdfmetrics,pdfdoc
from reportlab.pdfbase.ttfonts import TTFont
from pypdf import PdfReader

root=Path(__file__).resolve().parents[1]
out=root/'dist'
dest=out/'Effective-Brick-Field-Guide.pdf'
def printfile(slug):return str(out/('Effective-Brick-'+slug+'.png'))
# Bind every illustrated square to the address actually used in the game.
js=r"""
const {Sky:S}=require('./render/env.cjs'), {origin,visits}=require('./render/ticket.cjs');
const post=require('./render/post.cjs').page(false);
let s=S.rules.showcase();
console.log(JSON.stringify({origin,post,visits,seed:s.seed,people:S.dots.population(s),built:s.slots.filter(i=>i>=0).length,
  lots:[...S.rules.spots,{name:'cinema',n:31},{name:'bridge',n:30},{name:'wick',n:32}].map(a=>({id:a.name,title:S.roam.mapName(s,a.n),...S.surveyor.bounds(a.n)}))}))
"""
d=json.loads(subprocess.check_output(['node','-e',js],cwd=root,encoding='utf8'))
origin=d['origin']
assert origin=='https://effective-brick.modestglove128.chatgpt.site/'
assert (d['seed'],d['people'],d['built'])==(13991,907,16)
html=(out/'site'/'index.html').read_text(encoding='utf8')
assert 'Sky.surveyor.openPlate(g,location.hash)' in html
rl_config.useA85=False
for name,font in [('Body','InstrumentSans-Regular'),('Head','InstrumentSans-BoldItalic'),('Label','InstrumentSans-Bold'),('Plate','Outfit-Bold')]:
    pdfmetrics.registerFont(TTFont(name,str(root/'fonts'/(font+'.ttf'))))
pdf=canvas.Canvas(str(dest),pagesize=(576,720),invariant=1,pageCompression=1,lang='en',pdfVersion=(1,7))
pdf.setTitle('Effective Brick | A field guide to Meridian Bay')
pdf.setAuthor('Effective Brick')
pdf.setCreator('Meridian Bay Municipal Survey')
pdf.setSubject('Select a location on the illustrated map to walk into the city. Includes the day pass and a postal guide to the six residents.')
pdf.setKeywords('Effective Brick, Meridian Bay, game, city, municipal survey, visitor guide')
pdf.setViewerPreference('DisplayDocTitle','true')
pdf.setViewerPreference('Duplex','DuplexFlipLongEdge')
# The drawing coordinates are 1200 x 1500 units. Keep the three embedded PNGs
# at their original 2400 x 3000 pixels to print at 300 ppi.
u=.48
rects=[]
def page(name,label,slug):
    pdf.bookmarkPage(name,fit='Fit')
    pdf.addOutlineEntry(label,name,level=0,closed=False)
    pdf.drawImage(printfile(slug),0,0,576,720)
    rects.clear()
def link(route,desc,x,y,w,h):
    if route and not route.startswith('#map/'):assert "'"+route+"'" in html
    r=(x*u,720-(y+h)*u,(x+w)*u,720-y*u)
    a,b,c,e=r
    assert 0<a<c<576 and 0<b<e<720
    assert not any(min(C,c)>max(A,a)+.01 and min(D,e)>max(B,b)+.01 for A,B,C,D in rects),desc
    rects.append(r)
    pdf.linkURL(origin+route,r,thickness=0,Contents=pdfdoc.PDFString(desc),H=pdfdoc.PDFName('N'))
def text(s,x,y,sz=18,f='Label',align='left',width=1090,space=0):
    # A true, selectable transcript of the printed type, in reading order.
    sw=pdfmetrics.stringWidth(s,f,sz)
    actual=min(width,sw+(len(s)-1)*space)
    left=x-(actual if align=='right' else actual/2 if align=='center' else 0)
    t=pdf.beginText(left*u,720-(y+.345*sz)*u)
    t.setTextRenderMode(3)
    t.setFont(f,sz*u)
    t.setHorizScale(100*actual/sw)
    t.textOut(s)
    t.setTextRenderMode(0)
    t.setHorizScale(100)
    pdf.drawText(t)
def para(lines,x,y,sz,delta,w):
    for i,s in enumerate(lines):text(s,x,y+i*delta,sz,'Body',width=w,space=-.176)
def tag(s,x,y,sz=17.5,align='left',width=1100):text(s,x,y,sz,'Plate',align,width,1.33)
def title(s,x,y,sz,w):text(s,x,y,sz,'Head','left',w,-sz*.03)
page('survey','Municipal survey | Select a square to visit','Meridian-Map')
tag('EFFECTIVE BRICK    /    MUNICIPAL SURVEY',54,63,18)
tag('PLATE   13991',1148,63,17,'right')
title('Meridian Bay',49,152,103,721)
tag('POST-SINGULARITY UTOPIA',953,125,16,'right',304)
text('16 districts',952,156,30,'Label','right',286)
text('907 Dots',952,187,22.6,'Label','right')
link('#map','Open the full travel map',48,43,1104,175)
for p in d['lots'][:20]+d['lots'][30:]+d['lots'][20:30]:
    name,caption=p['id'],p['title']
    x,y=p['x']+50,p['y']+227
    if name=='cinema':
        text('PARADISE',163,821,17,'Label',width=104)
        text('PIER',172,848,23,'Label',width=78)
    elif name=='wick':
        text('WICK',918,819,24,'Label',width=94)
        text('LIGHT',921,847,21,'Label',width=94)
    elif name=='bridge':
        text('MERIDIAN',331,846,32,'Label',width=280)
        text('STRAIT',821,848,24,'Label',width=158)
    else:
        text(name,x+8,y+15,18.5,'Plate')
        text(caption,x+p['w']/2,y+109,19.8,'Label','center',p['w']-15,-.35)
    link('#map/'+name,('Walk to '+caption+(' · '+name if len(name)==2 else '')),x,y,p['w'],p['h'])
for i,t in enumerate(['Medieval','Present','Future','Old city','Gardens']):tag(t.upper(),94+222*i,1242,15.66)
cues=[('B4','Tideglass Abbey','Turn the clock three times.','#abbey'),
      ('C4','The Map Room','Try a different future.','#map/C4'),
      ('C5','Bayfront Wheel','Take the last cabin at dusk.','#map/C5')]
for j,(place,label,copy,route) in enumerate(cues):
    x=55+j*373
    text(place,x+15,1336,20)
    text(label,x+78,1320,26.5,'Label','left',259,-.95)
    text(copy,x+78,1355,19.9,'Body','left',265,-.17)
    link(route,'Visit '+label,x,1290,350,93)
text('A FIELD COPY FOR THE CURIOUS',60,1430,16)
pdf.saveState()
pdf.setStrokeColorRGB(.68,.29,.2)
pdf.setFillColorRGB(.64,.23,.13)
pdf.setLineWidth(.69)
pdf.roundRect(443*u,50*u,314*u,40*u,9.5*u,stroke=1,fill=0)
pdf.setFont('Label',17*u)
pdf.drawCentredString(600*u,64.5*u,'Tap a square to visit  ·  Y to return')
pdf.restoreState()
link('#map','Open the full travel map',442,1410,316,40)
tag('MERIDIAN BAY    /    VISITOR EDITION',1145,1430,16,'right')
pdf.showPage()
page('pass','A day in Meridian Bay | Visitor guide','Visitor-Guide')
tag('EFFECTIVE BRICK    /    VISITOR’S GUIDE',54,63,18)
tag('FIELD COPY    /    13991',1147,63,17,'right')
title('A day in',51,154,100,550)
title('Meridian Bay',50,249,98.2,553)
para(['Put a castle next to a glass office tower.','Walk through the gate and look up.','That skybridge was on the card.'],56,334,26.4,34.5,529)
text('B4 / TIDEGLASS ABBEY',65,447,16.8)
link('','Play Effective Brick',51,100,557,317)
link('#abbey','Go inside Tideglass Abbey',627,102,524,377)
link('#abbey','Visit the abbey in the Old Port',54,422,551,57)
tag('FOUR WAYS INTO THE CITY',55,531,18.6)
text('Every visit leaves the city clock where you left it.',1148,531,20.3,'Body','right',625,-.28)
for i,(head,heading,destHash,lines,icon) in enumerate(d['visits']):
    x=57+570*(i%2);y=581+300*(i//2)
    text('0'+str(i+1),x+15,y+38,15.98)
    tag(head,x+65,y+38,16.65,'left',337)
    title(heading,x,y+96,42.6,505)
    para(lines,x+1,y+151,23.3,31.3,505)
    link(destHash,heading,x-4,y-3,523,279)
tag('SCAN TO PLAY    /    ALL ROUTES',312,1252,16.1)
title('Meridian day pass',309,1303,49.5,661)
para(['Press T on the board for a flight, a train ride,','a night drive or a visit to the abbey.'],312,1354,22.1,28.6,596)
text(origin[8:-1],312,1411,18.2,'Label',width=559,space=.14)
tag('ADMIT',1010,1270,13,'center')
tag('ONE DOT',1023,1380,13,'center')
link('','Play Effective Brick',75,1220,210,205)
link('#passes','Choose a flight, train, night drive or abbey visit',300,1220,590,175)
link('','Open the public game',300,1395,590,35)
link('#passes','Use the Meridian day pass',909,1220,219,205)
pdf.showPage()
page('letters','Last train home | Letters and the night ferry','Post')
for v in d['post']['type']:text(*v)
for v in d['post']['links']:link(*v)
pdf.showPage()
pdf.save()
# Test the actual bound document. No temporary image previews are shipped.
reader=PdfReader(str(dest),strict=True)
assert len(reader.pages)==3 and len(reader.outline)==3
assert reader.metadata.title=='Effective Brick | A field guide to Meridian Bay'
urls=[]
for i,p in enumerate(reader.pages):
    assert tuple(map(int,p.mediabox[2:]))==(576,720)
    refs=p['/Resources']['/XObject']
    assert len(refs)==1
    ref=refs[next(iter(refs))]
    assert (int(ref['/Width']),int(ref['/Height']))==(2400,3000)
    annots=[v.get_object() for v in p['/Annots']]
    assert len(annots)==[38,11,len(d['post']['links'])][i]
    for note in annots:
        assert note['/Subtype']=='/Link' and note['/Contents']
        url=note['/A']['/URI']
        assert url.startswith(origin)
        urls.append(url)
    content=p.extract_text()
    for term in [['Tideglass Abbey','907 Dots','B4','The Lyre','Finance Row','PARADISE','WICK'],
                 ['Meridian Bay','Five builds','Choose Follow','Walk with Finch','Guide me',origin[8:-1]],
                 ['night ferry','Use my swap','Echo','Oat','Clover','Sol','Tick','Sundae','Discovery'.upper(),'Finch']][i]:assert term in content,term
    print('Page',i+1,len(annots),'links',len(content),'selectable characters')
squares={u for u in urls if re.fullmatch(r'#map/[A-E][1-6]',u[len(origin):])}
assert len(squares)==30
assert all(origin+'#map/'+name in urls for name in ('bridge','cinema','wick'))
shutil.copyfile(dest,out/'site'/'field-guide.pdf')
print(len(squares),'distinct district targets.',dest.name,dest.stat().st_size,'bytes.')
