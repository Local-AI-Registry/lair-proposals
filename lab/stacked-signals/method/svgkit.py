import math, html
BLUE='#1F4FE0'; CORAL='#FF5A3C'; INK='#0B1A2E'; SLATE='#556070'; GRID='rgba(11,26,46,.10)'; GRAY='#9AA3B2'
E=html.escape
def curve_panel(title, curve, best1, w=300, h=190, note=''):
    ks=list(curve.keys()); vs=list(curve.values())
    pl,pr,pt,pb=34,12,30,30; W,H=w-pl-pr,h-pt-pb
    xs=lambda k: pl+W*(math.log(k)/math.log(max(ks)))
    lo,hi=-0.3,0.8
    ys=lambda v: pt+H*(hi-max(lo,min(hi,v)))/(hi-lo)
    s=[f'<svg viewBox="0 0 {w} {h}" role="img" aria-label="{E(title)}: out-of-sample fit by number of stacked searches">']
    s.append(f'<text x="{pl}" y="16" font-family="Bricolage Grotesque" font-weight="700" font-size="13" fill="{INK}">{E(title)}</text>')
    for g in [0,0.2,0.4,0.6,0.8]:
        y=ys(g); s.append(f'<line x1="{pl}" x2="{pl+W}" y1="{y:.1f}" y2="{y:.1f}" stroke="{GRID}" stroke-width="{1.5 if g==0 else 1}"/><text x="{pl-6}" y="{y+4:.1f}" text-anchor="end" font-size="10" fill="{SLATE}">{g:.1f}</text>')
    pts=' '.join(f'{xs(k):.1f},{ys(v):.1f}' for k,v in zip(ks,vs))
    s.append(f'<polyline points="{pts}" fill="none" stroke="{BLUE}" stroke-width="2" stroke-linejoin="round"/>')
    for k,v in zip(ks,vs):
        c=CORAL if k==ks[0] else BLUE
        s.append(f'<circle cx="{xs(k):.1f}" cy="{ys(v):.1f}" r="4" fill="{c}" stroke="#fff" stroke-width="2"><title>{k} search{"es" if k>1 else ""} stacked: out-of-sample R² {v:.2f}</title></circle>')
    kb=max(curve,key=curve.get)
    s.append(f'<text x="{xs(ks[0])+7:.1f}" y="{ys(vs[0])+(14 if vs[0]>0.5 else -8):.1f}" font-size="10.5" fill="{INK}">best single {vs[0]:.2f}</text>')
    s.append(f'<text x="{min(xs(kb),pl+W-60):.1f}" y="{ys(curve[kb])-9:.1f}" font-size="10.5" font-weight="700" fill="{INK}">stack {curve[kb]:.2f}</text>')
    for k in [1,5,20,ks[-1]]:
        s.append(f'<text x="{xs(k):.1f}" y="{pt+H+16}" text-anchor="middle" font-size="10" fill="{SLATE}">{k}</text>')
    s.append(f'<text x="{pl+W/2}" y="{h-2}" text-anchor="middle" font-size="10" fill="{SLATE}">searches stacked (log scale)</text></svg>')
    return ''.join(s)

def diverging(pos, neg, w=680, row=22, title='', lneg='LEANS THE OTHER WAY', lpos='PUSHES IT UP'):
    items=[(k,v,'+') for k,v in pos]+[(k,v,'-') for k,v in neg]
    n=max(len(pos),len(neg)); h=n*row+40; mid=w/2; W=w/2-175
    s=[f'<svg viewBox="0 0 {w} {h}" role="img" aria-label="{E(title)}">']
    s.append(f'<text x="{mid-8}" y="14" text-anchor="end" font-size="11" font-weight="700" fill="{CORAL}" font-family="Bricolage Grotesque" letter-spacing=".08em">{lneg}</text>')
    s.append(f'<text x="{mid+8}" y="14" font-size="11" font-weight="700" fill="{BLUE}" font-family="Bricolage Grotesque" letter-spacing=".08em">{lpos}</text>')
    for i,(k,v) in enumerate(pos):
        y=28+i*row; L=W*v/100
        s.append(f'<rect x="{mid+2}" y="{y}" width="{L:.1f}" height="{row-6}" rx="4" fill="{BLUE}"><title>{E(k)}: positive in {v:.0f}% of 100 resamples</title></rect><text x="{mid+L+8:.1f}" y="{y+row-10}" font-size="12.5" fill="{INK}">{E(k)} <tspan fill="{SLATE}">{v:.0f}%</tspan></text>')
    for i,(k,v) in enumerate(neg):
        y=28+i*row; L=W*v/100
        s.append(f'<rect x="{mid-2-L:.1f}" y="{y}" width="{L:.1f}" height="{row-6}" rx="4" fill="{CORAL}"><title>{E(k)}: negative in {v:.0f}% of 100 resamples</title></rect><text x="{mid-L-8:.1f}" y="{y+row-10}" text-anchor="end" font-size="12.5" fill="{INK}"><tspan fill="{SLATE}">{v:.0f}%</tspan> {E(k)}</text>')
    s.append(f'<line x1="{mid}" x2="{mid}" y1="22" y2="{h-6}" stroke="{INK}" stroke-width="1"/></svg>')
    return ''.join(s)

