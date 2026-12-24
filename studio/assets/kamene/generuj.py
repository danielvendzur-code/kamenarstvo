"""Generate periodic mineral fields. One tile represents 1.65 metres of slab.

Usage: python3 generuj.py [stone ...]   (no arguments bakes the first six stones)
"""
import sys
from pathlib import Path
import numpy as np
from scipy.ndimage import map_coordinates, gaussian_filter, distance_transform_edt
from PIL import Image

OUT = Path(__file__).parent
N = 2048
Y, X = np.indices((N, N), dtype=np.float32) / N
STONES = {
    'absolute-black': ([12,13,14], [35,35,35], 320),
    'impala': ([48,49,49], [121,123,120], 320),
    'tan-brown': ([36,32,31], [130,81,61], 175),
    'aurora': ([65,50,50], [156,99,85], 205),
    'viscont-white': ([194,195,191], [108,111,109], 270),
    'indian-juparana': ([190,158,143], [101,96,98], 240),
    # Second catalogue; each has its own recipe below.
    'star-galaxy': None,
    'blue-pearl': None,
    'multicolor-red': None,
    'paradiso': None,
    'steel-grey': None,
    'imperial-red': None,
    'orion': None,
    'hneda-zrnita': None,
    'vanga-red': None,
    'indian-aurora': None,
    'viscon-zilkovany': None,
    'impala-jemna': None,
    'cervenohneda': None,
    'oranzova-pasova': None,
    'perla-tmava': None,
    'vanga-jemna': None,
    'vizag-modra': None,
    'vlaknita-sivozelena': None,
    'aurora-tmava': None,
    'slonovina-hneda': None,
    'viscont-kresba': None,
    'impala-tmava': None,
    'zelena-chumacova': None,
    'viscont-zrnity': None,
    'fialova-iskrena': None,
    'juparana-vlnita': None,
    'hneda-virova': None,
    'zlata-zrnita': None,
    'siva-vlnena': None,
}
FIRST = list(STONES)[:6]

def noise(rng, rows, cols, y, x):
    lattice = rng.standard_normal((rows, cols)).astype('f')
    return map_coordinates(lattice, [y*rows, x*cols], order=1, mode='grid-wrap')

def fbm(rng, rows, cols, y, x):
    return sum(.5**i * noise(rng, rows*2**i, cols*2**i, y, x) for i in range(5))

def crystals(rng, density, x, y, softness=1.15):
    seeds = np.ones((N,N), dtype=bool)
    seeds[tuple(rng.integers(0,N,(2,density**2)))] = False
    # Padded periodic rim gives the same nearest crystal across both tile edges.
    pad = 96
    nearest = distance_transform_edt(np.pad(seeds,pad,mode='wrap'),return_distances=False,return_indices=True)
    ids = (nearest[:,pad:-pad,pad:-pad]-pad)%N
    values = rng.random((N,N),dtype=np.float32)[tuple(ids)]
    return map_coordinates(gaussian_filter(values,softness,mode='wrap'), [y*N,x*N],order=1,mode='grid-wrap')

def save(name, rgb, rough, quality, corner=(800,800)):
    image = Image.fromarray(rgb.clip(0,255).astype('uint8'))
    image.save(OUT/(name+'.webp'),quality=quality,method=4)
    x, y = corner
    image.crop((x,y,x+200,y+200)).resize((192,192),Image.Resampling.LANCZOS).save(OUT/(name+'-vzorka.webp'),quality=92)
    Image.fromarray(rough.clip(0,255).astype('uint8')).save(OUT/(name+'-drsnost.webp'),quality=55,method=4)

def bake(name, spec, seed):
    rng = np.random.default_rng(seed)
    if name in RECIPES:
        save(name, *RECIPES[name](rng))
        return
    base, inclusion, density = spec
    warp = fbm(rng,3,3,Y,X)
    broad = fbm(rng,8,8,Y,X)
    jitter = noise(rng,256,256,Y,X)
    x = X+.0012*jitter
    y = Y+.0014*noise(rng,232,232,Y,X)
    grain = crystals(rng,density,x,y,.72 if name in ('viscont-white','indian-juparana') else 1.15)
    fine = crystals(rng,density*2,x,y)
    speck = rng.normal(0,1,(N,N)).astype('f')
    if name in ('viscont-white','indian-juparana'):
        # Elongated, broken mineral beds follow deformation in the host rock.
        beds = fbm(rng, 14, 4, Y + X + .09*warp, X)
        bands = np.clip(.42*beds, 0, 1) * np.clip(.52 + .36*broad, 0, 1)
        # Bands change the local abundance of mica, not the outline of a vein.
        mica = np.clip((grain - (.84 - .12*bands))*13, 0, 1)
        quartz = np.clip((.46-grain)*4, 0, 1)
        pink = name == 'indian-juparana'
        feldspar = np.array([207,167,147] if pink else [210,211,207])
        quartz_rgb = np.array([158,151,148] if pink else [167,172,173])
        mica_rgb = np.array([87,78,76] if pink else [71,74,75])
        rgb = feldspar + quartz[...,None]*(quartz_rgb-feldspar)
        rgb += mica[...,None]*(mica_rgb-feldspar)
        rgb += (16*(fine-.5) + 2.5*speck - 18*bands + 4*broad)[...,None]
    else:
        mix = np.clip((grain-.38)*1.42+.16*(fine-.5)+(.28 if name=='aurora' else .09)*broad,0,1)
        variation = (fine-.5)*17 + speck*2 + broad*3
        if name=='absolute-black':
            mix *= .18
            variation *= .19
        rgb = np.array(base) + mix[:,:,None]*(np.array(inclusion)-base) + variation[:,:,None]
    save(name, rgb, 96+30*(fine-.5)+14*(grain-.5)+3*broad,
         90 if name in ('viscont-white','indian-juparana') else 82)

# ---------- Helpers for the second catalogue ----------

def flow(rng, rows, cols, y, x):
    """Smooth periodic fbm (cubic lattice) for folded bands without lattice creases."""
    total = 0
    for i in range(4):
        lattice = rng.standard_normal((rows*2**i, cols*2**i)).astype('f')
        total = total + .5**i * map_coordinates(lattice, [y*rows*2**i, x*cols*2**i], order=3, mode='grid-wrap')
    return total

def cells(rng, density, sampling=(1, 1), pad=128):
    """Periodic Voronoi mosaic: seed coordinates of every pixel's crystal and a boundary mask.
    Unequal sampling stretches the crystals; the larger spacing axis becomes the short one."""
    seeds = np.ones((N,N), dtype=bool)
    seeds[tuple(rng.integers(0,N,(2,density**2)))] = False
    nearest = distance_transform_edt(np.pad(seeds,pad,mode='wrap'),sampling=sampling,
                                     return_distances=False,return_indices=True)
    ids = (nearest[:,pad:-pad,pad:-pad]-pad)%N
    flat = ids[0]*N + ids[1]
    edge = (flat != np.roll(flat,1,0)) | (flat != np.roll(flat,1,1))
    return ids, edge.astype('f')

def per_cell(rng, ids, count=1):
    """Independent random attributes shared by all pixels of a crystal."""
    return [rng.random((N,N),dtype=np.float32)[tuple(ids)] for _ in range(count)]

def at(field, x, y, order=1):
    return map_coordinates(field, [y*N, x*N], order=order, mode='grid-wrap')

def jittered(rng, amount=.0012):
    return X + amount*noise(rng,256,256,Y,X), Y + amount*1.15*noise(rng,232,232,Y,X)

