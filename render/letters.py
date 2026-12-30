#!/usr/bin/env python3
"""Build the game's three original bitmap-derived typefaces.

Requires fonttools. Fonts ship with the source so playing, building and
running the test suite do not require Python. All glyphs were drawn on the
grid below specifically for Effective Brick.
"""
from pathlib import Path
from fontTools.fontBuilder import FontBuilder
from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools.ttLib.tables.ttProgram import Program
from datetime import datetime

ROOT = Path(__file__).resolve().parents[1] / "fonts"
# A row of the grid is an integer. Most letters are five units wide.
rows = {
    "A": [14,17,17,31,17,17,17],
    "B": [30,17,17,30,17,17,30],
    "C": [14,17,16,16,16,17,14],
    "D": [30,17,17,17,17,17,30],
    "E": [31,16,16,30,16,16,31],
    "F": [31,16,16,30,16,16,16],
    "G": [14,17,16,23,17,17,15],
    "H": [17,17,17,31,17,17,17],
    "I": [7,2,2,2,2,2,7],
    "J": [15,2,2,2,2,18,12],
    "K": [17,18,20,24,20,18,17],
    "L": [16,16,16,16,16,16,31],
    "M": [65,99,85,73,65,65,65],
    "N": [17,25,25,21,19,19,17],
    "O": [14,17,17,17,17,17,14],
    "P": [30,17,17,30,16,16,16],
    "Q": [14,17,17,17,21,18,13],
    "R": [30,17,17,30,20,18,17],
    "S": [15,16,16,14,1,1,30],
    "T": [31,4,4,4,4,4,4],
    "U": [17,17,17,17,17,17,14],
    "V": [17,17,17,17,17,10,4],
    "W": [65,65,65,73,73,85,34],
    "X": [17,17,10,4,10,17,17],
    "Y": [17,17,17,10,4,4,4],
    "Z": [31,1,2,4,8,16,31],
    "a": [0,0,14,1,15,17,15],
    "b": [16,16,30,17,17,17,30],
    "c": [0,0,7,8,8,8,7],
    "d": [1,1,15,17,17,17,15],
    "e": [0,0,14,17,31,16,15],
    "f": [3,4,4,15,4,4,4],
    "g": [0,0,15,17,17,17,15,1,14],
    "h": [16,16,30,17,17,17,17],
    "i": [1,0,1,1,1,1,1],
    "j": [1,0,3,1,1,1,1,1,6],
    "k": [8,8,9,10,12,10,9],
    "l": [2,2,2,2,2,2,1],
    "m": [0,0,118,73,73,73,73],
    "n": [0,0,30,17,17,17,17],
    "o": [0,0,14,17,17,17,14],
    "p": [0,0,30,17,17,17,30,16,16],
    "q": [0,0,15,17,17,17,15,1,1],
    "r": [0,0,11,12,8,8,8],
    "s": [0,0,15,16,14,1,30],
    "t": [0,4,15,4,4,4,3],
    "u": [0,0,17,17,17,17,15],
    "v": [0,0,17,17,17,10,4],
    "w": [0,0,65,65,73,85,34],
    "x": [0,0,17,10,4,10,17],
    "y": [0,0,17,17,17,17,15,1,14],
    "z": [0,0,15,1,6,8,15],
    "0": [14,17,17,17,17,17,14],
    "1": [4,12,20,4,4,4,31],
    "2": [14,17,1,6,8,16,31],
    "3": [30,1,1,14,1,1,30],
    "4": [2,6,10,18,31,2,2],
    "5": [31,16,16,30,1,1,30],
    "6": [14,16,16,30,17,17,14],
    "7": [31,1,2,4,4,8,8],
    "8": [14,17,17,14,17,17,14],
    "9": [14,17,17,15,1,1,14],
    "$": [4,15,20,14,5,30,4],
    "&": [12,18,18,12,21,18,13],
    "%": [49,50,4,8,16,38,6],
    "#": [18,18,63,18,63,18,18],
    "@": [62,65,93,85,95,64,62],
    "/": [1,1,2,4,8,16,16],
    "\\": [16,16,8,4,2,1,1],
    ":": [0,0,1,0,0,1,0],
    ";": [0,0,1,0,0,1,1,2],
    "+": [0,4,4,31,4,4,0],
    "-": [0,0,0,15,0,0,0],
    "×": [0,17,10,4,10,17,0],
    "÷": [0,4,0,31,0,4,0],
    "=": [0,0,31,0,31,0,0],
    "!": [1,1,1,1,1,0,1],
    "?": [14,17,1,2,4,0,4],
    ".": [0,0,0,0,0,0,1],
    ",": [0,0,0,0,0,1,1,2],
    "'": [1,1,0,0,0,0,0],
    '"': [5,5,0,0,0,0,0],
    "*": [0,4,21,14,21,4,0],
    "<": [0,1,2,4,2,1,0],
    ">": [0,4,2,1,2,4,0],
    "(": [1,2,4,4,4,2,1],
    ")": [4,2,1,1,1,2,4],
    "[": [7,4,4,4,4,4,7],
    "]": [7,1,1,1,1,1,7],
    "{": [3,4,4,8,4,4,3],
    "}": [12,2,2,1,2,2,12],
    "_": [0,0,0,0,0,0,31],
    "|": [1,1,1,1,1,1,1],
    "^": [4,10,17,0,0,0,0],
    "~": [0,0,25,38,0,0,0],
    chr(96): [2,1],
    "·": [0,0,0,1],
    "…": [0,0,0,0,0,0,21],
    "’": [1,1,2],
    "‘": [1,2,2],
    "”": [5,5,10],
    "“": [5,10,10],
    "→": [0,4,2,63,2,4],
    "←": [0,8,16,63,16,8],
    "↑": [4,14,21,4,4,4,4],
    "↓": [4,4,4,4,21,14,4],
    "°": [2,5,2],
    "•": [0,0,2,7,2],
    "–": [0,0,0,31],
    "—": [0,0,0,127],
    "±": [0,4,14,4,0,14],
    "∞": [0,0,54,73,73,54],
    "©": [62,65,93,81,93,65,62],
    "★": [8,8,127,62,28,54,34],
    "☆": [8,8,119,34,20,42,34],
    "✓": [0,1,2,34,20,8,0],
    "♥": [0,54,127,127,62,28,8],
    "»": [0,20,10,5,10,20],
    "«": [0,5,10,20,10,5],
    "É": [2,4,31,16,30,16,31],
    "é": [2,4,14,17,31,16,15],
    "è": [8,4,14,17,31,16,15],
    "á": [2,4,14,1,15,17,15],
    "í": [1,2,0,2,2,2,2],
    "ö": [10,0,14,17,17,17,14],
    "ü": [10,0,17,17,17,17,15],
    "ó": [2,4,14,17,17,17,14],
    "ñ": [13,0,30,17,17,17,17],
    "à": [8,4,14,1,15,17,15],
    "½": [16,49,18,4,14,17,39],
    " ": [0],
}
for label in [" "," "," "," "," "]:
    rows[label] = rows[' ']