def scatter_films(H, fit, upcoming, w=640, h=380):
    pl,pr,pt,pb=56,20,20,44; W,Hh=w-pl-pr,h-pt-pb
    x0,x1=math.log(5e4),math.log(1e7); y0,y1=math.log(30),math.log(500)
    X=lambda v:pl+W*(math.log(v)-x0)/(x1-x0); Y=lambda v:pt+Hh*(1-(math.log(v)-y0)/(y1-y0))
    s=[f'<svg viewBox="0 0 {w} {h}" role="img" aria-label="Opening weekend against searches the month before release">']
    for g in [50,100,200,400]:
        s.append(f'<line x1="{pl}" x2="{pl+W}" y1="{Y(g):.1f}" y2="{Y(g):.1f}" stroke="{GRID}"/><text x="{pl-8}" y="{Y(g)+4:.1f}" text-anchor="end" font-size="11" fill="{SLATE}">${g}M</text>')
    for g,l in [(1e5,'100K'),(1e6,'1M'),(1e7,'10M')]:
        s.append(f'<text x="{X(g):.1f}" y="{pt+Hh+18}" text-anchor="middle" font-size="11" fill="{SLATE}">{l}</text>')
    s.append(f'<text x="{pl+W/2}" y="{h-4}" text-anchor="middle" font-size="11" fill="{SLATE}">U.S. searches for the title in the month before release (log scale)</text>')
    a,b=fit; xa,xb=6e4,9e6
    s.append(f'<line x1="{X(xa):.1f}" y1="{Y(math.exp(a+b*math.log(xa))):.1f}" x2="{X(xb):.1f}" y2="{Y(math.exp(a+b*math.log(xb))):.1f}" stroke="{GRAY}" stroke-width="2" stroke-dasharray="5 4"/>')
    lab={'Spider-Man: Brand New Day','Barbie','Deadpool & Wolverine','Sinners','Disclosure Day','Beetlejuice Beetlejuice','Superman','Lilo & Stitch'}
    for _,r in H.iterrows():
        s.append(f'<circle cx="{X(max(r.m1,5e4)):.1f}" cy="{Y(r.open):.1f}" r="5" fill="{BLUE}" stroke="#fff" stroke-width="2"><title>{E(r.title)}: ${r.open:.0f}M opening, {r.m1:,.0f} searches the month before</title></circle>')
        if r.title in lab:
            right=X(max(r.m1,5e4))>w*0.62
            s.append(f'<text x="{X(max(r.m1,5e4))+(-8 if right else 8):.1f}" y="{Y(r.open)+4:.1f}" text-anchor="{"end" if right else "start"}" font-size="11" fill="{INK}">{E(r.title)}</text>')
    for t,m1,lo,hi in upcoming:
        x=X(m1); s.append(f'<line x1="{x:.1f}" x2="{x:.1f}" y1="{Y(hi):.1f}" y2="{Y(lo):.1f}" stroke="{CORAL}" stroke-width="6" stroke-linecap="round" opacity=".85"><title>{E(t)}: industry tracking ${lo}M to ${hi}M</title></line><text x="{x+(-10 if x>w*0.6 else 8):.1f}" y="{Y(lo)+(4 if x>w*0.6 else 14):.1f}" text-anchor="{"end" if x>w*0.6 else "start"}" font-size="11" font-weight="700" fill="{CORAL}">{E(t)}: tracking ${lo}M–${hi}M</text>')
    s.append('</svg>'); return ''.join(s)