def blend(rgb, weight, colour):
    weight = np.clip(weight, 0, 1)[...,None]
    return rgb*(1-weight) + weight*np.asarray(colour, dtype='f')

def lerp(a, b, t):
    a, b = np.asarray(a,'f'), np.asarray(b,'f')
    return a + np.clip(t,0,1)[...,None]*(b-a)

# ---------- Recipes: each returns (rgb, roughness, webp quality[, swatch corner]) ----------

def star_galaxy(rng):
    # Norite: a near-black pyroxene-plagioclase ground with platy bronzite flakes.
    x, y = jittered(rng, .001)
    broad = fbm(rng,6,6,Y,X)
    ground = crystals(rng,300,x,y,1.0)
    fine = crystals(rng,640,x,y,.8)
    speck = rng.normal(0,1,(N,N)).astype('f')
    rgb = np.array([10,11,12],'f') + ((ground-.5)*7 + (fine-.5)*4 + speck*1.1 + broad*1.2)[...,None]
    # Two flake sizes. Loose clouds raise the abundance without forming clusters.
    cloud = np.clip(.5 + .45*fbm(rng,9,9,Y,X), 0, 1)
    small, _ = cells(rng, 760)
    large, _ = cells(rng, 300)
    s_hit, s_tone = per_cell(rng, small, 2)
    l_hit, l_tone = per_cell(rng, large, 2)
    flake = np.maximum(np.clip((s_hit - (.972 - .024*cloud))*60, 0, 1),
                       np.clip((l_hit - (.9965 - .002*cloud))*400, 0, 1))
    tone = np.where(l_hit > .995, l_tone, s_tone)
    flake = at(gaussian_filter(flake,.55,mode='wrap'), x, y)
    tone = at(tone, x, y, 0)
    bronze = lerp([104,74,42], [204,162,98], tone)
    rgb = blend(rgb, flake, 0) + flake[...,None]*bronze
    rough = 92 + 12*(fine-.5) + 6*(ground-.5) - 46*flake
    return rgb, rough, 86

def at_rgb(rgb, x, y):
    return np.stack([at(rgb[...,c], x, y) for c in range(3)], -1)

def seed_value(field, ids):
    """Sample a field once per crystal so mineral phases change at grain boundaries."""
    return field[ids[0], ids[1]]