for label in ["‐","‑","−"]:
    rows[label] = rows["–"]

def draw(c, sx, sy, thick_x, thick_y, between):
    # Merge overlapping ink rectangles into true outside contours, including
    # counters. Individual adjacent TrueType rectangles leave faint seams.
    xy = rows[c]
    wide = max(xy).bit_length()
    pen = TTGlyphPen(None)
    if not wide:
        return pen.glyph(), (185 if c in [" "," "] else 321, 0)
    xaxis = [int(j*sx)+p for j in range(wide+1) for p in [0,thick_x]]
    yaxis = [int((j-2)*sy)+p for j in range(10) for p in [0,thick_y]]
    boxes=set()
    for row,bits in enumerate(xy):
        for col in range(wide):
            if bits&(1<<(wide-1-col)):
                boxes.update((col*2+dx, (8-row)*2+dy) for dx in range(3) for dy in range(3))
    edges={}
    for x,y in boxes:
        for neighbor, start, end in [
            ((x-1,y), (x,y), (x,y+1)), ((x,y+1), (x,y+1), (x+1,y+1)),
            ((x+1,y), (x+1,y+1), (x+1,y)), ((x,y-1), (x+1,y), (x,y))
        ]:
            if neighbor not in boxes:
                assert start not in edges
                edges[start]=end
    while edges:
        u=start=min(edges)
        last=None
        shape=[]
        while True:
            v=edges.pop(u)
            delta=(u[0]-v[0],u[1]-v[1])
            if last!=delta:
                shape.append((xaxis[u[0]]+38,yaxis[u[1]]))
            last=delta
            if v==start:
                break
            u=v
        pen.moveTo(shape[0])
        for v in shape[1:]:
            pen.lineTo(v)
        pen.closePath()
    gap=between+(-11 if c in "rtf" else 0)
    return pen.glyph(), (int(sx*wide)+thick_x+gap,38)
def make(label,spec):
    font_name="Brick "+label
    fb = FontBuilder(unitsPerEm=1000,isTTF=True)
    cmap = {ord(c):('uni%04X'%ord(c)) for c in sorted(rows)}
    fb.setupGlyphOrder([".notdef",*cmap.values()])
    fb.setupCharacterMap(cmap)
    glyphs,metrics={},{}
    glyphs['.notdef'],metrics['.notdef']=draw("?",*spec)
    for ch, name in cmap.items():
        glyphs[name],metrics[name]=draw(chr(ch),*spec)
    fb.setupGlyf(glyphs)
    fb.setupHorizontalMetrics(metrics)
    fb.setupHorizontalHeader(ascent=854,descent=-210,lineGap=55)
    fb.setupNameTable({"familyName":font_name,"styleName":"Regular",
        "uniqueFontIdentifier":font_name+" v1.0","fullName":font_name,
        "psName":font_name.replace(" ","")+"-Regular","version":"Version 1.000",
        "designer":"Meridian Bay Type Office","description":"Original display type for Effective Brick"})
    fb.setupOS2(sTypoAscender=854,sTypoDescender=-210,sTypoLineGap=55,
        usWinAscent=854,usWinDescent=210,sxHeight=int(5*spec[1])+spec[3],
        sCapHeight=int(7*spec[1])+spec[3],usWeightClass=400)
    fb.setupPost()
    fb.font.recalcTimestamp=False
    fb.font["head"].created=fb.font["head"].modified=3830000000
    fb.save(ROOT/(font_name.replace(" ","")+".ttf"))
if __name__=="__main__":
    for label,spec in [('Local',(83,98,9,5,101)),('Express',(82,98,38,21,100)),('Terminal',(79,97,62,42,99))]:
        make(label,spec)