def blue_pearl(rng):
    # Larvikite: blocky ternary feldspars, many with a blue-silver schiller, dark mafic
    # minerals in some of the gaps. Some large tablets are recrystallised into smaller grains.
    x, y = jittered(rng, .0011)
    big, big_edge = cells(rng, 56, (1, 1.3), 160)
    small, small_edge = cells(rng, 120)
    split = seed_value(flow(rng,7,7,Y,X), big) < -.35
    ids = np.where(split[None], small, big)
    edge = np.maximum(big_edge, split*small_edge*.4)
    tone, sheen, angle, twin, kind = per_cell(rng, ids, 5)
    rows, cols = np.indices((N,N))
    dy = (rows - ids[0] + N//2) % N - N//2
    dx = (cols - ids[1] + N//2) % N - N//2
    theta = angle*np.pi
    along = dx*np.cos(theta) + dy*np.sin(theta)
    mottle = flow(rng,48,48,Y,X)
    # Schiller drifts across a crystal; polysynthetic twins add fine stripes to some.
    glow = np.clip((sheen - .58)*3.4, 0, 1) * np.clip(.62 + along/58 + .12*mottle, 0, 1)
    stripes = (twin > .55) * (.5 + .5*np.sin(along*2*np.pi/(3.4+3*twin)))
    base = lerp([45,50,58], [74,81,93], tone*.76 + .1*stripes + .16*mottle)
    sheen_rgb = lerp([104,113,126], [98,126,166], np.clip(kind*1.6, 0, 1))
    rgb = lerp(base, sheen_rgb, glow*(.78 + .22*stripes))
    rgb = blend(rgb, (kind > .955)*.8, [30,32,36])
    rgb = at_rgb(rgb, x, y)
    # Mafic fill only in part of the gaps, thickest where three crystals meet.
    gaps = gaussian_filter(edge,.9,mode='wrap')*np.clip(.35 + .9*flow(rng,16,16,Y,X), 0, 1)
    gaps = at(np.clip(gaps*2.2, 0, 1), x, y)
    mafic, _ = cells(rng, 380)
    clot, = per_cell(rng, mafic, 1)
    clot = at(gaussian_filter(np.clip((clot-.972)*40,0,1)*np.clip(gaussian_filter(edge,3,mode='wrap')*4,0,1),.8,mode='wrap'), x, y)
    rgb = blend(rgb, gaps*.16 + clot*.85, [21,23,26])
    rgb += (rng.normal(0,1,(N,N)).astype('f')*1.5 + 2.5*at(mottle,x,y))[...,None]
    fine = crystals(rng,520,x,y,.9)
    rough = 94 + 18*(fine-.5) - 22*at(glow, x, y) + 10*gaps
    return rgb, rough, 80

def multicolor_red(rng):
    # Migmatite: red feldspar-rich melt with biotite schlieren and grey leucosome lenses,
    # folded only gently, built from crystals rather than smooth paint.
    warp = flow(rng,2,3,Y,X)
    v = Y + .05*warp + .016*flow(rng,5,4,Y,X)
    u = X + .06*flow(rng,2,2,Y,X)
    layers = flow(rng,8,2,v,u)
    streaks = flow(rng,24,3,v,u)
    thin = flow(rng,64,5,v,u)
    lens = flow(rng,16,2,v + .01*warp,u)
    x, y = jittered(rng, .0013)
    grains, _ = cells(rng, 300)
    flakes, _ = cells(rng, 700)
    tone, pink = per_cell(rng, grains, 2)
    flake_tone, pepper = per_cell(rng, flakes, 2)
    # Schlieren are clouds of biotite flakes, broken and frayed, not painted stripes.
    dark = seed_value(.75*streaks + .42*layers + .30*thin, flakes) + .55*(pepper-.5) > .76
    grey = (seed_value(lens, grains) + .3*(tone-.5) > 1.06) & ~dark
    shade = np.clip(.5 + .35*flow(rng,6,3,v,u), 0, 1)
    rgb = lerp([86,30,27], [148,60,46], .55*tone + .45*shade)
    rgb = blend(rgb, (pink > .93)*.75, [164,94,82])
    rgb = blend(rgb, ((pepper > .94) & ~grey)*.85, [34,28,27])
    rgb = blend(rgb, grey*1., 0) + grey[...,None]*lerp([108,104,103], [172,166,162], tone)
    rgb = blend(rgb, dark*.9, 0) + (dark*.9)[...,None]*lerp([26,22,21], [84,74,70], flake_tone**1.4)
    rgb = at_rgb(rgb, x, y)
    rgb += rng.normal(0,1,(N,N)).astype('f')[...,None]*2.2
    fine = crystals(rng,460,x,y)
    rough = 96 + 24*(fine-.5) + 10*at(dark*1.,x,y)
    return rgb, rough, 80, (1180, 640)

def paradiso(rng):
    # Paradiso: violet-grey gneiss with undulating lilac and dark plum layers and garnets.
    warp = flow(rng,2,2,Y,X)
    v = Y + .13*warp + .05*flow(rng,4,3,Y,X)
    u = X + .09*flow(rng,3,2,Y,X)
    broad = flow(rng,9,2,v,u)
    streaks = flow(rng,22,3,v,u)
    thin = flow(rng,58,5,v,u)
    x, y = jittered(rng, .0012)
    grains, _ = cells(rng, 330)
    flakes, _ = cells(rng, 720)
    tone, = per_cell(rng, grains, 1)
    flake_tone, = per_cell(rng, flakes, 1)
    # Layers fray at the crystal scale: each grain decides on its own near a layer's edge.
    lilac = seed_value(broad, grains) + .45*(tone-.5) > .68
    plum = (seed_value(.8*streaks - .35*broad + .3*thin, flakes) + .5*(flake_tone-.5) > 1.02) & ~lilac
    pale = (seed_value(thin + .25*broad, grains) + .4*(tone-.5) > 1.32) & ~plum
    rgb = lerp([82,66,78], [126,110,121], .6*tone + .4*np.clip(.5 + .3*broad, 0, 1))
    rgb = blend(rgb, lilac*1., 0) + lilac[...,None]*lerp([128,113,126], [166,152,163], tone)
    rgb = blend(rgb, pale*1., 0) + pale[...,None]*lerp([172,162,171], [196,188,195], tone)
    rgb = blend(rgb, plum*1., 0) + plum[...,None]*lerp([32,26,32], [72,58,68], flake_tone)
    rgb = at_rgb(rgb, x, y)
    # Garnets sit preferentially in the mica-rich layers.
    garnets, _ = cells(rng, 520)
    pick, depth = per_cell(rng, garnets, 2)
    host = np.where(lilac | pale, .25, 1.)
    garnet = np.clip((pick - (1 - .02*host))*90, 0, 1)
    garnet = at(gaussian_filter(garnet,.7,mode='wrap'), x, y)
    rgb = blend(rgb, garnet*.92, 0) + (garnet*.92)[...,None]*lerp([72,24,28], [118,44,46], at(depth,x,y,0))
    rgb += rng.normal(0,1,(N,N)).astype('f')[...,None]*2
    fine = crystals(rng,500,x,y)
    rough = 96 + 24*(fine-.5) - 10*garnet
    return rgb, rough, 80, (900, 300)

def steel_grey(rng):
    # Fine, even grain: grey feldspar crystals with black mafic and white quartz specks.
    x, y = jittered(rng, .0009)
    grains, _ = cells(rng, 560)
    specks, _ = cells(rng, 1100)
    tone, = per_cell(rng, grains, 1)
    kind, shade = per_cell(rng, specks, 2)
    rgb = lerp([62,63,66], [98,99,102], tone + .05*fbm(rng,8,8,Y,X))
    black = (kind > .88)*1.
    white = (kind < .045)*1.
    rgb = blend(rgb, black*.9, 0) + (black*.9)[...,None]*lerp([18,18,20], [40,40,42], shade)
    rgb = blend(rgb, white*.85, 0) + (white*.85)[...,None]*lerp([160,160,157], [204,204,200], shade)
    rgb = at_rgb(rgb, x, y)
    rgb += rng.normal(0,1,(N,N)).astype('f')[...,None]*.9
    fine = crystals(rng,1000,x,y,.75)
    rough = 96 + 26*(fine-.5) + 8*at(black,x,y)
    return rgb, rough, 68

def tan_brown(rng):
    # Charnockite: rounded brown-red orthoclase crystals, 1-2.5 cm, each wrapped in a near-black ground
    # of small pyroxene and biotite grains with a little grey quartz. Paler cores, no cracks between crystals.
    x, y = jittered(rng, .0011)
    big, _ = cells(rng, 92, (1, 1.15), 160)
    tone, kind, shape = per_cell(rng, big, 3)
    rows, cols = np.indices((N,N))
    dy = (rows - big[0] + N//2) % N - N//2
    dx = (cols - big[1] + N//2) % N - N//2
    radius = np.sqrt(dx*dx + dy*dy) / (N/92*.58)
    mottle = flow(rng,44,44,Y,X)
    edge_noise = flow(rng,180,180,Y,X)
    # Each feldspar is an ovoid inside its cell, so the dark ground always separates neighbours.
    feld = ((kind < .66) & (radius < .88 + .22*shape + .10*edge_noise))*1.
    feld = gaussian_filter(feld, .6, mode='wrap')
    core = np.clip(1.05 - radius, 0, 1)
    feldspar = lerp([64,34,25], [124,70,49], .5*tone + .35*core + .15*mottle)
    small, _ = cells(rng, 300)
    s_tone, s_kind = per_cell(rng, small, 2)
    ground = lerp([13,11,10], [36,29,26], s_tone)
    ground = blend(ground, (s_kind > .9)*.8, [58,55,53])
    ground = blend(ground, (s_kind < .06)*.6, [74,44,32])
    rgb = ground*(1-feld[...,None]) + feldspar*feld[...,None]
    rgb = at_rgb(rgb, x, y)
    rgb += (rng.normal(0,1,(N,N)).astype('f')*1.4 + 1.6*at(mottle,x,y))[...,None]
    fine = crystals(rng,600,x,y,.8)
    f = at(feld, x, y)
    rough = 90 + 16*(fine-.5) - 14*f + 8*(1-f)
    return rgb, rough, 84

def mineral_mosaic(rng, density, phases, sampling=(1,1), bands=0, grain_jitter=.0011):
    """Interlocking crystals: each cell takes one mineral phase with its own tone.
    phases: [(share, dark rgb, light rgb)], shares summing to 1. bands: strength of gneissic banding
    that shifts the share of the last (dark) phase across the slab."""
    x, y = jittered(rng, grain_jitter)
    ids, edge = cells(rng, density, sampling, 160)
    tone, kind, angle = per_cell(rng, ids, 3)
    if bands:
        beds = seed_value(flow(rng, 5, 16, Y + .35*X, X), ids)
        kind = np.clip(kind - bands*beds, 0, .9999)
    mottle = flow(rng, 36, 36, Y, X)
    rows, cols = np.indices((N,N))
    dy = (rows - ids[0] + N//2) % N - N//2
    dx = (cols - ids[1] + N//2) % N - N//2
    theta = angle*np.pi*2
    # Light falls across a polished crystal along its cleavage, and its inside is cloudy, never one flat tone.
    across = np.clip((dx*np.cos(theta) + dy*np.sin(theta))/(N/density), -1, 1)
    cloudy = flow(rng, 300, 300, Y, X)
    rgb = np.zeros((N,N,3), 'f'); edges = np.cumsum([p[0] for p in phases]); start = 0
    for (share, dark, light), stop in zip(phases, edges):
        mask = ((kind >= start) & (kind < stop))[...,None]
        rgb += mask * lerp(dark, light, .62*tone + .14*mottle + .16*across + .10*cloudy)
        start = stop
    # Grain boundaries only faintly darker and slightly soft: crystals interlock, they are not tiles.
    rgb = blend(rgb, gaussian_filter(edge, .7, mode='wrap')*.10, [20,20,20])
    rgb = np.stack([gaussian_filter(rgb[...,c], .55, mode='wrap') for c in range(3)], -1)
    rgb = at_rgb(rgb, x, y)
    rgb += (rng.normal(0,1,(N,N)).astype('f')*1.6 + 1.5*at(mottle,x,y))[...,None]
    fine = crystals(rng, 700, x, y, .8)
    # A few cleavage faces polish to bright glints.
    glint = gaussian_filter(np.clip((rng.random((N,N),dtype=np.float32)-.9985)*700, 0, 1), .6, mode='wrap')
    rough = 92 + 18*(fine-.5) - 240*glint
    return rgb, rough

def impala(rng):
    # Norite: grey-green plagioclase laths interlocked with black pyroxene, a fine salt and pepper.
    rgb, rough = mineral_mosaic(rng, 330, [(.58,[44,49,47],[80,86,82]),(.04,[96,101,98],[122,127,122]),(.38,[13,14,14],[34,36,35])], (1,1.3))
    return rgb, rough, 84

def aurora(rng):
    # Red granite: red-brown orthoclase, smoky grey quartz and clots of black biotite.
    rgb, rough = mineral_mosaic(rng, 210, [(.56,[92,46,38],[138,74,60]),(.22,[60,53,51],[94,84,80]),(.22,[16,13,13],[38,30,28])])
    return rgb, rough, 84

def viscont_white(rng):
    # Gneiss: white feldspar and translucent grey quartz, black biotite gathered in faint bands.
    rgb, rough = mineral_mosaic(rng, 290, [(.58,[196,197,193],[222,223,219]),(.30,[146,149,148],[176,179,178]),(.12,[40,42,43],[78,80,80])], (1,1.6), bands=.10)
    return rgb, rough, 88

def indian_juparana(rng):
    # Pink-beige migmatite: pink feldspar, grey quartz, black mica in loose bands.
    rgb, rough = mineral_mosaic(rng, 280, [(.56,[190,148,128],[220,180,160]),(.30,[136,128,126],[168,160,158]),(.14,[52,44,44],[86,74,72])], (1,1.6), bands=.12)
    return rgb, rough, 88

def imperial_red(rng):
    # Imperial Red: an even, fine-grained red granite; red feldspar with little quartz and sparse black mica.
    rgb, rough = mineral_mosaic(rng, 320, [(.80,[92,28,22],[128,46,36]),(.12,[78,44,40],[104,64,58]),(.08,[20,12,11],[42,24,20])])
    return rgb, rough, 84

def orion(rng):
    # Orion: blue-grey gneiss; thin dark biotite veins and pale quartz lenses run densely up the slab,
    # wavering a little, with a faint lilac cast.
    u = X + .025*flow(rng,2,2,Y,X) + .006*flow(rng,14,4,Y,X)
    v = Y + .02*flow(rng,2,3,Y,X)
    broad = flow(rng,3,8,v,u)
    veins = flow(rng,3,34,v,u)
    thin = flow(rng,6,70,v,u)
    hair = flow(rng,9,130,v,u)
    x, y = jittered(rng, .0010)
    grains, _ = cells(rng, 420)
    flakes, _ = cells(rng, 1400)
    tone, = per_cell(rng, grains, 1)
    flake_tone, = per_cell(rng, flakes, 1)
    # Veins are the zero lines of the flow fields: thin, wavering and splitting as in the cut slab.
    dark = seed_value(np.minimum(np.minimum(np.abs(veins)/.25, np.abs(thin)/.19), np.abs(hair)/.16), flakes) + .35*(flake_tone-.5) < .55
    lens = flow(rng,16,30,v,u)
    pale = (seed_value(.8*lens + .3*broad, grains) + .4*(tone-.5) > .85) & ~dark
    rgb = lerp([112,110,117], [150,148,155], .6*tone + .4*np.clip(.5 + .3*broad, 0, 1))
    rgb = blend(rgb, pale*.8, 0) + (pale*.8)[...,None]*lerp([162,161,167], [194,193,198], tone)
    rgb = blend(rgb, dark*1., 0) + dark[...,None]*lerp([36,36,42], [70,69,76], flake_tone)
    rgb = at_rgb(rgb, x, y)
    rgb += rng.normal(0,1,(N,N)).astype('f')[...,None]*2
    fine = crystals(rng,500,x,y)
    rough = 96 + 24*(fine-.5)
    return rgb, rough, 62, (300, 1200)

def hneda_zrnita(rng):
    # Yellow-brown speckled granite: tan and pinkish feldspar, smoky grey quartz, a fine pepper of black mica.
    rgb, rough = mineral_mosaic(rng, 340, [(.46,[132,112,82],[172,150,112]),(.20,[146,108,90],[178,138,116]),(.18,[104,100,94],[138,134,126]),(.16,[26,23,20],[58,50,42])])
    return rgb, rough, 86

def vanga_red(rng):
    # Vanga: orange-red microcline packed tightly, smoky quartz and short black mica streaks that all lie one way.
    x, y = jittered(rng, .0010)
    # A larger row spacing keeps every crystal low and long: the grain runs level, without reading as bands.
    ids, edge = cells(rng, 330, (2.3, 1), 160)
    fine_ids, _ = cells(rng, 620, (2.0, 1))
    tone, kind = per_cell(rng, ids, 2)
    f_tone, f_kind = per_cell(rng, fine_ids, 2)
    drift = flow(rng, 26, 7, Y + .03*X, X)
    rgb = lerp([116,42,29], [178,78,54], .7*tone + .3*f_tone + .07*drift)
    quartz = (kind > .80)*1.
    rgb = blend(rgb, quartz*.75, 0) + (quartz*.75)[...,None]*lerp([88,54,48], [128,88,78], f_tone)
    mica = np.clip((f_kind - (.86 - .035*seed_value(drift, fine_ids)))*30, 0, 1)
    clot = np.clip((.062 + .018*seed_value(drift, ids) - kind)*60, 0, 1)
    dark = gaussian_filter(np.maximum(mica*.8, clot*.9), .6, mode='wrap')
    rgb = blend(rgb, dark, 0) + dark[...,None]*lerp([28,17,17], [66,36,33], f_tone)
    rgb = blend(rgb, gaussian_filter(edge, .7, mode='wrap')*.12, [40,16,12])
    rgb = at_rgb(rgb, x, y) + rng.normal(0,1,(N,N)).astype('f')[...,None]*1.8
    return rgb, 94 + 20*(crystals(rng,700,x,y,.8)-.5), 82

def indian_aurora(rng):
    # Indian Aurora: a speckled grey-rose ground with soft smears of salmon and slate blue, and few thin dark veins.
    warp = flow(rng,2,2,Y,X)
    v = Y + .045*warp + .012*flow(rng,5,4,Y,X)
    u = X + .05*flow(rng,2,2,Y,X)
    warm, wisps = flow(rng,13,3,v,u), flow(rng,38,7,v,u)
    cool, cool_wisps = flow(rng,14,3,v,u), flow(rng,42,8,v,u)
    vein = np.abs(flow(rng,7,2,v,u) + .10*flow(rng,40,14,v,u))
    present = np.clip(flow(rng,4,3,Y,X)-.35, 0, 1)
    x, y = jittered(rng, .0012)
    ids, _ = cells(rng, 460, (1.35, 1))
    fine_ids, _ = cells(rng, 860, (1.25, 1))
    tone, = per_cell(rng, ids, 1)
    f_tone, f_kind = per_cell(rng, fine_ids, 2)
    rgb = lerp([110,97,101], [159,143,147], tone)
    # Colour soaks in gradually; single crystals decide where it ends, so no smear has a drawn outline.
    salmon = np.clip((seed_value(.55*warm + .60*wisps, ids) + .9*(tone-.5) + .05)/1.7, 0, 1)*.80
    rgb = blend(rgb, salmon, 0) + salmon[...,None]*lerp([138,88,82], [181,130,122], f_tone)
    slate = np.clip((seed_value(.55*cool + .60*cool_wisps - .25*warm, ids) + .9*(tone-.5) - .10)/1.4, 0, 1)*(1-.7*salmon)*.78
    rgb = blend(rgb, slate, 0) + slate[...,None]*lerp([88,92,102], [136,140,149], f_tone)
    dark = np.clip(1-vein/.045, 0, 1)*present*(.45+.55*tone)
    rgb = blend(rgb, dark*.55, [70,68,78])
    mica = np.clip((f_kind - .925)*22, 0, 1)*(1-.4*salmon)
    rgb = blend(rgb, mica*.62, 0) + (mica*.62)[...,None]*lerp([58,52,54], [96,86,87], f_tone)
    quartz = np.clip((.045 - f_kind)*30, 0, 1)
    rgb = blend(rgb, quartz*.35, [198,188,184])
    rgb = np.stack([gaussian_filter(rgb[...,c], .6, mode='wrap') for c in range(3)], -1)
    rgb = at_rgb(rgb, x, y) + rng.normal(0,1,(N,N)).astype('f')[...,None]*1.8
    return rgb, 94 + 20*(crystals(rng,650,x,y,.8)-.5), 82, (700, 700)

def perla_tmava(rng):
    # Near-black larvikite: broken charcoal grain with scattered pale silver-blue flashes of feldspar.
    u=X+.0015*flow(rng,60,60,Y,X); v=Y+.0015*flow(rng,60,60,Y,X)
    coarse=crystals(rng,95,u,v,.95); mid=crystals(rng,210,u,v,.95); fine=crystals(rng,520,X,Y,.8); drift=flow(rng,9,9,Y,X)
    rgb=np.broadcast_to(np.array([30,33,35],'f'),(N,N,3)).copy()
    rgb+=(74*np.clip(mid-.38,0,1)**1.2+52*(fine-.48))[...,None]
    flake=np.clip((coarse-(.78-.06*drift))*7,0,1)*(.35+.65*fine)*(.5+.5*mid)
    rgb=blend(rgb,flake*.60,[128,134,140])
    spark=np.clip((mid-.975)*40,0,1)*(.4+.6*fine); rgb=blend(rgb,spark*.8,[186,190,194])
    return rgb, 92+16*(fine-.5), 82, (700, 700)

def oranzova_pasova(rng):
    # Beige-grey gneissic granite that turns orange grain by grain: no colour field has an edge, only the share of
    # orange feldspar among the grey grains drifts. Black mica peppers all of it and gathers in broken flecks.
    v=Y+.035*flow(rng,2,2,Y,X)+.010*flow(rng,6,5,Y,X); u=X+.03*flow(rng,2,2,Y,X)
    grain=crystals(rng,400,X,Y,.55); pick=crystals(rng,470,X,Y,.5); fine=crystals(rng,760,X,Y,.45); pepper=crystals(rng,620,u,v,.5)
    swath=.62*flow(rng,6,3,v,u)+.55*flow(rng,14,6,v,u)+.18*flow(rng,40,16,v,u)
    share=1/(1+np.exp(-1.35*(swath+.10)))
    own=np.clip((share-pick)*3+.5,0,1); warm=.52*share+.48*own*(.35+.65*share)
    rgb=lerp([142,126,108],[164,122,88],warm*1.25); rgb=blend(rgb,np.clip((warm-.55)*1.9,0,1)*.6,[172,100,64])
    vein=flow(rng,7,2,v,u); line=np.exp(-(vein/.045)**2)*np.clip(flow(rng,5,5,Y,X)+.1,0,1); rgb=blend(rgb,line*.22,[184,92,72])
    rgb*=(.80+.26*grain+.18*fine)[...,None]
    pale=np.clip((fine-.86)*9,0,1)*np.clip((grain-.3)*2,0,1); rgb=blend(rgb,pale*.38,[208,186,156])
    drift=flow(rng,9,4,v,u); rgb=blend(rgb,np.clip((pepper-(.77-.05*drift))*9,0,1)*.62,[62,52,42])
    fleck=np.clip((crystals(rng,190,u,v,.6)-.70)*5,0,1)*np.clip((drift-1.25)*1.5,0,1)*np.clip((pepper-.25)*3,0,1)
    rgb=blend(rgb,fleck*.85,[38,35,31])
    return rgb, 94+18*(grain-.5), 84, (700, 700)

def viscon_zilkovany(rng):
    # Cool white gneissic granite: a fine even grain, faint level clouding and scattered short dark mica
    # streaks, thin and broken, all running one way.
    warp=.012*fbm(rng,3,3,Y,X); y,x=Y+warp,X+.5*warp
    grain=crystals(rng,520,X,Y,.7); fine=crystals(rng,900,X,Y,.6)
    cloud=gaussian_filter(rng.standard_normal((N,N)).astype('f'),(16,120),mode='wrap'); cloud/=cloud.std()
    rgb=np.array([178,192,208],'f')+(26*(grain-.5)+14*(fine-.5)+6*cloud)[...,None]
    mica=np.clip((grain-.93)*12,0,1)*.45
    rgb+=mica[...,None]*(np.array([104,110,116])-rgb)
    def streaks(thin,length,level,sharp):
        f=gaussian_filter(rng.standard_normal((N,N)).astype('f'),(thin,length),mode='wrap'); f/=f.std()
        f=map_coordinates(f,[(y%1)*N,(x%1)*N],order=1,mode='grid-wrap')
        # Streaks gather in loose swarms rather than covering the slab evenly.
        swarm=gaussian_filter(rng.standard_normal((N,N)).astype('f'),(70,150),mode='wrap'); swarm/=swarm.std()
        return np.clip((f-level+.55*swarm)*sharp,0,1)
    dark=np.maximum(streaks(2.4,50,2.25,1.1),.8*streaks(3.8,95,2.6,1.0))*(.55+.45*grain)
    soft=streaks(7,130,1.5,.55)
    rgb+=(.22*soft)[...,None]*(np.array([142,152,163])-rgb)
    rgb+=(.66*dark)[...,None]*(np.array([72,79,90])-rgb)
    return rgb, 94 + 20*(grain-.5), 82, (700, 700)

def impala_jemna(rng):
    # Impala of the fine, neutral kind: even blue-grey plagioclase and black pyroxene, two to three millimetres.
    rgb, rough = mineral_mosaic(rng, 540, [(.60,[62,65,69],[98,102,107]),(.06,[112,116,121],[140,144,149]),(.34,[24,25,28],[48,50,54])], (1,1.25), grain_jitter=.0009)
    return rgb, rough, 74

def vanga_jemna(rng):
    # Vanga of the fine kind seen on finished graves: salmon and orange feldspar two to three millimetres across,
    # smoky violet-grey quartz and evenly peppered black mica. No large dark clots, so a slab reads calm and warm.
    rgb, rough = mineral_mosaic(rng, 560, [(.55,[146,76,50],[186,110,76]),(.10,[176,124,96],[200,150,122]),(.16,[108,78,70],[140,106,94]),(.19,[34,27,28],[72,52,48])], (1,1.35), grain_jitter=.0010)
    return rgb, rough, 80

def vizag_modra(rng):
    # Vizag Blue: steel grey, slightly blue ground in soft swirling clouds; short dark mica dashes one to three
    # millimetres long follow the swirl, and paler feldspar threads run between them.
    wy=.036*fbm(rng,3,2,Y,X)+.007*fbm(rng,8,5,Y,X); wx=.016*fbm(rng,2,3,Y,X)
    v,u=Y+wy,X+wx
    def field(thin,length):
        f=gaussian_filter(rng.standard_normal((N,N)).astype('f'),(thin,length),mode='wrap'); f/=f.std()
        return map_coordinates(f,[(v%1)*N,(u%1)*N],order=1,mode='grid-wrap')
    cloud=.75*field(30,95)+.55*field(11,34); thread=field(1.5,7.5); fleck=field(1.45,3.4); fine=field(.75,1.1)
    grain=crystals(rng,820,X,Y,.6)-.5; pick=crystals(rng,640,X,Y,.5)-.5
    rgb=lerp([72,73,76],[128,130,132],np.clip(.46+.13*cloud+.13*thread+.08*fine+.55*grain,0,1))
    pale=np.clip((thread+.5*cloud+.35*fine-1.0)*.8,0,1); rgb=blend(rgb,pale*.38,[156,158,159])
    dark=np.clip((.8*fleck-.40*cloud+.2*fine+1.5*pick-.62)*1.5,0,1); rgb=blend(rgb,dark*.80,[35,36,40])
    return rgb+rng.normal(0,1,(N,N)).astype('f')[...,None]*2, 94+9*np.clip(fine,-2,2), 80

def vlaknita_sivozelena(rng):
    # A dark green-grey gneissic granite sawn along its grain: long straight parallel fibres, pale grey and faintly
    # brown threads broken into grains, wide darker bands between them.
    v=Y+.004*fbm(rng,3,2,Y,X)
    def field(thin,length):
        f=gaussian_filter(rng.standard_normal((N,N)).astype('f'),(thin,length),mode='wrap'); f/=f.std()
        return map_coordinates(f,[(v%1)*N,X*N],order=1,mode='grid-wrap')
    band=.7*field(26,420)+.6*field(8,260); thread=field(1.1,80); dash=field(.9,8); warm=field(20,300)
    grain=crystals(rng,760,X,Y,.6)-.5
    rgb=lerp([40,45,43],[88,94,89],np.clip(.42+.15*band+.10*thread+.10*dash+.6*grain,0,1))
    rgb=blend(rgb,np.clip(warm*.6-.35,0,1)*.36,[86,78,66])
    pale=np.clip((.6*thread+.6*dash+.35*band+1.3*grain-1.0)*.8,0,1); rgb=blend(rgb,pale*.42,[136,138,130])
    dark=np.clip((-.5*band-.6*dash-.9*grain-.9)*1.1,0,1); rgb=blend(rgb,dark*.6,[20,23,23])
    return rgb+rng.normal(0,1,(N,N)).astype('f')[...,None]*1.5, 94+18*grain, 80

def aurora_tmava(rng):
    # Indian Aurora of the dark kind: fine black and charcoal grain through which rust-red feldspar drifts in
    # crooked wisps and folded bands, dense in places and gone in others; no large single crystals.
    wy=.045*fbm(rng,3,3,Y,X)+.022*fbm(rng,8,6,Y,X); wx=.040*fbm(rng,3,3,Y,X)+.014*fbm(rng,8,8,Y,X)
    v,u=Y+wy,X+wx
    def field(thin,length):
        f=gaussian_filter(rng.standard_normal((N,N)).astype('f'),(thin,length),mode='wrap'); f/=f.std()
        return map_coordinates(f,[(v%1)*N,(u%1)*N],order=1,mode='grid-wrap')
    grain=crystals(rng,760,X,Y,.6)-.5; pick=crystals(rng,620,X,Y,.5)-.5; fine=field(1.2,3)
    # Rust never runs as clean lines: broad clouds are eaten into by black grain, and short crooked wisps link them.
    wisp=field(8,34); fold=field(34,80); thread=field(4,16); gap=field(6,60)
    rgb=lerp([15,15,17],[56,54,55],np.clip(.42+.8*grain+.10*thread+.08*fine,0,1))
    rust=np.clip((.55*wisp+.70*fold+.38*thread-.30*gap-.34)*.50,0,1)
    rust=np.clip(rust*(.80+3.4*pick+.25*fine),0,1)
    rgb=blend(rgb,rust*.88,0)+(rust*.88)[...,None]*lerp([66,40,35],[132,82,67],np.clip(.5+.9*grain+.1*fine,0,1))
    lone=np.clip((pick-.36)*8,0,1)*np.clip(.55+.4*fold,0,1); rgb=blend(rgb,lone*.5,[104,60,48])
    return rgb+rng.normal(0,1,(N,N)).astype('f')[...,None]*1.5, 94+16*grain, 80

def cervenohneda(rng):
    # An even brown-red granite: wine-brown feldspar, a few paler pink grains, fine black mica.
    rgb, rough = mineral_mosaic(rng, 470, [(.62,[88,46,42],[124,70,63]),(.12,[128,84,76],[160,112,101]),(.10,[140,80,54],[176,108,74]),(.16,[36,22,22],[66,40,38])], (1,1.2), grain_jitter=.0010)
    return rgb, rough, 78

def slonovina_hneda(rng):
    # Ivory Brown: cream fine-grained feldspar drawn along one direction, with warm apricot clouds, thin
    # brown threads and scattered garnet specks. Threads gather into a few longer streaks, never into bands.
    wy=.009*fbm(rng,3,3,Y,X)+.003*fbm(rng,9,7,Y,X); v,u=Y+wy,X
    def field(thin,length):
        f=gaussian_filter(rng.standard_normal((N,N)).astype('f'),(thin,length),mode='wrap'); f/=f.std()
        return map_coordinates(f,[(v%1)*N,(u%1)*N],order=1,mode='grid-wrap')
    grain=crystals(rng,560,X,Y,.7)-.5; pick=crystals(rng,430,X,Y,.5)-.5; fine=field(1.1,3)
    cloud=field(46,120); soft=field(9,60); thread=field(2.0,26); streak=field(5,70)
    rgb=lerp([160,148,131],[205,194,176],np.clip(.55+.85*grain+.16*soft+.07*fine,0,1))
    warm=np.clip(.30*cloud+.22*soft-.10,0,1); rgb=blend(rgb,warm*.55,[184,148,116])
    brown=np.clip((.75*thread+.55*streak+.30*cloud-.62)*.62,0,1)*np.clip(.72+2.4*pick,0,1)
    rgb=blend(rgb,brown*.74,[108,74,56])
    speck=np.clip((pick-.41)*11,0,1)*np.clip(.55+.5*streak,0,1); rgb=blend(rgb,speck*.7,[84,50,46])
    ash=np.clip((-pick-.40)*9,0,1)*np.clip(.4-.4*cloud,0,1); rgb=blend(rgb,ash*.5,[128,124,120])
    return rgb+rng.normal(0,1,(N,N)).astype('f')[...,None]*1.4, 92+15*grain, 82

def viscont_kresba(rng):
    # Viscont White with drawing: light grey fine grain, veils of darker mica, and narrow charcoal folds
    # that wander, fork and fade; most of the slab stays calm.
    wy=.055*fbm(rng,2,3,Y,X)+.020*fbm(rng,7,6,Y,X)+.006*fbm(rng,20,20,Y,X); wx=.03*fbm(rng,3,3,Y,X)
    v,u=Y+wy,X+wx
    def field(thin,length):
        f=gaussian_filter(rng.standard_normal((N,N)).astype('f'),(thin,length),mode='wrap'); f/=f.std()
        return map_coordinates(f,[(v%1)*N,(u%1)*N],order=1,mode='grid-wrap')
    grain=crystals(rng,640,X,Y,.65)-.5; mica=crystals(rng,560,X,Y,.5)-.5; fine=field(1.1,3)
    veil=field(24,130); band=field(9,75); fold=field(34,210); where=field(70,190)
    rgb=lerp([150,152,153],[210,211,210],np.clip(.58+.8*grain+.07*fine-.10*band,0,1))
    dark=np.clip(.20+.34*veil+.30*band,0,1)*np.clip((mica+.16)*3.2,0,1); rgb=blend(rgb,dark*.62,[84,87,90])
    line=np.exp(-(fold/.055)**2)*np.clip(.35+.75*where,0,1); halo=np.exp(-(fold/.24)**2)*np.clip(.2+.7*where,0,1)
    rgb=blend(rgb,np.clip(halo*(.38+1.1*mica),0,1)*.6,[96,99,102]); rgb=blend(rgb,np.clip(line*(.8+.9*mica),0,1)*.72,[56,58,62])
    return rgb+rng.normal(0,1,(N,N)).astype('f')[...,None]*1.4, 92+15*grain, 82

def impala_tmava(rng):
    # Impala Dark as sawn for finished graves: charcoal ground, evenly peppered with pale and brownish feldspar two to
    # three millimetres across and black pyroxene. Every crystal is drawn on its own, so no clouds appear from afar.
    a=crystals(rng,470,X,Y,.45); b=crystals(rng,620,X,Y,.45); c=crystals(rng,520,X,Y,.4); d=crystals(rng,900,X,Y,.5)
    rgb=lerp([52,53,51],[104,104,99],np.clip(.62*a+.38*b,0,1))
    rgb=blend(rgb,np.clip((.26-c)*9,0,1)*.80,[30,30,30])
    rgb=blend(rgb,np.clip((c-.80)*9,0,1)*.62,[150,150,143])
    rgb=blend(rgb,np.clip((b-.88)*12,0,1)*.75,[136,112,84])
    rgb=blend(rgb,np.clip((d-.965)*40,0,1)*.85,[206,206,198])
    return rgb+rng.normal(0,1,(N,N)).astype('f')[...,None]*2, 80+10*(a-.5), 76

def zelena_chumacova(rng):
    # Verde-type granite: pale grey-green flakes a few centimetres long, divided by a dark branching web of mica.
    wy=.030*fbm(rng,4,4,Y,X)+.010*fbm(rng,14,12,Y,X)+.004*fbm(rng,40,36,Y,X); wx=.030*fbm(rng,4,5,Y,X)+.010*fbm(rng,13,14,Y,X)
    v,u=Y+wy,X+wx
    def field(thin,length):
        f=gaussian_filter(rng.standard_normal((N,N)).astype('f'),(thin,length),mode='wrap'); f/=f.std()
        return map_coordinates(f,[(v%1)*N,(u%1)*N],order=1,mode='grid-wrap')
    cloud=field(16,34); web=field(9,20); web2=field(5,11); fine=field(1.2,2.6); grain=crystals(rng,760,X,Y,.6)-.5; mica=crystals(rng,520,X,Y,.5)-.5
    rgb=lerp([92,101,98],[146,155,150],np.clip(.5+.16*cloud+.10*fine+.55*grain,0,1))
    veins=np.exp(-(web/.20)**2)*np.clip(.55-.35*cloud,0,1)+.7*np.exp(-(web2/.17)**2)*np.clip(.35-.45*cloud,0,1)
    rgb=blend(rgb,np.clip(veins*(.9+1.1*mica),0,1)*.88,[34,40,40])
    rgb=blend(rgb,np.clip((mica-.27)*7,0,1)*.7,[44,50,50]); rgb=blend(rgb,np.clip((grain-.40)*9,0,1)*.45,[176,184,178])
    return rgb+rng.normal(0,1,(N,N)).astype('f')[...,None]*2, 92+10*np.clip(fine,-2,2), 80

def viscont_zrnity(rng):
    # Viscont White of small parts: light ground, evenly scattered grey and black mica grains two to four millimetres
    # across that gather in soft short drifts; no continuous fold.
    wy=.030*fbm(rng,3,3,Y,X); v=Y+wy
    f=gaussian_filter(rng.standard_normal((N,N)).astype('f'),(14,60),mode='wrap'); f/=f.std(); drift=map_coordinates(f,[(v%1)*N,X*N],order=1,mode='grid-wrap')
    grain=crystals(rng,600,X,Y,.6)-.5; a=crystals(rng,430,X,Y,.45); b=crystals(rng,560,X,Y,.45)
    rgb=lerp([176,178,178],[216,217,215],np.clip(.55+.8*grain,0,1))
    rgb=blend(rgb,np.clip((a-.70+.09*drift)*8,0,1)*.62,[118,121,124]); rgb=blend(rgb,np.clip((b-.84+.07*drift)*9,0,1)*.85,[46,48,52])
    return rgb+rng.normal(0,1,(N,N)).astype('f')[...,None]*1.4, 92+15*grain, 82

def juparana_vlnita(rng):
    # Juparana with folded layers: long thin beds of violet brown, dusty rose and grey green, black mica
    # lines between them, and a few ochre feldspar lenses that follow the same folds.
    wy=.045*fbm(rng,2,2,Y,X)+.011*fbm(rng,6,4,Y,X)+.004*fbm(rng,18,12,Y,X); wx=.03*fbm(rng,3,3,Y,X)
    v,u=Y+wy,X+wx
    def field(thin,length):
        f=gaussian_filter(rng.standard_normal((N,N)).astype('f'),(thin,length),mode='wrap'); f/=f.std()
        return map_coordinates(f,[(v%1)*N,(u%1)*N],order=1,mode='grid-wrap')
    grain=crystals(rng,640,X,Y,.6)-.5; mica=crystals(rng,520,X,Y,.5)-.5
    bed=field(17,300); layer=field(4.2,210); thread=field(1.7,120); hair=field(1.0,50); where=field(60,200)
    rgb=lerp([50,41,46],[104,87,87],np.clip(.42+.17*layer+.15*thread+.45*grain,0,1))
    rgb=blend(rgb,np.clip(.55*bed+.35*layer-.12,0,1)*.45,[108,72,68])
    rgb=blend(rgb,np.clip(-.50*bed+.40*thread-.18,0,1)*.42,[98,102,95])
    rgb=blend(rgb,np.clip(.80*thread+.45*hair-1.05,0,1)*.50,[148,136,128])
    lens=np.clip((.75*where+.55*bed+.25*layer-1.42)*1.7,0,1)*np.clip(.75+.9*grain,0,1)
    rgb=blend(rgb,lens*.80,[162,112,78])
    line=np.clip((-.70*thread-.55*hair-.72)*1.25,0,1)*np.clip(.8+.9*mica,0,1); rgb=blend(rgb,line*.70,[26,23,27])
    return rgb+rng.normal(0,1,(N,N)).astype('f')[...,None]*1.6+12*grain[...,None], 92+15*grain, 84

def fialova_iskrena(rng):
    # Bahama with a violet cast: even short flecks along the grain and now and then a long pale quartz thread.
    wy=.012*fbm(rng,3,2,Y,X); v=Y+wy
    def field(thin,length):
        f=gaussian_filter(rng.standard_normal((N,N)).astype('f'),(thin,length),mode='wrap'); f/=f.std()
        return map_coordinates(f,[(v%1)*N,X*N],order=1,mode='grid-wrap')
    fleck=field(1.7,4.2); fine=field(.9,1.6); band=field(10,190); thread=field(3.0,520); grain=crystals(rng,700,X,Y,.55)-.5; pick=crystals(rng,520,X,Y,.5)-.5
    rgb=lerp([72,72,88],[142,145,166],np.clip(.47+.15*fleck+.07*band+.08*fine+.45*grain,0,1))
    rgb=blend(rgb,np.clip((.8*fleck+pick-.95)*1.6,0,1)*.7,[176,178,192]); rgb=blend(rgb,np.clip((-.8*fleck+1.3*pick-.75)*1.6,0,1)*.8,[40,38,48])
    rgb=blend(rgb,np.clip((thread-1.9)*1.8,0,1)*.55,[178,182,196])
    return rgb+rng.normal(0,1,(N,N)).astype('f')[...,None]*2, 94+9*np.clip(fine,-2,2), 80

def _tahy(rng,v,u):
    # Drawn field: noise stretched along the bed and read through a warped coordinate.
    def field(thin,length):
        f=gaussian_filter(rng.standard_normal((N,N)).astype('f'),(thin,length),mode='wrap'); f/=f.std()
        return map_coordinates(f,[(v%1)*N,(u%1)*N],order=1,mode='grid-wrap')
    return field

def hneda_virova(rng):
    # Black gneiss folded into salmon-brown granite: rounded black eyes and tongues, thin pink threads that
    # wrap around them, every edge broken up by the crystals.
    wy=.10*fbm(rng,3,3,Y,X)+.035*fbm(rng,7,7,Y,X)+.010*fbm(rng,18,18,Y,X); wx=.09*fbm(rng,3,3,Y,X)+.03*fbm(rng,8,8,Y,X)
    field=_tahy(rng,Y+wy,X+wx)
    grain=crystals(rng,620,X,Y,.6)-.5; pick=crystals(rng,480,X,Y,.5)-.5
    bed=field(34,95); band=field(12,130); thread=field(4,95); hair=field(1.6,60)
    mix=.78*bed+.42*band+.34*thread+.16*hair+1.5*pick
    rgb=lerp([24,23,27],[50,45,48],np.clip(.35+.9*grain+.10*hair,0,1))
    pink=np.clip((mix-.02)*1.5,0,1)
    rgb=blend(rgb,pink*.95,lerp([98,64,54],[176,126,106],np.clip(.42+1.0*grain+.12*thread,0,1)))
    rgb=blend(rgb,np.clip((.8*thread+.5*hair+.9*pick-1.25)*1.3,0,1)*.6,[178,140,122])
    rgb=blend(rgb,np.clip((-.8*thread-.5*hair-.95)*1.3,0,1)*.7,[30,28,32])
    return rgb+rng.normal(0,1,(N,N)).astype('f')[...,None]*1.8, 92+15*grain, 84

def zlata_zrnita(rng):
    # Kashmir Gold: cream grain with grey quartz, golden rust that settles between the crystals and gathers
    # into soft clouds, and small garnet specks.
    wy=.03*fbm(rng,3,3,Y,X)+.01*fbm(rng,9,9,Y,X); field=_tahy(rng,Y+wy,X)
    grain=crystals(rng,520,X,Y,.6)-.5; pick=crystals(rng,400,X,Y,.5)-.5; fine=crystals(rng,820,X,Y,.6)-.5
    cloud=field(40,85); soft=field(11,34); fleck=field(2.2,4.5)
    rgb=lerp([186,170,138],[240,230,206],np.clip(.58+.8*grain+.35*fine,0,1))
    rgb=blend(rgb,np.clip((.9*pick-.16*cloud-.14)*2.6,0,1)*.62,[176,172,162])
    gold=np.clip(.26+.24*cloud+.20*soft+.24*fleck+.55*fine,0,1); rgb=blend(rgb,gold*.62,[206,158,84])
    rust=np.clip((.42*cloud+.34*soft+.62*fleck+.9*fine-1.15)*1.3,0,1); rgb=blend(rgb,rust*.66,[156,100,44])
    rgb=blend(rgb,np.clip((pick+.18*fleck-.55)*6,0,1)*.62,[96,72,56])
    return rgb+rng.normal(0,1,(N,N)).astype('f')[...,None]*1.6, 92+15*grain, 82

def siva_vlnena(rng):
    # Grey gneiss of short folded fibres: pale quartz strokes and black mica strokes lie side by side, the
    # folds tighten and loosen, a few white seams run through.
    wy=.026*fbm(rng,3,2,Y,X)+.009*fbm(rng,8,5,Y,X)+.0035*fbm(rng,22,14,Y,X); wx=.03*fbm(rng,4,4,Y,X)
    field=_tahy(rng,Y+wy,X+wx)
    grain=crystals(rng,640,X,Y,.6)-.5; pick=crystals(rng,520,X,Y,.5)-.5
    stroke=field(1.7,6); layer=field(4.5,60); bed=field(22,150); seam=field(2.6,80)
    t=np.clip(.44+.17*stroke+.08*layer+.05*bed+.75*grain,0,1)
    rgb=lerp([44,49,55],[176,183,188],t)
    rgb=blend(rgb,np.clip((-.8*stroke-.45*layer+.9*pick-.85)*1.4,0,1)*.7,[28,31,36])
    rgb=blend(rgb,np.clip((.9*seam+.35*stroke+.6*pick-1.75)*1.5,0,1)*.7,[208,212,214])
    return rgb+rng.normal(0,1,(N,N)).astype('f')[...,None]*1.6, 92+15*grain, 84

RECIPES = {
    'zelena-chumacova': zelena_chumacova,
    'juparana-vlnita': juparana_vlnita,
    'hneda-virova': hneda_virova,
    'zlata-zrnita': zlata_zrnita,
    'siva-vlnena': siva_vlnena,
    'viscont-zrnity': viscont_zrnity,
    'fialova-iskrena': fialova_iskrena,
    'impala-tmava': impala_tmava,
    'slonovina-hneda': slonovina_hneda,
    'viscont-kresba': viscont_kresba,
    'vanga-red': vanga_red,
    'indian-aurora': indian_aurora,
    'viscon-zilkovany': viscon_zilkovany,
    'oranzova-pasova': oranzova_pasova,
    'perla-tmava': perla_tmava,
    'impala-jemna': impala_jemna,
    'cervenohneda': cervenohneda,
    'vanga-jemna': vanga_jemna,
    'vizag-modra': vizag_modra,
    'aurora-tmava': aurora_tmava,
    'vlaknita-sivozelena': vlaknita_sivozelena,
    'hneda-zrnita': hneda_zrnita,
    'tan-brown': tan_brown,
    'impala': impala,
    'aurora': aurora,
    'viscont-white': viscont_white,
    'indian-juparana': indian_juparana,
    'star-galaxy': star_galaxy,
    'blue-pearl': blue_pearl,
    'multicolor-red': multicolor_red,
    'paradiso': paradiso,
    'steel-grey': steel_grey,
    'imperial-red': imperial_red,
    'orion': orion,
}

if __name__=='__main__':
    names = sys.argv[1:] or FIRST
    unknown = [name for name in names if name not in STONES]
    if unknown:
        sys.exit('unknown stone: '+', '.join(unknown))
    # A stone keeps its seed however the list is chosen.
    for name in names:
        bake(name, STONES[name], 3912+list(STONES).index(name))
