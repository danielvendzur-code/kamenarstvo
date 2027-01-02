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
    'multicolor-losos': None,
    'multicolor-tmavy': None,
    'paradiso-tmave': None,
    'zelena-vlnita': None,
    'biela-dymova': None,
    'ruzova-skvrnita': None,
    'impala-svetla': None,
    'paradiso-piesok': None,
    'rosa-porrino': None,
    'impala-teplejsia': None,
    'biela-dymova-jemna': None,
    'multicolor-mraky': None,
    'zelena-zilkovana': None,
    'multicolor-bordo': None,
    'paradiso-vlnite': None,
    'rosa-jemna': None,
    'multicolor-zily': None,
    'paradiso-zrnite': None,
    'viscount-vlnity': None,
    'orion-luna': None,
    'zlatenie-luna': None,
    'multicolor-luk': None,
    'modra-hodvabna': None,
    'rosa-hneda': None,
    'paradiso-ruzove': None,
    'multicolor-oka': None,
    'paradiso-vlakna': None,
    'paradiso-zrno': None,
    'multicolor-temny': None,
    'modra-svrnita': None,
    'zelenosiva-tecuca': None,
    'siva-teplohneda': None,
    'lom-biely': None,
    'zlato-tepane': None,
    'orion-hnedy': None,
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
    'siva-vlnita': None,
    'fialovosiva-vlnena': None,
    'multicolor-oblaky': None,
    'himalaya-prudy': None,
    'lom-modrocierny': None,
    'impala-portal': None,
    'biela-zilkovana': None,
    'olive-verde-zrno': None,
    'galaxy-jemna': None,
    'piesok-sivy': None,
    'viscont-prudy': None,
    'modra-zrnita': None,
    'paradiso-pruhy': None,
    'paradiso-viry': None,
    'siva-jemna-sol': None,
    'himalaya-zrnita': None,
    'assoluto-zrnity': None,
    'bahama-blue-zrno': None,
    'aurora-povrazy': None,
    'vanga-zrnita': None,
    'bahama-strom': None,
    'bahama-oblaky': None,
    'klad-zrnity': None,
    'modra-patina': None,
    'kora-siva': None,
    'striebrena-latka': None,
    'bronzova-patina': None,
    'bahama-stiepana': None,
    'labrador-iskry': None,
    'cervena-plamenna': None,
    'modra-ihlicova': None,
    'zelena-supinova': None,
    'siva-nitkova': None,
    'kashmir-kvapkova': None,
    'zelena-mramor': None,
    'multicolor-temnozily': None,
    'paradiso-hnede': None,
    'multicolor-hnedozily': None,
    'siva-zilkovana': None,
    'multicolor-ostrovy': None,
    'viscont-stela': None,
    'cierna-jemna': None,
    'pikovana-siva': None,
    'biela-jemna': None,
    'hneda-zivcova': None,
    'cierna-iskriva': None,
    'tryskana-hneda': None,
    'africa-zrnita': None,
    'piesok-svetly': None,
    'himalaya-modrosiva': None,
    'himalaya-lamana': None,
    'viscount-ramovy': None,
    'himalaya-jemna': None,
    'zelena-vlaknita': None,
    'paradiso-ostrovy': None,
    'svestkova-ruzova': None,
    'viscount-prudovy': None,
    'viscount-tecuci': None,
    'viscount-zvrasneny': None,
    'juparana-india': None,
    'bahama-mapa': None,
    'paradiso-pena': None,
    'aurora-rovna': None,
    'viscont-nite': None,
    'paradiso-modrave': None,
    'himalaja-plamene': None,
    'bahama-ihlicova': None,
    'lapponia-zelena': None,
    'juparana-ruzova': None,
    'viscount-cesany': None,
    'viscount-rezany': None,
    'viscount-hnedy': None,
    'orion-ihlicovy': None,
    'aurora-vlny': None,
    'himalaja-zily': None,
    'himalaja-tepla': None,
    'tan-brown-zrnity': None,
    'g603-jemna': None,
    'tan-brown-cerveny': None,
    'viscount-zrnity': None,
    'halandia-pruhy': None,
    'halandia-zrnita': None,
    'verde-marina': None,
    'viscount-linky': None,
    'impala-ostra': None,
    'aurora-plamenna': None,
    'paradiso-klasicke': None,
    'paradiso-lomene': None,
    'aurora-oblacna': None,
    'viscount-zvazky': None,
    'multicolor-viry': None,
    'multicolor-opar': None,
    'cervenohneda-tahana': None,
    'zelenosiva-oblacna': None,
    'otryskana-siva': None,
    'zelenosiva-zilkovana': None,
    'impala-nitkova': None,
    'vinova-vlocky': None,
    'vinova-zrnita': None,
    'modrocierna-mauve': None,
    'modrocervena-vrasnena': None,
    'modrosiva-ruzove-pasy': None,
    'azul-noche': None,
    'hneda-korenista': None,
    'biela-okata': None,
    'hneda-zihana': None,
    'bahama-tecuca': None,
    'hneda-prudova': None,
}
SEEDS = {'bahama-mapa': 9551, 'paradiso-pena': 9561, 'viscont-nite': 9531, 'paradiso-modrave': 9541, 'himalaja-plamene': 9511, 'bahama-ihlicova': 9521, 'aurora-rovna': 9501, 'lapponia-zelena': 9481, 'juparana-ruzova': 9491, 'juparana-india': 9471, 'viscount-hnedy': 7623, 'viscount-zvrasneny': 9461, 'hneda-prudova': 9451, 'hneda-zihana': 9431, 'bahama-tecuca': 9441, 'biela-okata': 9421, 'hneda-korenista': 9411, 'azul-noche': 9301, 'orion-ihlicovy': 8001, 'aurora-vlny': 8002, 'himalaja-zily': 8003, 'himalaja-tepla': 8004, 'siva-vlnita': 3948, 'hneda-virova': 3944, 'zlata-zrnita': 3945, 'siva-vlnena': 3946, 'fialovosiva-vlnena': 3947, 'viscount-vlnity': 5120, 'orion-luna': 4140, 'zlatenie-luna': 4141, 'multicolor-luk': 4150, 'modra-hodvabna': 5203, 'paradiso-ruzove': 5230, 'multicolor-oka': 5301, 'paradiso-vlakna': 5311, 'paradiso-zrno': 5312, 'multicolor-temny': 5321, 'zelenosiva-tecuca': 6102, 'siva-teplohneda': 6103, 'lom-biely': 6104, 'zlato-tepane': 6105, 'modra-svrnita': 6101, 'orion-hnedy': 5331, 'vanga-jemna': 3933, 'vizag-modra': 3934, 'vlaknita-sivozelena': 3935, 'aurora-tmava': 3936, 'slonovina-hneda': 3937, 'viscont-kresba': 3938, 'impala-tmava': 3939, 'zelena-chumacova': 3940, 'viscont-zrnity': 3941, 'fialova-iskrena': 3942, 'juparana-vlnita': 3943, 'multicolor-oblaky': 6110, 'himalaya-prudy': 7201, 'lom-modrocierny': 7202, 'impala-portal': 7203, 'biela-zilkovana': 7001, 'olive-verde-zrno': 7101, 'galaxy-jemna': 7103, 'piesok-sivy': 7204, 'viscont-prudy': 7002, 'paradiso-viry': 5343, 'siva-jemna-sol': 5344, 'himalaya-zrnita': 7301, 'assoluto-zrnity': 7302, 'modra-zrnita': 5341, 'paradiso-pruhy': 5342, 'vanga-zrnita': 7501, 'bahama-strom': 7801, 'bahama-oblaky': 7803, 'klad-zrnity': 7804, 'modra-patina': 7805, 'kora-siva': 7802, 'striebrena-latka': 7402, 'bronzova-patina': 7403, 'bahama-stiepana': 7404, 'aurora-povrazy': 3949, 'zelena-mramor': 6120, 'multicolor-temnozily': 6121, 'paradiso-hnede': 6122, 'multicolor-hnedozily': 6123, 'siva-zilkovana': 6124, 'multicolor-ostrovy': 5345, 'viscont-stela': 7111, 'bahama-blue-zrno': 7110, 'cierna-jemna': 7601, 'pikovana-siva': 7602, 'biela-jemna': 7603, 'hneda-zivcova': 7604, 'cierna-iskriva': 7605, 'tryskana-hneda': 7606, 'africa-zrnita': 7701, 'piesok-svetly': 7702, 'himalaya-modrosiva': 7703, 'viscount-ramovy': 7705, 'himalaya-jemna': 7680, 'zelena-vlaknita': 7660, 'paradiso-ostrovy': 7661, 'svestkova-ruzova': 7640, 'himalaya-lamana': 7704, 'viscount-prudovy': 7620, 'viscount-tecuci': 7621, 'viscount-cesany': 7622, 'viscount-rezany': 7623, 'labrador-iskry': 3950, 'cervena-plamenna': 3951, 'modra-ihlicova': 3952, 'zelena-supinova': 3953, 'siva-nitkova': 3954, 'kashmir-kvapkova': 3955, 'tan-brown-zrnity': 7741, 'g603-jemna': 6031, 'tan-brown-cerveny': 7742, 'viscount-zrnity': 8161, 'halandia-pruhy': 8231, 'halandia-zrnita': 8232, 'verde-marina': 8331, 'impala-ostra': 8102, 'viscount-linky': 8101, 'aurora-plamenna': 8410, 'paradiso-klasicke': 9120, 'aurora-oblacna': 8423, 'paradiso-lomene': 9131, 'viscount-zvazky': 8103, 'multicolor-viry': 4417, 'otryskana-siva': 8503, 'vinova-vlocky': 4517, 'modrocierna-mauve': 8602, 'modrocervena-vrasnena': 8611, 'modrosiva-ruzove-pasy': 8612, 'vinova-zrnita': 8601, 'multicolor-opar': 3121, 'impala-nitkova': 4511, 'cervenohneda-tahana': 8501, 'zelenosiva-oblacna': 8502, 'zelenosiva-zilkovana': 8504}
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

def cervenohneda(rng):
    # An even brown-red granite: wine-brown feldspar, a few paler pink grains, fine black mica.
    rgb, rough = mineral_mosaic(rng, 470, [(.62,[88,46,42],[124,70,63]),(.12,[128,84,76],[160,112,101]),(.10,[140,80,54],[176,108,74]),(.16,[36,22,22],[66,40,38])], (1,1.2), grain_jitter=.0010)
    return rgb, rough, 78

def migmatit(rng, ground, vein, bodies, wisps, warp=(.10,.030,.009), shape=(5,3), fine=(34,12), blotch=.5, grain=520, fleck=.10):
    """Folded gneiss: a grainy ground with dark swirling bodies and thin wisps that thicken and vanish.
    ground, vein: (dark rgb, light rgb). bodies: threshold of the broad dark masses (higher = fewer, None = none);
    wisps: (share of the slab they cross, width). Every grain decides on its own side, so no edge looks drawn."""
    a, b = flow(rng,2,2,Y,X), flow(rng,2,2,Y,X)
    v = Y + warp[0]*a + warp[1]*flow(rng,5,4,Y,X) + warp[2]*flow(rng,15,11,Y,X)
    u = X + warp[0]*b + warp[1]*flow(rng,4,4,Y,X)
    x, y = jittered(rng, .0010)
    ids, _ = cells(rng, grain, (1.2, 1)); tone, kind, pick = per_cell(rng, ids, 3)
    soft = flow(rng,9,7,v,u)
    rgb = lerp(*ground, .5 + .46*(tone-.5)*1.9 + .10*soft)
    dark = np.zeros((N,N),'f')
    if bodies is not None:
        mass = flow(rng,*shape,v,u) + blotch*flow(rng,shape[0]*4,shape[1]*3,v,u)*.6
        streak = flow(rng,fine[0]*2,fine[1],v,u)
        dark = 1/(1+np.exp(-(mass + .30*streak + .16*(tone-.5) - bodies).clip(-3,3)/.055))
    share, width = wisps
    here = np.clip((flow(rng,4,3,v,u) + share)*1.6, 0, 1)
    for k in range(3):
        line = np.abs(flow(rng,fine[0]//(3-k),fine[1]//(3-k)+1,v,u) + .22*flow(rng,90,60,Y,X))
        thick = width*np.clip(.55 + .8*flow(rng,22,18,Y,X), .05, 1.7)
        dark = np.maximum(dark, np.clip(1.25-line/np.maximum(thick,1e-3),0,1)*here*(.45+.55*(pick>.22)))
    dark = seed_value(gaussian_filter(dark,.8,mode='wrap'), ids)*.55 + dark*.45
    mineral = lerp(*vein, tone)
    rgb = rgb*(1-dark[...,None]) + mineral*dark[...,None]
    # Black mica in the ground, pale feldspar in the veins.
    mica = np.clip((kind-(1-fleck))*22,0,1)*(1-dark); rgb = blend(rgb, mica*.72, np.asarray(vein[0])*.9)
    pale = np.clip((.035-kind)*40,0,1); rgb = blend(rgb, pale*.38, np.asarray(ground[1])*1.12)
    rgb = np.stack([gaussian_filter(rgb[...,c],.6,mode='wrap') for c in range(3)],-1)
    rgb = at_rgb(rgb,x,y) + rng.normal(0,1,(N,N)).astype('f')[...,None]*2
    return rgb, 92 + 16*(crystals(rng,640,x,y,.8)-.5), 82, (700,700)

def multicolor_losos(rng):
    # Salmon ground crossed by broken black threads, here and there drawn together into a dark cloud.
    return migmatit(rng, ([116,62,42],[196,124,88]), ([26,29,33],[64,62,62]), 2.6, (1.0,.23), warp=(.15,.055,.014), shape=(16,7), fine=(62,15), fleck=.20)

def multicolor_tmavy(rng):
    # Rose-brown granite and near-black schlieren folded together. Each grain picks its side, only the share drifts;
    # inside the dark masses thin grey-rose laminae follow the same folds.
    a,b=flow(rng,2,2,Y,X),flow(rng,2,2,Y,X)
    v=Y+.085*a+.036*flow(rng,5,4,Y,X)+.011*flow(rng,14,10,Y,X); u=X+.085*b+.034*flow(rng,4,4,Y,X)
    grain=crystals(rng,430,X,Y,.6); pick=crystals(rng,520,X,Y,.5); fine=crystals(rng,820,X,Y,.45); pepper=crystals(rng,600,u,v,.55)
    mass=.62*flow(rng,8,3,v,u)+.62*flow(rng,22,7,v,u)+.85*flow(rng,64,15,v,u)
    share=1/(1+np.exp(-(mass+.42).clip(-4,4)*1.9))   # share of dark grains
    own=np.clip((share-(.12+.76*pick))*2.6+.5,0,1); dark=.45*share+.55*own
    rose=lerp([92,66,60],[158,119,109],.18+.72*grain); rose=blend(rose,np.clip(flow(rng,4,3,v,u)*.35,0,.4),[136,96,84])
    black=lerp([30,31,33],[70,70,71],.10+.75*grain*fine)
    lam=np.abs(flow(rng,46,14,v,u)+.18*flow(rng,120,50,Y,X)); thin=np.clip(1-lam/.30,0,1)*np.clip(.55+.8*flow(rng,7,5,v,u),0,1)
    black=blend(black,thin*(.35+.65*pick)*.95,[100,76,70])
    dl=np.abs(flow(rng,38,12,v,u)+.2*flow(rng,110,60,Y,X)); dt=np.clip(1-dl/.10,0,1)*np.clip(.2+.9*flow(rng,6,4,v,u),0,1)
    rose=blend(rose,dt*(.25+.75*pick)*.8,[52,48,48])
    rgb=rose*(1-dark[...,None])+black*dark[...,None]
    rgb=blend(rgb,np.clip((pepper-.80)*10,0,1)*.60*(1-dark),[44,40,40])
    pale=np.clip((fine-.88)*10,0,1)*np.clip((grain-.35)*2,0,1); rgb=blend(rgb,pale*(.34-.18*dark),[182,152,143])
    return rgb,92+16*(grain-.5),84,(700,700)

def multicolor_mraky(rng):
    # Dark Multicolor: an even rose-brown granular ground; near-black clouds drawn out along the flow lie in it,
    # their borders frayed into thin streaks grain by grain.
    a,b=flow(rng,2,2,Y,X),flow(rng,2,2,Y,X)
    v=Y+.050*a+.020*flow(rng,6,6,Y,X)+.007*flow(rng,20,18,Y,X)+.0022*flow(rng,64,60,Y,X)
    u=X+.050*b+.020*flow(rng,6,6,Y,X)+.007*flow(rng,20,18,Y,X)
    ids,_=cells(rng,620,(1.25,1)); tone,pick,kind=per_cell(rng,ids,3); fine=crystals(rng,860,X,Y,.5)
    cloud=.62*flow(rng,9,3,v,u)+.66*flow(rng,22,6,v,u)+.52*flow(rng,58,11,v,u)+.30*flow(rng,130,24,v,u)-.20
    tail=np.clip(1-np.abs(flow(rng,18,5,v,u))/.13,0,1)*np.clip(flow(rng,6,4,v,u)*1.3,0,1)
    share=np.clip(1/(1+np.exp(-3.3*cloud))+.55*tail,0,1); share=.6*seed_value(share,ids)+.4*share
    own=np.clip((share-(.05+.90*pick))*2.2+.5,0,1); dark=.42*share+.58*own
    warm=np.clip(.5+.38*flow(rng,5,4,v,u)+.20*flow(rng,40,30,v,u),0,1)
    rose=lerp([82,57,50],[130,94,83],.10+.55*tone+.35*warm)
    rose=blend(rose,np.clip((kind-.80)*8,0,1)*.62,[50,43,42]); rose=blend(rose,np.clip((.14-kind)*9,0,1)*.50,[172,136,124])
    black=lerp([27,28,30],[54,52,53],.15+.85*tone*fine*1.5); black=blend(black,np.clip((kind-.86)*8,0,1)*.45,[92,72,66])
    rgb=rose*(1-dark[...,None])+black*dark[...,None]; rgb*=(.90+.20*fine)[...,None]
    rgb=np.stack([gaussian_filter(rgb[...,c],.5,mode='wrap') for c in range(3)],-1)
    return rgb,92+16*(fine-.5),84,(700,700)

def paradiso_tmave(rng):
    # Dark Paradiso: brown-rose feldspar among charcoal grains; only the share of rose grains drifts along folded beds.
    a=flow(rng,2,2,Y,X); v=Y+.055*a+.020*flow(rng,6,5,Y,X)+.006*flow(rng,18,14,Y,X); u=X+.05*flow(rng,2,2,Y,X)
    ids,_=cells(rng,520,(1.6,1)); tone,pick,kind=per_cell(rng,ids,3); fine=crystals(rng,800,X,Y,.5)
    bed=.36*flow(rng,9,3,v,u)+.50*flow(rng,28,7,v,u)+.50*flow(rng,74,14,v,u)+.26*flow(rng,170,36,v,u)
    share=1/(1+np.exp(-1.0*(bed+.05)))
    share=.55*seed_value(share,ids)+.45*share
    own=np.clip((share-(.02+.96*pick))*1.7+.5,0,1); rose=.40*share+.60*own
    rgb=lerp([30,29,31],[69,55,53],rose*2*(.80+.40*tone)); rgb=blend(rgb,np.clip(rose*2-1,0,1)*(.70+.40*tone),[122,89,81])
    rgb=blend(rgb,np.clip((rose-.62)*2.2,0,1)*np.clip((kind-.55)*3,0,1)*.55,[146,106,95])
    rgb*=(.84+.20*tone+.14*fine)[...,None]
    rgb=blend(rgb,np.clip((kind-.93)*20,0,1)*.65,[27,26,29]); rgb=blend(rgb,np.clip((.030-kind)*50,0,1)*.40,[160,146,142])
    rgb=np.stack([gaussian_filter(rgb[...,c],.55,mode='wrap') for c in range(3)],-1)
    return rgb, 92+16*(fine-.5), 84, (700,700)

def zelena_vlnita(rng):
    # Verde: dark green-grey ground, pale plagioclase needles gather in soft plumes that all lean one way.
    a=flow(rng,2,2,Y,X); v=Y+.022*a+.009*flow(rng,6,4,Y,X)+.0025*flow(rng,20,12,Y,X); u=X+.03*flow(rng,2,2,Y,X)
    ids,_=cells(rng,500,(2.6,1)); tone,pick,kind=per_cell(rng,ids,3); fine=crystals(rng,800,X,Y,.5)
    bed=.24*flow(rng,8,3,v,u)+.36*flow(rng,30,8,v,u)+.56*flow(rng,90,22,v,u)+.50*flow(rng,200,48,v,u)
    share=1/(1+np.exp(-.95*(bed-.05)))
    share=.55*seed_value(share,ids)+.45*share
    own=np.clip((share-(.02+.96*pick))*1.6+.5,0,1); pale=.42*share+.58*own
    rgb=lerp([24,32,36],[53,66,72],pale*2*(.80+.40*tone)); rgb=blend(rgb,np.clip(pale*2-1,0,1)*(.70+.40*tone),[100,117,123])
    rgb=blend(rgb,np.clip((pale-.66)*2.4,0,1)*np.clip((kind-.6)*3,0,1)*.35,[126,142,142])
    rgb*=(.85+.19*tone+.12*fine)[...,None]
    rgb=blend(rgb,np.clip((kind-.94)*20,0,1)*.6,[20,27,29])
    rgb=np.stack([gaussian_filter(rgb[...,c],.55,mode='wrap') for c in range(3)],-1)
    return rgb, 92+16*(fine-.5), 84, (700,700)

def zelena_zilkovana(rng):
    # Olive Green: grey-green ground of small grains, soft paler plumes and a net of thin dark branching veins.
    a,b=flow(rng,2,2,Y,X),flow(rng,2,2,Y,X)
    v=Y+.040*a+.016*flow(rng,7,6,Y,X)+.006*flow(rng,24,20,Y,X); u=X+.040*b+.016*flow(rng,7,6,Y,X)+.006*flow(rng,24,20,Y,X)
    ids,_=cells(rng,560,(1.5,1)); tone,pick,kind=per_cell(rng,ids,3); fine=crystals(rng,820,X,Y,.5)
    bed=.10*flow(rng,7,4,v,u)+.30*flow(rng,22,9,v,u)+.52*flow(rng,58,20,v,u)+.62*flow(rng,130,46,v,u)
    share=1/(1+np.exp(-1.15*(bed+.05))); share=.55*seed_value(share,ids)+.45*share
    own=np.clip((share-(.02+.96*pick))*1.6+.5,0,1); pale=.45*share+.55*own
    rgb=lerp([34,41,40],[68,79,76],pale*2*(.70+.60*tone)); rgb=blend(rgb,np.clip(pale*2-1,0,1)*(.45+.65*tone),[108,122,117])
    for f,w,k in((11,.07,.80),(20,.10,.75),(38,.13,.60)):
        d=np.abs(flow(rng,f,int(f*.6)+1,v,u)); on=np.clip(.35+.8*flow(rng,5,4,v,u),0,1)
        rgb=blend(rgb,np.clip(1.25-d/w,0,1)*on*(.45+.55*pick)*k,[26,32,31])
    rgb*=(.86+.18*tone+.10*fine)[...,None]
    rgb=np.stack([gaussian_filter(rgb[...,c],.5,mode='wrap') for c in range(3)],-1)
    return rgb,92+16*(fine-.5),84,(700,700)

def multicolor_bordo(rng):
    # Maroon feldspar and blue-black mica; every grain picks its side, only the share drifts: wide soft clouds, inside them thin wavy streaks.
    a,b=flow(rng,2,2,Y,X),flow(rng,2,2,Y,X)
    v=Y+.060*a+.034*flow(rng,5,4,Y,X)+.011*flow(rng,15,11,Y,X); u=X+.06*b+.02*flow(rng,4,4,Y,X)
    ids,_=cells(rng,540,(1.3,1)); tone,pick,kind=per_cell(rng,ids,3); fine=crystals(rng,860,X,Y,.45)
    cloud=.74*flow(rng,5,2,v,u)+.42*flow(rng,13,4,v,u); streak=1.0*flow(rng,26,6,v,u)+.85*flow(rng,64,13,v,u)+.35*flow(rng,140,30,v,u)
    zone=np.clip(.62+.6*flow(rng,3,3,v,u),.2,1.2)
    share=1/(1+np.exp(-1.55*(cloud+streak*zone+.22)))          # share of dark grains
    share=.5*seed_value(share,ids)+.5*share
    own=np.clip((share-(.04+.92*pick))*1.9+.5,0,1); dark=.46*share+.54*own
    red=lerp([72,46,51],[112,79,86],.15+.75*tone); red=blend(red,np.clip((kind-.86)*8,0,1)*.45,[138,104,110])
    black=lerp([33,35,42],[74,77,89],.12+.70*tone*(.4+.9*fine))
    rgb=red*(1-dark[...,None])+black*dark[...,None]
    rgb=blend(rgb,np.clip((.10-kind)*16,0,1)*.55*(1-.6*dark),[38,35,39])
    rgb*=(.90+.20*fine)[...,None]
    rgb=np.stack([gaussian_filter(rgb[...,c],.5,mode='wrap') for c in range(3)],-1)
    return rgb,92+16*(fine-.5),84,(700,700)

def paradiso_vlnite(rng):
    # Folded migmatite: every grain picks maroon, slate or pale rose; only the shares drift along strongly folded fine laminae.
    a,b=flow(rng,2,2,Y,X),flow(rng,2,2,Y,X)
    v=Y+.100*a+.034*flow(rng,4,3,Y,X)+.009*flow(rng,11,7,Y,X)+.0016*flow(rng,40,30,Y,X); u=X+.07*b+.03*flow(rng,4,4,Y,X)
    ids,_=cells(rng,560,(1.5,1)); tone,pick,kind=per_cell(rng,ids,3); fine=crystals(rng,900,X,Y,.45); p2=crystals(rng,620,u,v,.5)
    lam=1.0*flow(rng,30,2,v,u)+1.8*flow(rng,74,3,v,u)+1.7*flow(rng,150,5,v,u)
    mass=.62*flow(rng,5,2,v,u)+.55*flow(rng,12,2,v,u)+.12*flow(rng,22,16,Y,X); calm=np.clip(.75+.45*flow(rng,3,3,Y,X),.25,1.2)
    share=1/(1+np.exp(-1.15*(mass+lam*calm+.05)))                 # slate against maroon
    share=.4*seed_value(share,ids)+.6*share; own=np.clip((share-(.10+.80*pick))*2.0+.5,0,1); sl=.72*share+.28*own
    red=lerp([68,43,47],[108,74,79],.18+.64*tone); slate=lerp([44,43,48],[94,92,99],.10+.70*tone*(.45+.8*fine))
    rgb=red*(1-sl[...,None])+slate*sl[...,None]
    rose=np.clip(flow(rng,13,5,v,u)*.40+.45*flow(rng,64,7,v,u)-.46,0,1); rgb=blend(rgb,np.clip((rose+.10-.75*kind)*2.4,0,1)*.42,[142,114,108])   # pale rose beds
    rgb=blend(rgb,np.clip((p2-.86)*12,0,1)*.45,[34,33,37]); rgb=blend(rgb,np.clip((kind-.94)*20,0,1)*.22,[172,152,146])
    dl=np.abs(flow(rng,60,7,v,u)+.15*flow(rng,150,60,Y,X)); rgb=blend(rgb,np.clip(1-dl/.22,0,1)*np.clip(.15+.8*flow(rng,7,4,v,u),0,1)*(.3+.6*pick)*1.0,[31,31,37])   # broken dark laminae
    rgb*=(.93+.14*fine)[...,None]; rgb=np.stack([gaussian_filter(rgb[...,c],.55,mode='wrap') for c in range(3)],-1)
    return rgb,92+16*(fine-.5),84,(700,700)

def rosa_jemna(rng):
    # Rose-brown feldspar, cool white feldspar, grey quartz and scattered black mica.
    return *mineral_mosaic(rng, 440, [(.44,[134,109,110],[176,148,149]),(.30,[164,175,181],[209,220,225]),(.16,[112,114,124],[148,152,162]),(.11,[40,42,49],[84,84,92])]), 84, (700,700)

def biela_dymova(rng):
    # Smoky white: light grey crystals with faint drifts of black dust.
    return migmatit(rng, ([150,154,157],[214,217,217]), ([58,62,66],[118,122,125]), 1.95, (.55,.15), warp=(.12,.05,.012), shape=(8,4), fine=(34,12), blotch=.6, fleck=.17)

def rosa_hneda(rng):
    # Brown-rose granite: cream-white feldspar, brown-grey feldspar and black mica in small even grains.
    return *mineral_mosaic(rng, 400, [(.42,[128,108,98],[172,151,139]),(.32,[186,178,168],[226,219,208]),(.12,[102,86,80],[132,114,106]),(.14,[40,38,38],[74,70,68])]), 82, (700,700)

def ruzova_skvrnita(rng):
    # Rose-grey with coarse white feldspar and black mica, evenly scattered.
    return *mineral_mosaic(rng, 330, [(.44,[128,106,104],[172,150,146]),(.30,[176,166,162],[220,214,208]),(.12,[104,84,86],[132,112,112]),(.14,[42,38,40],[78,72,74])]), 82, (700,700)

def paradiso_piesok(rng):
    # New Paradiso: sandy rose ground with long wavy charcoal beds.
    return migmatit(rng, ([150,120,106],[208,184,168]), ([50,48,52],[98,92,94]), 1.35, (1.05,.34), warp=(.07,.040,.012), shape=(22,3), fine=(96,12), blotch=.8, fleck=.17)

def rosa_porrino(rng):
    # Coarse salmon feldspar, grey quartz and black mica.
    return *mineral_mosaic(rng, 210, [(.56,[186,128,104],[216,164,140]),(.20,[168,156,142],[212,202,188]),(.12,[112,102,92],[146,134,120]),(.12,[30,29,30],[62,58,56])]), 84, (700,700)

def impala_svetla(rng):
    # Africa Impala, light cut: grey laths interlocked with black pyroxene.
    return *mineral_mosaic(rng, 300, [(.40,[92,97,95],[142,147,144]),(.22,[128,133,130],[182,186,182]),(.38,[26,29,29],[62,66,65])], (1.25,1)), 84, (700,700)

def impala_teplejsia(rng):
    grain=crystals(rng,560,X,Y,.55); fine=crystals(rng,900,X,Y,.45); pick=crystals(rng,520,X+.0006*noise(rng,300,300,Y,X),Y,.6); pepper=crystals(rng,760,X,Y,.5)
    drift=flow(rng,5,5,Y,X)
    rgb=lerp([108,104,95],[186,181,168],.5+.80*(grain-.5)+.45*(fine-.5)+.02*drift)
    # pyroxene: black grains with soft shoulders, their share drifts only a little
    rgb=blend(rgb,np.clip((pick-(.70-.02*drift))*7,0,1)*.86,[36,34,31])
    rgb=blend(rgb,np.clip((pepper-.80)*8,0,1)*.60,[46,43,39])
    rgb=blend(rgb,np.clip((fine-.88)*9,0,1)*np.clip((grain-.35)*3,0,1)*.6,[218,213,200])
    rose=crystals(rng,300,X,Y,.7); rgb=blend(rgb,np.clip((rose-.90)*8,0,1)*.16,[176,134,112])
    return rgb, 92+20*(grain-.5), 84, (700,700)

def biela_dymova_jemna(rng):
    # Grey-white granite: salt and pepper all over, faint drifts of darker grain and thin broken dark threads along the flow.
    a,b=flow(rng,2,2,Y,X),flow(rng,3,3,Y,X)
    v=Y+.075*a+.030*flow(rng,6,5,Y,X)+.008*flow(rng,18,14,Y,X); u=X+.07*b
    grain=crystals(rng,520,X,Y,.6); pick=crystals(rng,640,X,Y,.5); fine=crystals(rng,900,X,Y,.45); pepper=crystals(rng,700,X,Y,.5)
    drift=flow(rng,9,3,v,u)+.6*flow(rng,28,7,v,u)
    rgb=lerp([92,97,100],[168,173,176],.15+.75*grain)
    share=np.clip(.16+.13*drift,.05,.50)
    rgb=blend(rgb,np.clip((share-pick)*7+.5,0,1)*.70,[58,62,65])
    rgb=blend(rgb,np.clip((pepper-.86)*12,0,1)*.75,[34,36,38])
    rgb=blend(rgb,np.clip((fine-.80)*8,0,1)*.45,[205,208,210])
    for f,g,w,k in((20,5,.085,.95),(46,11,.11,.80)):
        d=np.abs(flow(rng,f,g,v,u)+.15*flow(rng,150,60,Y,X)); on=np.clip(1.6*flow(rng,7,4,v,u)-.10,0,1)
        rgb=blend(rgb,np.clip(1.3-d/w,0,1)*on*(.55+.45*pick)*k,[36,39,42])
    return rgb,92+16*(grain-.5),84,(700,700)

def multicolor_zily(rng):
    # Salmon Multicolor as cut along the vein: a fine even salmon grain, long hair-thin black veins that branch,
    # die out and here and there gather into a frayed knot.
    a,b=flow(rng,2,2,Y,X),flow(rng,2,2,Y,X)
    v=Y+.085*a+.034*flow(rng,5,5,Y,X)+.011*flow(rng,17,15,Y,X)+.0035*flow(rng,60,56,Y,X)
    u=X+.085*b+.034*flow(rng,5,5,Y,X)+.011*flow(rng,17,15,Y,X)
    ids,_=cells(rng,560,(1.15,1)); tone,pick,kind=per_cell(rng,ids,3); fine=crystals(rng,820,X,Y,.5)
    warm=np.clip(.5+.34*flow(rng,5,4,v,u)+.16*flow(rng,34,22,v,u),0,1)
    rgb=lerp([128,70,52],[190,116,90],.12+.50*tone+.38*warm)
    rgb=blend(rgb,np.clip((kind-.78)*10,0,1)*.62,[74,50,43]); rgb=blend(rgb,np.clip((.10-kind)*12,0,1)*.45,[214,158,134])
    dark=np.zeros((N,N),'f')
    for r,c,width,need in((8,6,1.9,.35),(15,10,1.5,.40),(30,15,1.2,.50),(58,24,1.0,.75)):
        # Dividing by the slope turns the field into a distance in pixels: every vein stays hair-thin however flat the field.
        f=flow(rng,r,c,v,u)+.10*flow(rng,r*5,c*5,Y,X); slope=np.hypot(np.roll(f,-1,0)-np.roll(f,1,0),np.roll(f,-1,1)-np.roll(f,1,1))/2
        slope=gaussian_filter(slope,4,mode='wrap'); line=np.abs(f)/np.maximum(slope,1e-4)
        here=np.clip((flow(rng,6,5,v,u)+.6*flow(rng,22,18,v,u)-need)*1.5,0,1)*np.clip(slope/np.median(slope)*1.5-.75,0,1)  # no broad band where the field lies flat
        dark=np.maximum(dark,np.clip(1.5-line/(width*np.clip(.8+1.1*flow(rng,34,30,Y,X),.15,3.2)),0,1)*here)
        dark=np.maximum(dark,(.36+.20*flow(rng,40,30,Y,X)).clip(0,.7)*np.exp(-(line/(width*6))**2)*here)
    knot=np.clip((flow(rng,12,6,v,u)+.95*flow(rng,60,14,v,u)-1.5)*1.1,0,1); dark=np.maximum(dark,knot*.62)
    dark=.55*seed_value(dark,ids)+.45*dark; own=np.clip((dark-(.04+.80*pick))*2.4+.5,0,1)*np.clip(dark*6,0,1); dark=.40*dark+.60*own
    rgb=rgb*(1-dark[...,None])+lerp([26,29,34],[64,64,68],tone)*dark[...,None]; rgb*=(.90+.20*fine)[...,None]
    rgb=np.stack([gaussian_filter(rgb[...,c],.5,mode='wrap') for c in range(3)],-1)
    return rgb,92+16*(fine-.5),84,(700,700)

def paradiso_zrnite(rng):
    # Paradiso seen close: a coarse mix of charcoal, brown-grey and rose grains; the folded beds only shift
    # the mix, so a bed is a crowd of grains and never a smooth painted stripe.
    a=flow(rng,2,2,Y,X); v=Y+.060*a+.024*flow(rng,5,4,Y,X)+.007*flow(rng,18,14,Y,X)+.0025*flow(rng,60,44,Y,X); u=X+.05*flow(rng,2,2,Y,X)
    ids,_=cells(rng,440,(1.9,1)); tone,pick,kind=per_cell(rng,ids,3); fine=crystals(rng,760,X,Y,.5)
    bed=.42*flow(rng,7,3,v,u)+.62*flow(rng,24,5,v,u)+.66*flow(rng,64,10,v,u)+.40*flow(rng,150,24,v,u)
    share=1/(1+np.exp(-1.7*(bed+.05))); share=.7*seed_value(share,ids)+.3*share
    own=np.clip((share-(-.14+1.28*pick))*2.4+.5,0,1); rose=.22*share+.78*own
    rgb=lerp([31,31,34],[82,68,64],rose*(.75+.50*tone)); rgb=blend(rgb,np.clip(rose*1.8-.8,0,1)*(.45+.75*tone),[136,99,88])
    rgb=blend(rgb,np.clip((kind-.88)*10,0,1)*.60,[28,28,32]); rgb=blend(rgb,np.clip((.10-kind)*12,0,1)*.42,[158,138,130])
    rgb*=(.84+.18*tone+.16*fine)[...,None]
    rgb=np.stack([gaussian_filter(rgb[...,c],.45,mode='wrap') for c in range(3)],-1)
    return rgb,92+16*(fine-.5),84,(700,700)

def viscount_vlnity(rng):
    # long flowing beds, only gently bent: every field below follows the same folds
    a,b=flow(rng,2,2,Y,X),flow(rng,2,2,Y,X)
    v=Y+.062*a+.020*flow(rng,3,3,Y,X)+.004*flow(rng,12,9,Y,X); u=X+.05*b+.014*flow(rng,4,4,Y,X)
    grain=crystals(rng,500,X,Y,.6); pick=crystals(rng,560,X,Y,.55); fine=crystals(rng,860,X,Y,.5); mica=crystals(rng,520,X,Y,.6)
    # the share of dark mica drifts along the folds; each grain decides for itself, so no patch has an outline
    beds=.62*flow(rng,6,2,v,u)+.50*flow(rng,16,3,v,u)+.36*flow(rng,42,7,v,u)
    share=.90/(1+np.exp(-1.15*(beds-.85)))
    # a few darker schlieren: again only more dark grains, never a painted patch
    line=np.abs(flow(rng,9,2,v,u)+.05*flow(rng,40,20,Y,X)); here=np.clip(flow(rng,5,3,v,u)*1.3-.70,0,1)
    share=share+(1-share)*.72*np.exp(-(line/.20)**2)*here
    rgb=lerp([112,115,123],[188,189,193],.5+.80*(grain-.5)+.50*(fine-.5)-.16*(share-.3))
    own=np.clip((share*.95+.03-pick)*3.2+.45,0,1)
    dark=lerp([44,49,59],[104,108,117],.5+.9*(fine-.5)+.5*(grain-.5)); w=(own*(.55+.33*share))[...,None]; rgb=rgb*(1-w)+dark*w
    rgb=blend(rgb,np.clip((mica-(.84-.10*share))*9,0,1)*.70,[50,54,64])
    # pale feldspar veins, faintly rose: chains of light grains that swell and die out along the beds
    for r,c,w,s in((7,2,.16,.85),(17,3,.12,.55)):
        line=np.abs(flow(rng,r,c,v,u)+.12*flow(rng,60,50,Y,X)); here=np.clip(flow(rng,5,3,v,u)*1.2-.45,0,1)
        rgb=blend(rgb,np.exp(-(line/w)**2)*here*np.clip(1.35*fine+.25-.5*own,0,1)*s,[204,200,202])
    return rgb,92+18*(grain-.5),84,(700,700)

def orion_luna(rng):
    x,y=jittered(rng,.0010); a,_=cells(rng,500,(1.5,1)); b,_=cells(rng,860,(1.3,1)); t,kind=per_cell(rng,a,2); s=per_cell(rng,b,1)[0]
    fold=flow(rng,30,7,Y+.03*flow(rng,3,3,Y,X),X)                                  # faint level grain of the rock
    tone=np.clip(.62*t+.38*s+.07*fold,0,1)**1.55
    rgb=lerp([22,24,28],[98,104,115],tone); rgb=blend(rgb,np.clip((kind-.93)*30,0,1)*.55,[122,129,141])
    big,_=cells(rng,92,(1.7,1)); hit,bt=per_cell(rng,big,2); f=(hit>.968)*(.45+.55*bt); f=gaussian_filter(f.astype('f'),2,mode='wrap')*(.55+.75*s)   # rare paler feldspar laths
    rgb=blend(rgb,f*.62,[104,111,124]); rgb=blend(rgb,(s<.10)*.7,[10,11,14]); rgb=at_rgb(rgb,x,y)
    return rgb,82+14*(s-.5),88

def zlatenie_luna(rng):
    f=crystals(rng,520,X,Y,1.0);g=crystals(rng,240,X,Y,1.3);p=.6*flow(rng,9,9,Y,X);v=flow(rng,70,8,Y+.02*flow(rng,4,4,Y,X),X)
    t=.42+.26*(f-.5)+.20*(g-.5)+.13*p+.13*v
    rgb=lerp([92,64,47],[196,157,108],t); rgb=blend(rgb,np.clip(flow(rng,5,5,Y,X)-.95,0,1)*.5,[214,182,120]); rgb=blend(rgb,np.clip((f-.9)*8,0,1)*.4,[58,40,30])
    return rgb,120+26*(f-.5),84

def multicolor_luk(rng):
    # Folded Multicolor: red-brown granular feldspar beds and near-black mica masses swing through strong folds; every grain picks its side,
    # only the share drifts. Thin rose threads run inside the black, thin dark threads inside the red.
    a,b=flow(rng,2,2,Y,X),flow(rng,2,3,Y,X)
    v=Y+.110*a+.046*flow(rng,3,4,Y,X)+.013*flow(rng,8,8,Y,X)+.0030*flow(rng,22,20,Y,X)+.0018*flow(rng,64,60,Y,X)
    u=X+.090*b+.040*flow(rng,4,4,Y,X)+.012*flow(rng,12,11,Y,X)
    ids,_=cells(rng,640,(1.2,1)); tone,pick,kind=per_cell(rng,ids,3); fine=crystals(rng,900,X,Y,.5)
    mass=.72*flow(rng,7,4,v,u)+.70*flow(rng,17,8,v,u)+.58*flow(rng,42,18,v,u)
    calm=np.clip(.55+.6*flow(rng,3,3,Y,X),.1,1.1)
    lam=(.75*flow(rng,72,22,v,u)+.75*flow(rng,150,40,v,u))*calm
    share=1/(1+np.exp(-1.75*(mass+.85*lam-.10)))                     # share of dark grains
    share=.42*seed_value(share,ids)+.58*share; own=np.clip((share-(.08+.84*pick))*2.2+.5,0,1); dark=.55*share+.45*own
    warm=np.clip(.5+.40*flow(rng,5,4,v,u)+.18*flow(rng,40,30,v,u),0,1)
    red=lerp([78,54,48],[128,93,82],.08+.52*tone+.40*warm)
    red=blend(red,np.clip((kind-.86)*9,0,1)*.62,[46,37,36]); red=blend(red,np.clip((.10-kind)*12,0,1)*.50,[182,138,122])
    black=lerp([27,28,30],[62,58,58],.10+.8*tone*fine*1.4)
    th=np.clip(1-np.abs(flow(rng,44,18,v,u)+.15*flow(rng,90,30,Y,X))/.26,0,1)*np.clip(.2+.9*flow(rng,5,4,v,u),0,1)
    black=blend(black,th*(.35+.6*pick)*.60,[104,72,62])
    dl=np.clip(1-np.abs(flow(rng,40,16,v,u)+.18*flow(rng,100,40,Y,X))/.16,0,1)*np.clip(.1+.9*flow(rng,6,4,v,u),0,1)
    red=blend(red,dl*(.3+.7*pick)*.55,[47,40,40])
    rgb=red*(1-dark[...,None])+black*dark[...,None]; rgb*=(.89+.22*fine)[...,None]
    rgb=np.stack([gaussian_filter(rgb[...,c],.5,mode='wrap') for c in range(3)],-1)
    return rgb,92+16*(fine-.5),84,(700,700)

def modra_hodvabna(rng):
    # Vizag blue: silky blue feldspar needles lean one way, violet-grey grains gather in slow folded beds.
    a=flow(rng,2,2,Y,X); v=Y+.013*a+.0055*flow(rng,5,3,Y,X)+.003*flow(rng,18,10,Y,X); u=X+.03*flow(rng,2,2,Y,X)
    ids,_=cells(rng,620,(2.8,1)); tone,pick,kind=per_cell(rng,ids,3); fine=crystals(rng,900,X,Y,.5)
    bed=.30*flow(rng,7,2,v,u)+.30*flow(rng,26,5,v,u)+.46*flow(rng,80,12,v,u)+.62*flow(rng,210,30,v,u)
    share=1/(1+np.exp(-.95*(bed+.10)))
    share=.55*seed_value(share,ids)+.45*share
    own=np.clip((share-(.02+.96*pick))*1.6+.5,0,1); pale=.45*share+.55*own
    rgb=lerp([56,58,104],[80,100,170],pale*2*(.82+.36*tone)); rgb=blend(rgb,np.clip(pale*2-1,0,1)*(.70+.40*tone),[108,140,226])
    violet=np.clip(.5-.8*flow(rng,5,2,v,u),0,1)*np.clip((kind-.35)*2.5,0,1); rgb=blend(rgb,violet*.50,[92,82,134])
    rgb*=(.88+.16*tone+.10*fine)[...,None]
    rgb=blend(rgb,np.clip((kind-.95)*20,0,1)*.45,[36,38,64])
    rgb=np.stack([gaussian_filter(rgb[...,c],.55,mode='wrap') for c in range(3)],-1)
    return rgb, 92+16*(fine-.5), 84, (700,700)

def paradiso_ruzove(rng):
    # long flowing laminae: the folds shift the beds mostly ALONG the strike (low frequency across it), so lines run on instead of closing into loops
    fold=.044*flow(rng,2,2,Y,X)+.031*flow(rng,2,4,Y,X)+.009*flow(rng,5,9,Y,X)+.0024*flow(rng,11,22,Y,X)+.0011*flow(rng,30,60,Y,X)
    v=Y+fold; u=X+.03*flow(rng,3,3,Y,X)
    grain=crystals(rng,560,X,Y,.6); pick=crystals(rng,700,X,Y,.55); fine=crystals(rng,900,X,Y,.5); mica=crystals(rng,640,X,Y,.6)
    zone=flow(rng,3,3,v,u); calm=np.clip(.78+.46*flow(rng,6,4,Y,X),.10,1.2)       # quiet granular fields between the tightly laminated ones
    lam=.55*flow(rng,58,5,v,u)+.80*flow(rng,125,8,v,u)+.70*flow(rng,250,14,v,u)
    grey=1/(1+np.exp(-1.15*(.45*zone+.60*flow(rng,5,5,Y,X)+.32*flow(rng,17,3,v,u)+.32*flow(rng,40,5,v,u)+.50*lam*calm-.18)))
    own=np.clip((grey-pick)*1.5+.5,0,1)[...,None]
    rose=lerp([112,93,93],[179,158,157],.5+.80*(grain-.5)+.60*(fine-.5)-.15*lam*calm); salt=lerp([82,83,86],[170,168,168],.5+.95*(grain-.5)+.75*(fine-.5)-.15*lam*calm)
    rgb=rose*(1-own)+salt*own
    rgb=blend(rgb,np.clip((mica-(.86-.14*grey))*9,0,1)*.50,[52,52,56])
    # thin black threads: many, long, along the beds; a few swell into short dark lenses
    for r,c,wd,s,cut in((52,4,.10,.84,-.05),(105,7,.13,.76,-.12),(200,12,.16,.58,-.16)):
        line=np.abs(flow(rng,r,c,v,u)+.05*flow(rng,80,70,Y,X)); here=np.clip(flow(rng,9,7,v,u)*.8*calm-cut,0,1)
        rgb=blend(rgb,np.exp(-(line/wd)**2)*here*np.clip(.55+.75*fine,0,1)*s,[42,42,45])
    body=np.clip((flow(rng,26,9,v,u)+.6*flow(rng,80,22,v,u)-2.35)*2.0,0,1); rgb=blend(rgb,body*np.clip(.62+1.1*(pick-.5)-.45*np.clip(lam,0,1),0,1),[52,54,57])
    line=np.abs(flow(rng,44,4,v,u)+.08*flow(rng,60,50,Y,X)); here=np.clip(flow(rng,8,4,v,u)*1.2-.7,0,1)
    rgb=blend(rgb,np.exp(-(line/.12)**2)*here*np.clip(1.3*fine+.2,0,1)*.45,[200,188,180])
    rgb=np.clip((rgb-130)*1.12+130,0,255)*.74   # slnko vo scene doske prida vyse tretiny jasu
    return rgb,92+18*(grain-.5),84,(700,700)

def multicolor_oka(rng):
    # Red Multicolor: coarse rose feldspar in anastomosing bands around sharp black lenses; thin rose threads cross the black, thin black threads the rose.
    a,b=flow(rng,2,2,Y,X),flow(rng,2,2,Y,X)
    v=Y+.040*a+.020*flow(rng,5,4,Y,X)+.0060*flow(rng,16,12,Y,X)+.0016*flow(rng,60,50,Y,X); u=X+.05*b+.02*flow(rng,5,5,Y,X)
    ids,_=cells(rng,560,(1.2,1)); tone,pick,kind=per_cell(rng,ids,3); fine=crystals(rng,900,X,Y,.45)
    zone=flow(rng,4,3,Y,X)
    mass=.50*flow(rng,11,4,v,u)+.66*flow(rng,30,7,v,u)+.44*flow(rng,76,15,v,u)
    edge=mass+.10*zone-.16+.40*(pick-.5)                      # each grain decides, so the border is sharp yet frayed
    haze=np.clip(.30*flow(rng,7,5,v,u)+.38*flow(rng,46,12,v,u)-.06,0,.62); dark=np.maximum(np.clip(edge/.14+.5,0,1),np.clip((haze-.75*tone+.18)*5,0,1)*.60)   # hazy zones: loose dark grains among the rose
    def thread(f,g,w,cut):
        d=np.abs(flow(rng,f,g,v,u)+.10*flow(rng,150,70,Y,X)); on=np.clip(1.5*flow(rng,9,5,v,u)+cut,0,1); return np.clip(1.4-d/w,0,1)*on
    rosy=np.maximum(thread(24,5,.13,.6),.9*thread(48,8,.15,.45)); black=np.maximum(thread(30,6,.10,.5),.85*thread(64,11,.13,.45))
    dark=np.clip(dark*(1-.92*rosy*(pick>.15))+(1-dark)*black*(.35+.65*(pick>.3)),0,1)
    rose=lerp([80,43,39],[140,86,78],.12+.76*tone); rose=blend(rose,np.clip((kind-.90)*14,0,1)*.55,[178,136,126]); rose=blend(rose,np.clip((.13-kind)*14,0,1)*.5,[48,36,37])
    ink=lerp([20,21,26],[50,49,55],.10+.8*tone*fine*1.4); ink=blend(ink,np.clip((kind-.965)*30,0,1)*.45,[128,92,88])
    rgb=rose*(1-dark[...,None])+ink*dark[...,None]; rgb*=(.90+.20*fine)[...,None]
    rgb=np.stack([gaussian_filter(rgb[...,c],.45,mode='wrap') for c in range(3)],-1)
    return rgb,92+16*(fine-.5),86,(700,700)

def paradiso_vlakna(rng):
    # Paradiso cut along the flow: maroon and slate laminae, each a few millimetres thick, run side by side in long gentle waves;
    # pale feldspar and black mica are scattered along them grain by grain, no broad drawn band anywhere.
    a,b=flow(rng,2,2,Y,X),flow(rng,2,2,Y,X)
    v=Y+.034*a+.024*flow(rng,5,4,Y,X)+.0085*flow(rng,14,10,Y,X)+.0012*flow(rng,50,36,Y,X); u=X+.05*b
    ids,_=cells(rng,740,(1.7,1)); tone,pick,kind=per_cell(rng,ids,3); fine=crystals(rng,900,X,Y,.42); mica=crystals(rng,560,u,v,.5)
    lam=.62*flow(rng,40,3,v,u)+1.1*flow(rng,100,5,v,u)+1.25*flow(rng,210,9,v,u)
    mass=.80*flow(rng,7,4,v,u)+.45*flow(rng,17,4,v,u); calm=np.clip(.55+.50*flow(rng,6,4,v,u),.12,1.15)
    share=1/(1+np.exp(-1.25*(mass+lam*calm+.10))); share=.5*seed_value(share,ids)+.5*share
    own=np.clip((share-(.08+.84*pick))*1.8+.5,0,1); sl=.52*share+.48*own
    red=lerp([58,37,38],[102,69,69],.10+.78*tone); slate=lerp([36,37,42],[96,96,104],.06+.80*tone*(.40+.9*fine))
    rgb=red*(1-sl[...,None])+slate*sl[...,None]
    line=np.abs(flow(rng,64,4,v,u)+.10*flow(rng,150,40,Y,X)); on=np.clip(.35+.8*flow(rng,9,4,v,u),0,1); rgb=blend(rgb,np.clip(1.3-line/.15,0,1)*on*(.35+.6*pick)*.85,[27,26,31])
    bright=np.clip(.45+.50*flow(rng,60,5,v,u)+.35*flow(rng,12,4,v,u),.05,1)                 # pale grains keep to certain laminae
    rgb=blend(rgb,np.clip((kind-(.965-.085*bright))*24,0,1)*(.16+.30*bright),[158,142,138])
    rgb=blend(rgb,np.clip((mica-.80)*10,0,1)*.68,[29,27,31])
    rgb*=(.86+.28*fine)[...,None]; rgb=np.stack([gaussian_filter(rgb[...,c],.5,mode='wrap') for c in range(3)],-1)
    return rgb,92+16*(fine-.5),86,(700,700)

def paradiso_zrno(rng):
    # The upright cut across the flow: dense brown-black salt and pepper, rose, beige and black grains; short faint streaks and vague patches, no bands.
    a,b=flow(rng,2,2,Y,X),flow(rng,2,2,Y,X)
    v=Y+.04*a+.03*flow(rng,5,5,Y,X)+.012*flow(rng,14,12,Y,X); u=X+.05*b+.02*flow(rng,6,6,Y,X)
    ids,_=cells(rng,560,(1.5,1)); tone,pick,kind=per_cell(rng,ids,3); fine=crystals(rng,880,X,Y,.45); mica=crystals(rng,500,u,v,.55)
    dark=.55*flow(rng,7,5,v,u)+.40*flow(rng,20,9,v,u)+.45*flow(rng,70,16,v,u)
    warm=.60*flow(rng,6,5,v,u)+.35*flow(rng,24,10,v,u)+.30*flow(rng,90,18,v,u)
    pale=np.clip(.40+.40*flow(rng,9,7,v,u)+.35*flow(rng,46,12,v,u),0,1)
    ink=lerp([38,33,34],[74,64,63],.1+.8*tone); rose=lerp([74,50,49],[126,92,88],.1+.8*tone)
    q=np.clip((1/(1+np.exp(-1.2*(warm+.15)))-pick)*1.7+.5,0,1)[...,None]; rgb=ink*(1-q)+rose*q
    rgb=blend(rgb,np.clip((kind-(.95-.22*pale))*14,0,1)*.62,[164,142,128])
    rgb=blend(rgb,np.clip((mica-.70+.10*np.clip(dark,-1,1))*8,0,1)*.80,[25,22,24])
    line=np.abs(flow(rng,60,8,v,u)); rgb=blend(rgb,np.clip(1.3-line/.14,0,1)*np.clip(.8*flow(rng,12,7,v,u),0,1)*(.3+.5*pick)*.7,[30,26,28])
    rgb*=(.90-.09*np.clip(dark,-1.5,1.5)+.20*(fine-.5))[...,None]; rgb=np.stack([gaussian_filter(rgb[...,c],.5,mode='wrap') for c in range(3)],-1)
    return rgb,92+16*(fine-.5),86,(700,700)

def multicolor_temny(rng):
    # Near-black Multicolor: charcoal ground; loose rust-brown grains gather in vague patches without any outline, faint hair-thin threads follow the flow.
    a,b=flow(rng,2,2,Y,X),flow(rng,2,2,Y,X)
    v=Y+.045*a+.018*flow(rng,6,5,Y,X)+.006*flow(rng,18,14,Y,X); u=X+.05*b+.018*flow(rng,5,5,Y,X)
    ids,_=cells(rng,600,(1.3,1)); tone,pick,kind=per_cell(rng,ids,3); fine=crystals(rng,880,X,Y,.45)
    patch=.55*flow(rng,7,4,v,u)+.35*flow(rng,17,8,v,u)+.30*flow(rng,46,16,v,u)+.22*flow(rng,120,36,v,u)
    share=1/(1+np.exp(-1.9*(patch-.95))); share=.5*seed_value(share,ids)+.5*share          # share of rust grains, mostly low
    own=np.clip((share-(.05+.90*pick))*1.6+.5,0,1); rust=.62*share+.38*own*np.clip(share*2.2,0,1)
    ink=lerp([25,26,27],[50,49,49],.10+.8*tone*(.4+.9*fine)); warm=lerp([62,43,37],[112,78,66],.12+.74*tone)
    rgb=ink*(1-rust[...,None])+warm*rust[...,None]
    d=np.abs(flow(rng,40,9,v,u)+.12*flow(rng,140,60,Y,X)); on=np.clip(.9*flow(rng,8,5,v,u)-.05,0,1); rgb=blend(rgb,np.clip(1.3-d/.09,0,1)*on*(.25+.5*pick)*.55,[96,74,68])
    rgb=blend(rgb,np.clip((kind-.965)*30,0,1)*.28,[120,104,98])
    rgb*=(.90+.20*fine)[...,None]; rgb=np.stack([gaussian_filter(rgb[...,c],.55,mode='wrap') for c in range(3)],-1)
    return rgb,92+16*(fine-.5),86,(700,700)

def modra_svrnita(rng):
    # Blue-green black Olive Green: grey-blue feldspar matrix, short sharp blue-black flecks gathered in slanting trains, a few pale threads.
    a,b=flow(rng,2,2,Y,X),flow(rng,3,3,Y,X); v=Y+.022*a+.006*flow(rng,7,6,Y,X); u=X+.03*b
    ids,_=cells(rng,640,(1.9,1)); tone,pick,kind=per_cell(rng,ids,3); fine=crystals(rng,900,X,Y,.45)
    f=seed_value(.16*flow(rng,7,3,v,u)+.44*flow(rng,110,30,v,u)+.66*flow(rng,240,70,v,u),ids)+1.05*(pick-.5)
    rgb=lerp([44,56,55],[90,106,103],.10+.60*tone+.35*fine)
    rgb=blend(rgb,np.clip(.5+.45*flow(rng,5,4,v,u)+.35*flow(rng,40,14,v,u),0,1)*.45,[84,92,78])
    rgb=blend(rgb,np.clip((f+.45)*.80,0,1)*.52,[32,41,42]); rgb=blend(rgb,np.clip((f-.35)*1.5,0,1)*(.34+.36*tone),[15,21,25])
    d=np.abs(flow(rng,44,12,v,u)); on=np.clip(1.1*flow(rng,9,6,v,u)-.05,0,1)
    rgb=blend(rgb,np.clip(1.1-d/.07,0,1)*on*(.15+.75*tone),[128,146,143])
    rgb=blend(rgb,np.clip((kind-.945)*30,0,1)*np.clip(.5-f,0,1),[140,156,152])
    return rgb,92+16*(fine-.5),86,(700,700)

def zelenosiva_tecuca(rng):
    # Viscount-like green-grey: fine streaked mica grain lying along one calm bed, faint wavelets, sparse dark hairlines and pale threads.
    a,b=flow(rng,2,2,Y,X),flow(rng,2,2,Y,X); v=Y+.030*a+.007*flow(rng,5,4,Y,X)+.0028*flow(rng,17,12,Y,X); u=X+.05*b
    grain=crystals(rng,640,X,Y,.5); fine=crystals(rng,900,X,Y,.45); pick=crystals(rng,560,X,Y,.55)
    s1=flow(rng,300,64,v,u); s2=flow(rng,170,30,v,u); w=flow(rng,46,7,v,u); soft=flow(rng,6,3,v,u)
    rgb=lerp([66,72,69],[172,179,172],.52+.55*(grain-.5)+.32*(fine-.5)+.115*s1+.085*s2+.045*w+.03*soft)
    rgb=blend(rgb,np.clip((pick-.70+.10*s1)*5,0,1)*.42,[60,67,66]); rgb=blend(rgb,np.clip((fine-.80-.05*s2)*7,0,1)*.45,[208,214,208])
    for r,c,wd,k,off in((7,3,.075,1.0,.10),(15,4,.080,.95,.25)):
        d=np.abs(flow(rng,r,c,v,u)+.05*flow(rng,150,60,Y,X)); on=np.clip(1.3*flow(rng,6,3,v,u)-off,0,1); rgb=blend(rgb,np.clip(1.2-d/wd,0,1)*on*(.45+.55*pick)*k,[44,50,50])
    d=np.abs(flow(rng,20,4,v,u)); on=np.clip(1.2*flow(rng,6,3,v,u)-.35,0,1); rgb=blend(rgb,np.clip(1.2-d/.05,0,1)*on*(.3+.5*grain)*.7,[206,212,206])
    return rgb,92+16*(grain-.5),84,(700,700)

def siva_teplohneda(rng):
    # Warm grey-brown Impala: cream and rose-beige feldspar, green-grey feldspar and soft brown-black pyroxene of the same small size.
    return *mineral_mosaic(rng,390,[(.27,[168,154,136],[214,202,184]),(.21,[142,120,104],[182,158,140]),(.27,[108,106,94],[146,144,130]),(.25,[42,40,38],[84,78,72])],(1.15,1)),84,(700,700)

def lom_biely(rng):
    # Freshly split face: crushed lilac-white grain with scattered dark mica points.
    grain=crystals(rng,330,X,Y,.6); fine=crystals(rng,640,X,Y,.5); pick=crystals(rng,300,X,Y,.55); d=flow(rng,14,14,Y,X)
    rgb=lerp([92,88,102],[182,176,186],.10+.90*grain); rgb=blend(rgb,np.clip((fine-.72)*4,0,1)*.55,[226,222,228])
    rgb=blend(rgb,np.clip((pick-(.74-.05*d))*7,0,1)*.80,[40,38,52])
    return rgb,120+20*(grain-.5),84,(700,700)

def zlato_tepane(rng):
    # Leaf gilding in deep shade of orange: small hammered dents, amber hollows, bright yellow rims.
    a=flow(rng,9,9,Y,X); ids,_=cells(rng,120); tone,pick=per_cell(rng,ids,2); soft=gaussian_filter(tone,5,mode='wrap'); fine=flow(rng,190,190,Y,X)
    gy,gx=np.gradient(gaussian_filter(tone,3.5,mode='wrap')); rim=np.clip((gy+gx)*26,-1,1)
    rgb=lerp([196,102,6],[246,164,24],.45+.75*(soft-.5)+.17*a+.35*rim+.05*fine); rgb=blend(rgb,np.clip(-a-.25,0,1)*.5,[150,96,10]); rgb=blend(rgb,np.clip(rim-.45,0,1)*.45,[255,206,84])
    rgb*=np.array([.93,.92,.28],'f')
    return rgb,86+26*(soft-.5)-20*rim,84,(700,700)

def orion_hnedy(rng):
    # Dark brown-grey granite: near-black and brown grains, small bent cream feldspars in loose clusters, vague rust patches, faint oblique streaks.
    a,b=flow(rng,2,2,Y,X),flow(rng,2,2,Y,X)
    v=Y+.03*a+.018*flow(rng,5,5,Y,X)+.007*flow(rng,16,14,Y,X); u=X+.04*b+.015*flow(rng,6,6,Y,X)
    ids,_=cells(rng,680,(1.4,1)); tone,pick,kind=per_cell(rng,ids,3); fine=crystals(rng,900,X,Y,.45); mica=crystals(rng,520,u,v,.5)
    dark=.75*flow(rng,9,3,v,u)+.50*flow(rng,28,6,v,u)+.35*flow(rng,80,18,v,u)
    warm=.75*flow(rng,5,4,v,u)+.40*flow(rng,18,9,v,u); rust=np.clip(.75*flow(rng,8,4,v,u)+.35*flow(rng,30,14,v,u)-1.15,0,1)
    ink=lerp([47,48,49],[82,82,82],.08+.8*tone); brown=lerp([69,61,53],[109,97,84],.1+.8*tone)
    q=np.clip((1/(1+np.exp(-.65*(warm-.05)))-pick)*1.6+.5,0,1)[...,None]; rgb=ink*(1-q)+brown*q
    rgb=blend(rgb,rust*np.clip(1.15-pick,0,1)*.48,[124,90,70])
    # cream feldspars: short curved threads between the grains, only inside their clusters
    clus=np.clip(.52+.45*flow(rng,11,8,v,u)+.35*flow(rng,34,20,v,u),.04,1)
    thread=np.abs(flow(rng,170,120,v,u)); on=np.clip(flow(rng,120,120,Y,X)*.9-.05,0,1)
    rgb=blend(rgb,np.clip(1.25-thread/.16,0,1)*on*clus*.8,[182,172,154])
    rgb=blend(rgb,np.clip((kind-(.985-.05*clus))*30,0,1)*.55*clus,[172,162,148])
    # hair-thin pale wisps, broken, along the flow
    wisp=np.abs(flow(rng,26,5,v,u)+.10*flow(rng,150,60,Y,X)); ow=np.clip(.9*flow(rng,9,5,v,u)-.45,0,1)
    rgb=blend(rgb,np.clip(1.25-wisp/.06,0,1)*ow*(.35+.6*pick)*.6,[172,169,163])
    rgb=blend(rgb,np.clip((mica-.84+.10*np.clip(dark,-1,1))*8,0,1)*.6,[26,26,27])
    rgb*=(.96-.065*np.clip(dark,-1.5,1.5)+.22*(fine-.5))[...,None]; rgb=np.stack([gaussian_filter(rgb[...,c],.5,mode='wrap') for c in range(3)],-1)
    return rgb,92+16*(fine-.5),86,(700,700)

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
    # Black gneiss folded into salmon-brown granite: long black lenses lie along the bed, their ends fraying into
    # fibres, and the crystals of the pink part blur every edge.
    wy=.075*fbm(rng,2,2,Y,X)+.022*fbm(rng,5,4,Y,X)+.006*fbm(rng,16,12,Y,X); wx=.05*fbm(rng,3,3,Y,X)
    field=_tahy(rng,Y+wy,X+wx)
    grain=crystals(rng,560,X,Y,.6)-.5; pick=crystals(rng,430,X,Y,.5)-.5
    bed=field(44,120); lens=field(17,62); fibre=field(4,64); hair=field(1.7,34)
    mix=.62*bed+.66*lens+.36*fibre+.20*hair
    rgb=lerp([25,23,26],[56,48,49],np.clip(.35+.9*grain+.16*hair,0,1))
    pink=np.clip(.52+.62*mix+.95*pick,0,1)
    rgb=blend(rgb,pink*.92,lerp([92,60,48],[170,116,94],np.clip(.45+1.0*grain+.14*fibre,0,1)))
    rgb=blend(rgb,np.clip((-.9*fibre-.5*hair-.75)*1.1,0,1)*.55,[34,31,34])
    rgb=blend(rgb,np.clip((.8*fibre+.6*hair+1.2*pick-1.5)*1.2,0,1)*.45,[176,134,114])
    return rgb+rng.normal(0,1,(N,N)).astype('f')[...,None]*1.8, 92+15*grain, 84

def zlata_zrnita(rng):
    # Kashmir Gold: a sandy, close grain drawn out along the bed, thin rusty threads that run and break off,
    # paler and more golden bands side by side, small garnet specks.
    wy=.020*fbm(rng,3,2,Y,X)+.006*fbm(rng,8,5,Y,X)+.002*fbm(rng,24,12,Y,X); field=_tahy(rng,Y+wy,X)
    grain=crystals(rng,560,X,Y,.6)-.5; pick=crystals(rng,430,X,Y,.5)-.5; fine=crystals(rng,860,X,Y,.6)-.5
    band=field(38,300); streak=field(3.2,46); thread=field(1.1,20); fleck=field(1.5,4)
    rgb=lerp([176,156,120],[232,218,188],np.clip(.55+.75*grain+.35*fine+.08*streak,0,1))
    rgb=blend(rgb,np.clip((.9*pick-.12*band-.10)*2.4,0,1)*.55,[168,160,144])
    gold=np.clip(.30+.20*band+.22*streak+.16*fleck+.5*fine,0,1); rgb=blend(rgb,gold*.60,[196,148,80])
    rust=np.clip((.70*thread+.45*streak+.30*band+.45*fleck+1.3*fine+.5*pick-1.25)*.85,0,1); rgb=blend(rgb,rust*.72,[124,82,44])
    rgb=blend(rgb,np.clip((pick+.18*fleck-.55)*6,0,1)*.6,[92,70,54])
    return rgb+rng.normal(0,1,(N,N)).astype('f')[...,None]*1.6, 92+15*grain, 82

def siva_vlnita(rng):
    # Viscont of thin level waves: a dark grey-green ground crossed by fine pale seams that swell, fork and sink.
    wy=.030*fbm(rng,4,3,Y,X)+.014*fbm(rng,10,8,Y,X)+.0045*fbm(rng,26,20,Y,X); wx=.02*fbm(rng,4,4,Y,X)
    field=_tahy(rng,Y+wy,X+wx)
    grain=crystals(rng,680,X,Y,.6)-.5; pick=crystals(rng,540,X,Y,.5)-.5
    layer=field(9,190); seam=field(3.0,70); hair=field(1.3,30)
    t=np.clip(.36+.13*layer+.17*seam+.12*hair+.55*grain,0,1)
    rgb=lerp([40,46,50],[160,168,170],t)
    rgb=blend(rgb,np.clip((.95*seam+.45*hair+.5*pick-1.15)*1.1,0,1)*.65,[196,202,202])
    rgb=blend(rgb,np.clip((-.8*seam-.4*layer+.7*pick-.8)*1.3,0,1)*.6,[28,33,37])
    return rgb+rng.normal(0,1,(N,N)).astype('f')[...,None]*1.6, 92+15*grain, 84

def siva_vlnena(rng,low=(44,49,55),high=(176,183,188),black=(28,31,36)):
    # Grey gneiss of short folded fibres: pale quartz strokes and black mica strokes lie side by side, the
    # folds tighten and loosen, a few white seams run through.
    wy=.026*fbm(rng,3,2,Y,X)+.009*fbm(rng,8,5,Y,X)+.0035*fbm(rng,22,14,Y,X); wx=.03*fbm(rng,4,4,Y,X)
    field=_tahy(rng,Y+wy,X+wx)
    grain=crystals(rng,640,X,Y,.6)-.5; pick=crystals(rng,520,X,Y,.5)-.5
    stroke=field(1.7,6); layer=field(4.5,60); bed=field(22,150); seam=field(2.6,80)
    t=np.clip(.44+.17*stroke+.08*layer+.05*bed+.75*grain,0,1)
    rgb=lerp(list(low),list(high),t)
    rgb=blend(rgb,np.clip((-.8*stroke-.45*layer+.9*pick-.85)*1.4,0,1)*.7,list(black))
    rgb=blend(rgb,np.clip((.9*seam+.35*stroke+.6*pick-1.75)*1.5,0,1)*.7,[208,212,214])
    return rgb+rng.normal(0,1,(N,N)).astype('f')[...,None]*1.6, 92+15*grain, 84

def fialovosiva_vlnena(rng):
    # The same folded gneiss with a violet cast (Bahama).
    return siva_vlnena(rng,(58,57,70),(158,157,174),(34,33,44))

def multicolor_oblaky(rng):
    # Multicolor as laid on the slab: wide, even rose fields of small grain; the black gathers only here and there, its borders melting grain by grain.
    a,b=flow(rng,2,2,Y,X),flow(rng,2,2,Y,X)
    v=Y+.060*a+.026*flow(rng,5,5,Y,X)+.010*flow(rng,17,15,Y,X)+.003*flow(rng,60,56,Y,X); u=X+.060*b+.026*flow(rng,5,5,Y,X)+.010*flow(rng,17,15,Y,X)
    ids,_=cells(rng,640,(1.15,1)); tone,pick,kind=per_cell(rng,ids,3); fine=crystals(rng,880,X,Y,.5)
    cloud=.78*flow(rng,5,3,v,u)+.46*flow(rng,14,6,v,u)+.40*flow(rng,40,12,v,u)+.32*flow(rng,110,30,v,u)-.26
    wisp=np.clip(1-np.abs(flow(rng,15,5,v,u)+.1*flow(rng,70,50,Y,X))/.10,0,1)*np.clip(flow(rng,5,4,v,u)*1.2,0,1)
    share=np.clip(1/(1+np.exp(-2.5*cloud))+.42*wisp,0,1); share=.6*seed_value(share,ids)+.4*share
    own=np.clip((share-(.03+.94*pick))*1.8+.5,0,1); dark=.50*share+.50*own
    warm=np.clip(.5+.30*flow(rng,5,4,v,u)+.22*flow(rng,40,30,v,u),0,1)
    rose=lerp([82,57,53],[134,97,90],.10+.55*tone+.35*warm)
    rose=blend(rose,np.clip((kind-.78)*8,0,1)*.60,[56,46,46]); rose=blend(rose,np.clip((.15-kind)*9,0,1)*.55,[190,152,144])
    black=lerp([30,31,34],[62,59,61],.15+.85*tone*fine*1.5); black=blend(black,np.clip((kind-.84)*8,0,1)*.5,[104,78,74])
    rgb=rose*(1-dark[...,None])+black*dark[...,None]; rgb*=(.90+.20*fine)[...,None]
    rgb=np.stack([gaussian_filter(rgb[...,c],.45,mode='wrap') for c in range(3)],-1)
    return rgb,92+16*(fine-.5),84,(700,700)

def himalaya_prudy(rng):
    # Aurora: salmon feldspar and charcoal biotite beds running along the slab. Only the share of salmon grains drifts,
    # from pure salmon fields through a speckled mix to dark beds that carry thin salmon threads.
    a,b=flow(rng,2,2,Y,X),flow(rng,2,3,Y,X); v=Y+.055*a+.022*flow(rng,5,3,Y,X)+.006*flow(rng,14,9,Y,X); u=X+.05*b
    pick=crystals(rng,560,X,Y,.5); grain=crystals(rng,480,X,Y,.55); fine=crystals(rng,880,X,Y,.45); streak=flow(rng,190,34,v,u)
    f=.80*flow(rng,5,2,v,u)+.55*flow(rng,13,4,v,u)+.30*flow(rng,34,7,v,u)+.20*flow(rng,95,13,v,u)+.42*flow(rng,230,70,v,u)+.36*flow(rng,430,170,v,u)-.52
    soft=np.clip(.9+.8*flow(rng,3,3,Y,X),.9,3.0)                     # how wide the speckled passage is, varies over the slab
    share=1/(1+np.exp(-(f-.06)*3.6/soft)); own=np.clip((share-.90*pick-.05)*2.6+.5,0,1); w=.22*share+.78*own
    dark=lerp([22,22,24],[58,55,55],.20+.75*grain+.12*streak); rose=lerp([106,72,60],[176,126,109],.12+.62*grain+.30*(fine-.5)+.07*streak)
    rgb=dark*(1-w)[...,None]+rose*w[...,None]
    for r,c,k,off in((13,4,1.,-.15),(27,6,.95,-.10),(58,9,.75,.10)):                   # threads in the dark beds
        g=flow(rng,r,c,v,u); d=np.abs(g)/(.085+.075*np.clip(flow(rng,9,5,v,u),-1,1.5)); on=np.clip(1.3*flow(rng,5,3,v,u)-off,0,1)
        rgb=blend(rgb,np.clip(1.25-d,0,1)*on*(1-share)*(.45+.55*pick)*k,[160,100,82])
    rgb=blend(rgb,np.clip((fine-.80)*7,0,1)*w*.45,[212,166,148])
    rgb=blend(rgb,np.clip((crystals(rng,700,X,Y,.5)-.80)*8,0,1)*w*.80,[40,33,32])
    fl=seed_value(streak+.9*flow(rng,330,90,v,u),cells(rng,560)[0]); rgb=blend(rgb,np.clip((fl-.75-.35*flow(rng,8,5,Y,X))*2.0,0,1)*w*.75,[44,37,37])
    rgb=blend(rgb,np.clip((fine-.88)*8,0,1)*(1-w)*.45,[128,124,124])
    return rgb,92+16*(grain-.5),84,(700,700)

def lom_modrocierny(rng):
    # Split face of black gabbro: blue-grey bruised grain over dark, crushed crystals in short horizontal steps.
    grain=crystals(rng,300,X,Y,.6); fine=crystals(rng,640,X,Y,.5); s=flow(rng,110,46,Y+.01*flow(rng,6,6,Y,X),X); c=flow(rng,14,9,Y,X)
    rgb=lerp([20,21,27],[88,93,104],.34+.42*(grain-.5)+.30*(fine-.5)+.17*s+.13*c)
    rgb=blend(rgb,np.clip((fine-.80-.05*s)*6,0,1)*.6,[132,140,152])
    return rgb,120+20*(grain-.5),84,(700,700)

def impala_portal(rng):
    # Fine dark gabbro: even charcoal ground, crowded short grey feldspar laths, a few pale glints; no clouds.
    a=crystals(rng,400,X,Y,.6); b=crystals(rng,560,X,Y,.55); c=crystals(rng,300,X,Y,.6); fine=crystals(rng,900,X,Y,.45); m=flow(rng,9,9,Y,X)
    rgb=lerp([26,30,30],[97,100,103],.10+.55*a+.35*fine)
    rgb=blend(rgb,np.clip((b-.60)*4,0,1)*.72,[135,139,143])
    rgb=blend(rgb,np.clip((c-.80-.02*m)*7,0,1)*.65,[167,171,174])
    rgb=blend(rgb,np.clip((.20-b)*5,0,1)*.80,[18,21,22])
    rgb=blend(rgb,np.clip((fine-.93)*14,0,1)*.7,[214,218,218])
    return rgb,86+14*(a-.5),84,(700,700)

def biela_zilkovana(rng):
    # Polished white slab: milky ground, a loose net of hair-fine grey veins, here and there a wider smoky branch.
    wx,wy=.022*flow(rng,3,3,Y,X)+.006*flow(rng,11,11,Y,X)+.0016*flow(rng,42,42,Y,X),.022*flow(rng,3,3,Y,X)+.006*flow(rng,11,11,Y,X)+.0016*flow(rng,42,42,Y,X)
    y,x=Y+wy,X+wx; cloud=flow(rng,4,4,Y,X); fine=crystals(rng,700,X,Y,.8); gate=flow(rng,5,5,Y,X); gate2=flow(rng,4,4,Y,X)
    rgb=lerp([225,231,242],[237,242,252],.5+.22*cloud+.25*(fine-.5))
    def web(r,wd,on,k,tint):
        f=flow(rng,r,r,y,x); gy,gx=np.gradient(f); d=np.abs(f)/(np.hypot(gy,gx)*N+1e-3)      # distance to the vein in tile units
        return blend(rgb,np.exp(-(d/wd)**1.3)*np.clip(on,0,1)*k,tint)
    vary=np.clip(.7+.5*flow(rng,16,16,Y,X),.15,1.6)
    rgb=web(3,.0105*np.clip(.6+.5*gate,.25,1.5),gate2*.9+.05,.26,[176,181,186])
    rgb=web(4,.0021*vary,.75*gate+.55,.62,[158,162,164])
    rgb=web(6,.0015*vary,.8*gate2+.35,.60,[160,163,164])
    rgb=web(9,.0010*vary,.8*flow(rng,6,6,Y,X)+.05,.52,[166,168,168])
    rgb=blend(rgb,np.clip((crystals(rng,90,X,Y,1.6)-.955)*14,0,1)*.12,[178,182,186])
    return rgb,92+8*(fine-.5),88,(700,700)

def olive_verde_zrno(rng):
    a=flow(rng,2,2,Y,X); v=Y+.012*a+.0045*flow(rng,14,10,Y,X)+.0016*flow(rng,60,44,Y,X); u=X+.012*flow(rng,2,2,Y,X)+.006*flow(rng,16,12,Y,X)
    ids,_=cells(rng,460,(2.0,1)); tone,pick,kind=per_cell(rng,ids,3); fine=crystals(rng,900,X,Y,.5)
    big,_=cells(rng,74,(1.7,1)); bt,bk=per_cell(rng,big,2)                      # large feldspar laths, only a hint of their own tone
    bt=gaussian_filter(at(bt,X+.0035*flow(rng,40,40,Y,X),Y+.0035*flow(rng,40,40,Y,X)),3,mode='wrap'); bk=gaussian_filter(at(bk,X+.0035*flow(rng,40,40,Y,X),Y+.0035*flow(rng,40,40,Y,X)),3,mode='wrap')
    # mica gathers in short crooked chains between the laths; each grain decides for itself
    net=np.exp(-(np.abs(flow(rng,34,20,v,u))/.17)**2)*np.clip(.55+.75*flow(rng,7,5,v,u),0,1.2)
    bed=.30*flow(rng,10,4,v,u)+.42*flow(rng,46,17,v,u)+.50*flow(rng,120,46,v,u)
    share=1/(1+np.exp(-1.25*(bed-.62)))+.62*net; share=.5*seed_value(share,ids)+.5*share
    dark=np.clip((share-(.05+.95*pick))*1.9+.42,0,1)
    rgb=lerp([72,83,86],[116,126,130],.45+.42*(bt-.5)+.50*(tone-.5)+.20*(fine-.5)+.07*flow(rng,18,7,v,u))
    rgb=blend(rgb,np.clip((bk-.60)*3,0,1)*.34,[112,108,116])                    # a few laths lean to violet grey
    rgb=blend(rgb,dark*(.62+.30*(1-tone)),[34,43,49])
    rgb=blend(rgb,np.clip((kind-.955)*30,0,1)*(1-dark)*.55,[150,160,164]); rgb=blend(rgb,np.clip((.05-kind)*30,0,1)*.55,[26,33,37])
    rgb=np.stack([gaussian_filter(rgb[...,c],.6,mode='wrap') for c in range(3)],-1)
    return rgb,92+16*(fine-.5),84,(700,700)

def galaxy_jemna(rng):
    H=X.shape[0];mm=H/700;fine=crystals(rng,900,X,Y,.5)
    s1,s2=np.zeros((H,H)),np.zeros((H,H))
    def iskry(A,n,r0,r1,sila):
        for x,y,r,a,e,k in zip(rng.random(n)*H,rng.random(n)*H,(r0+(r1-r0)*rng.random(n)**2.2)*mm,rng.random(n)*np.pi,.5+.5*rng.random(n),sila*(.35+.65*rng.random(n))):
            w=int(np.ceil(r+2));i=np.arange(int(y)-w,int(y)+w+1);j=np.arange(int(x)-w,int(x)+w+1);v,u=np.meshgrid(i-y,j-x,indexing='ij');p,q=u*np.cos(a)+v*np.sin(a),(-u*np.sin(a)+v*np.cos(a))/e
            m=np.clip((r-np.maximum(np.hypot(p,q),1.12*np.abs(p*.8+q*.5)))+.5,0,1)*k;I,J=np.ix_(i%H,j%H);A[I,J]=np.maximum(A[I,J],m)
    iskry(s1,5200,.45,1.25,1.);iskry(s2,30000,.25,.55,.6)
    warm=rng.random((8,8));rgb=lerp([15,16,18],[23,24,26],.5+.5*(fine-.5)+.08*flow(rng,40,40,Y,X))
    rgb=blend(rgb,s2*.42,[92,92,92]);rgb=blend(rgb,s1*.80,[158,152,142])
    return rgb,60+10*(fine-.5),60,(700,700)

def piesok_sivy(rng):
    # Sandblasted black granite: even mid grey, soft bruised mottling a few millimetres wide, faint darker pits.
    a=crystals(rng,380,X,Y,.6); fine=crystals(rng,760,X,Y,.5); m=flow(rng,150,150,Y,X); c=flow(rng,10,8,Y,X)
    rgb=lerp([86,85,83],[146,145,142],.50+.24*(a-.5)+.20*(fine-.5)+.06*m+.02*c)
    rgb=blend(rgb,np.clip((.16-fine)*6,0,1)*.35,[72,71,70])
    return rgb,170+16*(a-.5),84,(700,700)

def viscont_prudy(rng):
    # Migmatite: pale pinkish ground, dense blue-grey flow lines folded into eddies and tight S-bends.
    F=lambda r,a=None:flow(rng,r,r if a is None else a,Y,X)
    wx,wy=.058*F(4)+.028*F(9)+.0130*F(20)+.0042*F(46),.058*F(4)+.028*F(9)+.0130*F(20)+.0042*F(46)
    y,x=Y+wy,X+wx;f=lambda ry,rx:flow(rng,ry,rx,y,x)
    fine=crystals(rng,640,X,Y,.8);gr=crystals(rng,330,X,Y,1.0)
    dens=np.clip(.62+.32*f(12,8)+.26*F(22),0,1)                       # where the grey streams gather
    a,b,c=f(34,9),f(74,16),f(150,28)
    ln=lambda v,w:np.exp(-(np.abs(v)/w)**1.4)
    rgb=lerp([222,220,224],[250,241,237],np.clip(.55+.3*f(7,4)+.35*(gr-.5),0,1))
    rgb=blend(rgb,np.clip(f(4,3)-.55,0,1)*np.clip(1-dens*1.2,0,1)*.5,[236,214,206])          # pink feldspar lenses
    rgb=blend(rgb,dens**1.3*.46,[156,161,172])
    rgb=blend(rgb,ln(a,.20)*(.40+.52*dens),[98,104,117])
    rgb=blend(rgb,ln(b,.27)*(.42+.42*dens),[86,92,105])
    rgb=blend(rgb,ln(c,.30)*(.36+.28*dens),[94,100,111])
    rgb=blend(rgb,ln(b-.9,.22)*np.clip(1-dens,0,1)*.35,[248,243,241])
    rgb=blend(rgb,np.clip((gr-.80)*5,0,1)*(.10+.38*dens),[84,92,106])
    rgb=rgb*np.array([.735,.725,.72])+(fine-.5)[...,None]*13
    return rgb,92+8*(fine-.5),88,(700,700)

def _hot(rgb,s=.5):return np.stack([gaussian_filter(rgb[...,c],s,mode='wrap') for c in range(3)],-1)

def modra_zrnita(rng):
    # Vizag/Orion blue: dark indigo and violet strands drawn out along the stone, fine blue needles between them, dusty violet clouds.
    a,b=flow(rng,2,2,Y,X),flow(rng,2,2,Y,X); v=Y+.016*a+.007*flow(rng,4,3,Y,X)+.0009*flow(rng,16,9,Y,X)+.0007*flow(rng,120,60,Y,X); u=X+.03*b
    ids,_=cells(rng,800,(2.4,1)); tone,pick,kind=per_cell(rng,ids,3); fine=crystals(rng,950,X,Y,.45)
    needles=.60*flow(rng,150,26,v,u)+.55*flow(rng,300,60,v,u)
    share=1/(1+np.exp(-1.0*(.30*flow(rng,9,2,v,u)+.35*flow(rng,40,6,v,u)+needles))); share=.55*seed_value(share,ids)+.45*share
    pale=.50*share+.50*np.clip((share-(.05+.90*pick))*1.5+.5,0,1)
    rgb=lerp([50,58,112],[78,98,166],pale*2*(.82+.36*tone)); rgb=blend(rgb,np.clip(pale*2-1,0,1)*(.60+.45*tone),[112,140,214])
    violet=np.clip(.30+.75*flow(rng,6,3,v,u)+.55*flow(rng,46,8,v,u),0,1); rgb=blend(rgb,violet*(.30+.40*kind),[78,76,122])
    s1=np.clip(.30*flow(rng,60,5,v,u)+.62*flow(rng,170,15,v,u)+.70*flow(rng,340,42,v,u)-.05+.42*flow(rng,5,2,v,u),0,1.1); s2=np.clip(1.1*flow(rng,210,16,v,u)-.45,0,1)
    dark=np.clip(s1*.80+s2*.45,0,1); rgb=blend(rgb,dark*(.30+.68*pick),[44,42,76])
    rgb=blend(rgb,np.clip((kind-.93)*18,0,1)*(1-.7*dark)*.45,[136,160,222]); rgb*=(.84+.18*tone+.16*fine)[...,None]
    return _hot(rgb,.45),92+16*(fine-.5),84,(700,700)

def paradiso_pruhy(rng):
    # Paradiso slab cut along the flow: hundreds of thin black, wine and rose laminae run the whole length, bunch together, part round grey speckled eyes; beaded pale threads, one-off apricot.
    a,b=flow(rng,2,2,Y,X),flow(rng,2,2,Y,X)
    v=Y+.040*a+.036*flow(rng,3,3,Y,X)+.0085*flow(rng,9,8,Y,X)+.0011*flow(rng,34,26,Y,X)+.0005*flow(rng,160,70,Y,X); u=X+.04*b
    ids,_=cells(rng,980,(1.7,1)); tone,pick,kind=per_cell(rng,ids,3); fine=crystals(rng,1050,X,Y,.42)
    eye=np.clip(1.3*flow(rng,5,3,v,u)-.72,0,1); calm=np.clip(1.3*flow(rng,6,2,v,u)-.40,0,1)*(1-eye)
    mass=1.0*flow(rng,11,1,v,u)+.55*flow(rng,28,1,v,u)
    lam=.80*flow(rng,64,1,v,u)+1.10*flow(rng,140,2,v,u)+.85*flow(rng,280,4,v,u)
    w=lam*(1-.75*eye)*(1-.70*calm); share=1/(1+np.exp(-1.7*(.65*mass+.85*w+.9*eye-.8*calm+.42))); share=np.clip(share+.75*(pick-.5)*(share*(1-share)*4),0,1); share=.5*share+.5*np.clip((share-(.1+.8*pick))*1.8+.5,0,1)
    red=lerp([70,43,49],[112,68,76],np.clip(.5+.42*w,0,1)*.75+.25*tone); slate=lerp([38,38,47],[80,79,92],np.clip(.48+.40*flow(rng,90,2,v,u)*(1-eye),0,1)*.62+.38*tone)
    slate=blend(slate,eye*np.clip((kind-.70)*4,0,1)*.46,[134,130,140]); slate=blend(slate,eye*np.clip((.26-kind)*6,0,1)*.7,[30,31,38])
    rgb=red*(1-share[...,None])+slate*share[...,None]
    free=(1-.70*eye)*(1-.60*calm)
    for n,c,g,k in((46,.10,.90,[24,20,27]),(96,.13,.85,[28,24,31]),(170,.16,.70,[30,26,33])):
        d=np.abs(flow(rng,n,1,v,u)); on=np.clip(.62+.9*flow(rng,9,2,v,u),0,1); rgb=blend(rgb,np.clip(1.5-d/c,0,1)*on*free*g*(.62+.45*tone),k)
    p=np.abs(flow(rng,60,1,v,u)); op=np.clip(.50+.9*flow(rng,10,2,v,u),0,1); rgb=blend(rgb,np.clip(1.4-p/.10,0,1)*op*free*.48*(.5+.7*tone),[172,118,124])
    q=np.abs(flow(rng,22,1,v,u)+.03*flow(rng,200,120,Y,X)); oq=np.clip(1.1*flow(rng,6,3,v,u)-.35,0,1)*np.clip(np.hypot(*np.gradient(gaussian_filter(q,1.2,mode='wrap')))/.012,0,1)**2; rgb=blend(rgb,np.clip(1.4-q/.035,0,1)*oq*np.clip(.25+1.1*pick,0,1)*.75,[176,166,174])
    apr=np.clip(.75*flow(rng,6,2,v,u)+.40*flow(rng,40,6,v,u)-1.75,0,1)*1.6; rgb=blend(rgb,np.clip(apr,0,1)*np.clip(1.2-pick,0,1)*.60,[158,110,96])
    rgb=blend(rgb,np.clip((kind-.94)*20,0,1)*.38,[160,150,158]); rgb=blend(rgb,np.clip((.07-kind)*24,0,1)*.55,[27,25,32]); rgb*=(.82+.36*fine)[...,None]
    return _hot(rgb,.45),92+16*(fine-.5),86,(700,700)

def paradiso_viry(rng):
    # The same Paradiso cut across the flow: wine and slate grain curled into tight eddies, dark hair-lines run round them, beige feldspar in clouds.
    a,b=flow(rng,3,3,Y,X),flow(rng,3,3,Y,X)
    v=Y+.070*a+.045*flow(rng,6,6,Y,X)+.013*flow(rng,15,15,Y,X)+.003*flow(rng,40,40,Y,X); u=X+.070*b+.045*flow(rng,6,6,Y,X)
    ids,_=cells(rng,640,(1.5,1)); tone,pick,kind=per_cell(rng,ids,3); fine=crystals(rng,880,X,Y,.45); mica=crystals(rng,520,u,v,.55)
    lam=.75*flow(rng,22,4,v,u)+.85*flow(rng,52,7,v,u)+.70*flow(rng,120,14,v,u); mass=.45*flow(rng,6,4,v,u)
    share=1/(1+np.exp(-1.25*(mass+lam-.05))); share=.5*seed_value(share,ids)+.5*share; own=np.clip((share-(.08+.84*pick))*1.8+.5,0,1); sl=.5*share+.5*own
    red=lerp([70,46,50],[122,84,89],.10+.80*tone); slate=lerp([36,35,42],[88,82,92],.08+.80*tone)
    rgb=red*(1-sl[...,None])+slate*sl[...,None]
    pale=np.clip(.30+.55*flow(rng,8,6,v,u)+.40*flow(rng,40,9,v,u),0,1); rgb=blend(rgb,np.clip((kind-(.95-.26*pale))*13,0,1)*.62,[176,152,148])
    d=np.abs(flow(rng,34,4,v,u)+.05*flow(rng,150,60,Y,X)); on=np.clip(.45+.9*flow(rng,9,7,v,u),0,1); rgb=blend(rgb,np.clip(1.3-d/.11,0,1)*on*.78*(.5+.5*pick),[26,22,29])
    rgb=blend(rgb,np.clip((mica-.74)*8,0,1)*.70,[27,24,30]); rgb*=(.90+.20*(fine-.5))[...,None]
    return _hot(rgb),92+16*(fine-.5),86,(700,700)

def siva_jemna_sol(rng):
    # Fine blue-grey salt and pepper: white feldspar, blue-grey quartz and black mica of one even size, no clouds.
    ids,_=cells(rng,430,(1.15,1)); tone,pick,kind=per_cell(rng,ids,3); fine=crystals(rng,820,X,Y,.5); ids2,_=cells(rng,620,(1.1,1)); t2,p2,k2=per_cell(rng,ids2,3)
    drift=.05*flow(rng,6,6,Y,X)+.10*flow(rng,60,55,Y,X); w=np.clip((pick-.44+drift)*9,0,1); rgb=lerp([112,117,134],[158,163,180],.1+.8*t2)*(1-w[...,None])+lerp([186,188,196],[232,232,236],.1+.8*tone)*w[...,None]
    rgb=blend(rgb,np.clip((.17-kind+drift*.5)*22,0,1)*.90,[44,48,64]); rgb=blend(rgb,np.clip((p2-.90)*16,0,1)*.72,[52,56,74]); rgb=blend(rgb,np.clip((k2-.955)*24,0,1)*.30,[190,170,172])
    rgb*=(.90+.20*fine)[...,None]
    return _hot(rgb,.55),100+16*(fine-.5),86,(700,700)

def himalaya_zrnita(rng):
    # Copper feldspar is sown grain by grain: only its share drifts along folded beds, so no colour patch has an edge.
    fold=.040*flow(rng,2,2,Y,X)+.011*flow(rng,3,5,Y,X)+.0022*flow(rng,7,9,Y,X); v=Y+fold; u=X+.03*flow(rng,2,2,Y,X)
    grain=crystals(rng,560,X,Y,.55); pick=crystals(rng,500,X,Y,.55); fine=crystals(rng,900,X,Y,.45); hue=crystals(rng,360,X,Y,.8)
    swath=.80*flow(rng,5,2,v,u)+.50*flow(rng,11,2,v,u)+.30*flow(rng,24,7,v,u)+.22*flow(rng,70,24,v,u)
    share=1/(1+np.exp(-2.6*(swath+.06)))
    own=np.clip((share*.86-pick)*2.4+.42,0,1)
    dark=lerp([41,39,38],[70,66,64],np.clip(.45+.8*(grain-.5)+.75*(fine-.5),0,1))
    copper=lerp([72,46,38],[152,98,76],np.clip(.5+.85*(grain-.5)+.8*(fine-.5),0,1)); copper=blend(copper,np.clip((hue-.72)*3,0,1)*.6,[146,68,45]); copper=blend(copper,np.clip((.22-hue)*4,0,1)*.45,[112,96,86])
    rgb=dark*(1-own[...,None]*.93)+copper*own[...,None]*.93
    # thin copper threads crossing the black beds
    line=np.abs(flow(rng,9,2,v,u)+.10*flow(rng,40,30,Y,X)); rgb=blend(rgb,np.exp(-(line/.055)**2)*np.clip(flow(rng,5,4,Y,X)*1.2-.1,0,1)*np.clip(.2+1.1*pick,0,1)*.55,[126,72,52])
    # black mica flecks stretched along the bed, thickest inside the copper zones
    lam=.8*flow(rng,250,85,v,u)+.6*flow(rng,420,150,v,u)+1.1*(grain-.5); rgb=blend(rgb,np.clip((lam-.40-.35*flow(rng,7,4,v,u))*1.4,0,1)*np.clip(.35+fine,0,1)*.80,[33,32,32])
    pale=np.clip((fine-.93)*14,0,1)*np.clip((grain-.35)*2,0,1); rgb=blend(rgb,pale*.45,[156,138,126])
    return rgb,90+16*(grain-.5),86,(700,700)

def assoluto_zrnity(rng):
    # Near-black dolerite: interlocked dark laths with a few grey feldspar glints; the tone never drifts over the slab.
    grain=crystals(rng,620,X,Y,.6); fine=crystals(rng,980,X,Y,.5); lath=flow(rng,300,300,Y,X)
    t=np.clip(.42+.55*(grain-.5)+.55*(fine-.5)+.10*lath,0,1)
    rgb=lerp([30,31,30],[49,50,48],t); rgb=blend(rgb,np.clip((fine-.94)*16,0,1)*np.clip((grain-.4)*2,0,1)*.35,[74,75,73])
    rgb=blend(rgb,np.clip((.14-grain)*7,0,1)*.5,[25,26,25])
    return rgb,86+14*(grain-.5),84,(700,700)

def _strhnute(pole, uhol, kroky, krok):
    """Pole roztiahnute pozdlz prudenia (LIC): kazdy bod je priemer pozdlz drahy oboma smermi."""
    n = pole.shape[0]; yy, xx = np.mgrid[:n,:n].astype('f'); sx, sy = np.cos(uhol), np.sin(uhol)
    o = pole.copy(); vaha = 1.
    for znak in (-1, 1):
        x, y = xx.copy(), yy.copy()
        for k in range(1, kroky+1):
            ax = map_coordinates(sx,[y,x],order=1,mode='grid-wrap'); ay = map_coordinates(sy,[y,x],order=1,mode='grid-wrap')
            x += znak*krok*ax; y += znak*krok*ay; w = .5+.5*np.cos(np.pi*k/(kroky+1))
            o += w*map_coordinates(pole,[y,x],order=1,mode='grid-wrap'); vaha += w
    return (o/vaha).astype('f')

def aurora_povrazy(rng):
    # Migmatite after a photographed grave: dark teal-grey and pinkish-grey fibres swept along one flow,
    # and thick salmon ropes that part, bend and run together again.
    n = 1024; yy, xx = np.mgrid[:n,:n].astype('f')/n
    norm = lambda a: (a-a.mean())/a.std()
    uhol = .95+.62*norm(gaussian_filter(rng.standard_normal((n,n)),88,mode='wrap'))+.20*norm(gaussian_filter(rng.standard_normal((n,n)),34,mode='wrap'))
    vlakna = norm(_strhnute(gaussian_filter(rng.standard_normal((n,n)).astype('f'),1.5,mode='wrap'),uhol,44,2.2))
    pruhy = norm(_strhnute(gaussian_filter(rng.standard_normal((n,n)).astype('f'),7,mode='wrap'),uhol,40,3.4))
    siroke = norm(_strhnute(gaussian_filter(rng.standard_normal((n,n)).astype('f'),24,mode='wrap'),uhol,30,4.5))
    # The ropes are spindles drawn out along the flow; a second, turned set ties them together.
    hr = norm(gaussian_filter(rng.standard_normal((n,n)),52,mode='wrap'))
    p1 = norm(_strhnute(gaussian_filter(rng.standard_normal((n,n)).astype('f'),10,mode='wrap'),uhol+.20*siroke,54,3.6))
    p2 = norm(_strhnute(gaussian_filter(rng.standard_normal((n,n)).astype('f'),6,mode='wrap'),uhol-.62,34,3.2))
    lano = np.maximum(np.clip((p1-1.24+.42*hr)/.30,0,1), np.clip((p2-2.15+.40*np.roll(hr,260,0))/.30,0,1))
    dych = np.clip((p1-.55+.42*hr)/1.2,0,1)          # pinkish breath around the ropes
    jx, jy = .0011*noise(rng,300,300,Y,X), .0011*noise(rng,280,280,Y,X)
    posun = lambda a: map_coordinates(a,[((Y+jy)%1)*n,((X+jx)%1)*n],order=1,mode='grid-wrap')
    g = crystals(rng,560,X,Y,.8); g2 = crystals(rng,1000,X,Y,.6); fl = posun(vlakna); pr = posun(pruhy); si = posun(siroke); la = posun(lano); dy = posun(dych)
    # base: from near-black teal to pinkish grey, by fibres and broad belts
    t = np.clip(.40+.105*fl+.15*pr+.15*si+.46*(g-.5)+.24*(g2-.5),0,1)[...,None]
    tma, stred, svet = np.array([30,36,37.]), np.array([82,76,73.]), np.array([172,132,114.])
    rgb = np.where(t<.5, tma+(stred-tma)*(t*2), stred+(svet-stred)*(t*2-1))
    los = np.array([196,137,109.])*(.70+.26*g[...,None]+.20*g2[...,None]+.045*fl[...,None])
    rgb = rgb+(np.array([150,104,86.])-rgb)*(np.clip(dy*(.30+.12*fl+.9*(g-.5)),0,.6)[...,None])
    rgb = rgb+(los-rgb)*(np.clip(la*1.35-.50*(g2<.24)-.45*(g<.16)-.12*(fl<-.6),0,1)[...,None]*.88)
    rgb = _hot(rgb,.45)
    return rgb, 26+26*(1-t[...,0])+10*g2, 88

def bahama_blue_zrno(rng):
    bend=flow(rng,4,3,Y,X); v=Y+.010*bend+.0050*flow(rng,18,13,Y,X)+.0017*flow(rng,64,46,Y,X); u=X+.008*flow(rng,3,4,Y,X)+.0045*flow(rng,20,15,Y,X)
    wisp=lambda r,c,w:np.exp(-(np.abs(flow(rng,r,c,v,u))/w)**1.7)                 # thin crooked threads along the grain
    patch=.12*flow(rng,7,4,v,u)+.34*flow(rng,30,16,v,u)+.55*flow(rng,84,44,v,u)   # where mica gathers, 1-4 cm
    fine=crystals(rng,900,X,Y,.5); ids,_=cells(rng,640,(2.4,1)); tone,_=per_cell(rng,ids,2)
    big,_=cells(rng,300,(2.0,1)); pick,=per_cell(rng,big,1); pick=gaussian_filter(at(pick,X+.002*flow(rng,60,60,Y,X),Y+.002*flow(rng,60,60,Y,X)),.8,mode='wrap')   # threads break up into flecks 3-8 mm
    dark=wisp(190,70,.27)*np.clip(.46+.60*patch,0,1.15)+wisp(330,120,.24)*np.clip(.46+.50*patch,0,1)
    dark=np.clip(dark*np.clip(2.4*pick-.35,0,1.4)*1.15-.10,0,1)
    light=np.clip(wisp(230,72,.15)*np.clip(.55-.45*patch,0,1),0,1)
    rgb=lerp([60,65,75],[88,93,104],.52+.04*flow(rng,5,3,v,u)+.09*flow(rng,80,32,v,u)+.70*(tone-.5)+.28*(fine-.5)-.08*patch)
    rgb=blend(rgb,light*.80,[132,138,150]); rgb=blend(rgb,dark*.90,[21,24,32])
    rgb=np.stack([gaussian_filter(rgb[...,c],.35,mode='wrap') for c in range(3)],-1)
    return rgb,92+14*(fine-.5),86,(700,700)

def vanga_zrnita(rng):
    # Swedish red granite as polished on finished graves: rust and brick feldspar 2-3 mm across, smoky brown quartz,
    # blue-black mica in loose clots up to 8 mm and rare pale glints. The colour changes from grain to grain only.
    x, y = [q + gaussian_filter(rng.standard_normal((N,N)).astype('f'), 1.1, mode='wrap')*4.2/N for q in (X,Y)]   # ragged rims, no smearing
    mid, _ = cells(rng, 520, (1, 1.15), 160); fine, _ = cells(rng, 900); big, _ = cells(rng, 230, (1, 1.2), 160); dust = crystals(rng, 1250, X, Y, .45)
    a, b = per_cell(rng, mid, 2); c, d = per_cell(rng, fine, 2); e, h = per_cell(rng, big, 2)
    cloud = seed_value(flow(rng, 40, 40, Y, X), fine)
    t = .38*a + .37*c + .40*dust
    rgb = lerp([84,38,25], [190,104,70], np.clip((t-.18)*1.25, 0, 1))
    smoke = np.clip((b > .66)*.55 + (d > .74)*.45, 0, .85)
    rgb = blend(rgb, smoke, 0) + smoke[...,None]*lerp([58,45,45], [146,114,106], .55*c + .45*dust)
    # Mica: a clot is where a large cell, its middle grains and the fine ones agree, so its rim is ragged.
    mica = np.clip((.58*(e < .17) + .24*(a < .55) + .30*(c < .60) + .22*dust + .10*cloud - .82)*4, 0, 1)
    pepper = np.clip((.13 + .03*cloud - d)*22, 0, 1)*.8; dark = np.maximum(mica, pepper)
    rgb = blend(rgb, dark, 0) + dark[...,None]*lerp([24,24,31], [72,64,70], .5*c + .5*dust)
    pale = np.clip((d - .955)*50, 0, 1)*np.clip((dust - .35)*4, 0, 1)
    rgb = blend(rgb, pale*.85, [226,172,146])
    rgb = np.stack([gaussian_filter(rgb[...,k], .42, mode='wrap') for k in range(3)], -1); rgb = at_rgb(rgb, x, y)
    rgb = rgb*(1 + .62*(crystals(rng, 1150, X, Y, .5)-.5))[...,None] + rng.normal(0,1,(N,N)).astype('f')[...,None]*2.5
    return rgb, 92 + 16*(c-.5) - 10*dark, 86, (700,700)

def bahama_strom(rng):
    # Fine-grained violet-grey gneiss: salt-and-pepper grain gathered into thin, broken, near-parallel streaks.
    F=lambda r,a=None:flow(rng,r,r if a is None else a,Y,X)
    wy=.021*F(3)+.010*F(8)+.0040*F(22);wx=.022*F(4)+.006*F(17)
    y,x=Y+wy,X+wx;f=lambda ry,rx:flow(rng,ry,rx,y,x)
    fine=crystals(rng,640,X,Y,.7);gr=crystals(rng,430,X,Y*1.0,.9)
    a,b,c=f(18,4),f(54,9),f(130,22);pat=F(6)
    v=.465+.034*pat+.046*a+.056*b+.070*c                                 # patches, bands, thin streaks
    v=v+(gr-.5)*.62+(fine-.5)*.36
    v=np.clip(v,0,1)
    rgb=lerp([33,31,34],[97,95,98],np.clip(v/.5,0,1));rgb=blend(rgb,np.clip((v-.5)/.5,0,1),[198,200,202])
    s=np.exp(-(np.abs(b-1.0)/.16)**1.5)*np.clip(.5+.6*a,0,1)*(gr>.35)
    rgb=blend(rgb,s*.30,[190,190,193])                                  # pale wisps
    d=np.exp(-(np.abs(c+1.1)/.24)**1.5)*np.clip(.55-.5*pat,0,1)
    rgb=blend(rgb,d*.42,[40,36,42])                                      # dark mica seams
    rgb=blend(rgb,np.clip(F(9)-.7,0,1)*.22,[104,88,96])                 # faint plum tint
    return rgb,86+14*(fine-.5),88,(700,700)

def bahama_oblaky(rng):
    # Calm blue-grey gneiss: fine even grain, soft uneven clouds and torn hair-thin pale wisps running along u.
    F=lambda r,a=None:flow(rng,r,r if a is None else a,Y,X)
    y=Y+.013*F(3)+.008*F(7)+.0032*F(20);x=X+.018*F(4)+.007*F(15);f=lambda ry,rx:flow(rng,ry,rx,y,x)
    fine=crystals(rng,700,X,Y,.7);gr=crystals(rng,470,X,Y,.8);a,b,c,e=f(14,4),f(46,10),f(110,24),f(170,60);pat=F(5)
    v=.40+.035*pat+.045*a+.035*b+.03*c+(gr-.5)*.30+(fine-.5)*.24
    rgb=lerp([40,44,54],[92,98,112],np.clip(v/.5,0,1));rgb=blend(rgb,np.clip((v-.5)/.5,0,1),[150,160,176])
    gate=np.clip(.35+.55*a+.35*F(9),0,1);s=np.exp(-(np.abs(c-.9)/.20)**1.4)*gate+.6*np.exp(-(np.abs(e-1.0)/.25)**1.4)*gate
    rgb=blend(rgb,np.clip(s*(.45+.7*(gr>.4)),0,1)*.42,[168,182,200])
    rgb=blend(rgb,np.exp(-(np.abs(c+1.2)/.25)**1.5)*np.clip(.5-.5*pat,0,1)*.35,[34,34,42])
    rgb=blend(rgb,np.clip(F(6)-.6,0,1)*.22,[96,86,84])
    return rgb,84+12*(fine-.5),88,(700,700)

def bahama_tecuca(rng):
    # Bahama Blue as cut in Orissa: salt-and-pepper blue-grey grain combed into long drifting strands, with slow mauve and charcoal folds.
    F=lambda r,a=None:flow(rng,r,r if a is None else a,Y,X)
    y=Y+.010*F(2)+.006*F(4)+.004*F(11);x=X+.010*F(3)+.006*F(9);f=lambda ry,rx:flow(rng,ry,rx,y,x)
    fine=crystals(rng,760,X,Y,.8);gr=crystals(rng,430,x,y*1.9,.85);a,b,c,e=f(12,3),f(44,7),f(110,15),f(240,34);pat=F(4)
    v=.52+.026*a+.030*b+.048*c+.055*e+(gr-.5)*.46+(fine-.5)*.26
    rgb=lerp([33,34,43],[92,94,110],np.clip(v/.5,0,1));rgb=blend(rgb,np.clip((v-.5)/.5,0,1),[166,172,190])
    rgb=blend(rgb,np.clip(.5*pat+.35*b-.25,0,1)*.26,[78,68,76])
    rgb=blend(rgb,np.exp(-(np.abs(a+1.15)/.35)**1.6)*np.clip(.6+.4*pat,0,1)*.12,[32,31,38])
    s=np.exp(-(np.abs(c-1.0)/.22)**1.5)*np.clip(.4+.6*a,0,1)
    return blend(rgb,s*(.35+.65*(gr>.42))*.5,[184,190,206]),84+12*(fine-.5),88,(700,700)

def hneda_prudova(rng):
    # Brown Orion: grey-brown salt-and-pepper grain with soft ochre-orange drifts and charcoal folds running the same way.
    F=lambda r,a=None:flow(rng,r,r if a is None else a,Y,X)
    y=Y+.020*F(2)+.011*F(4)+.005*F(10);x=X+.016*F(3)+.008*F(9);f=lambda ry,rx:flow(rng,ry,rx,y,x)
    fine=crystals(rng,760,X,Y,.8);gr=crystals(rng,440,x,y*1.7,.85);a,b,c,e=f(12,3),f(34,6),f(95,14),f(220,36);pat=F(3)
    v=.46+.05*b+.07*c+.065*e+(gr-.5)*.46+(fine-.5)*.26
    rgb=lerp([36,31,31],[88,73,67],np.clip(v/.5,0,1));rgb=blend(rgb,np.clip((v-.5)/.5,0,1),[142,127,119])
    o=np.clip(.42*a+.34*b+.20*c+.25*pat-.50,0,1);o=np.clip(1.5*o,0,1)*np.clip(.55+1.0*(gr-.35)+.18*e,0,1)
    rgb=blend(rgb,o*.66,lerp([112,76,56],[176,128,96],np.clip(v+.1,0,1)))
    d=np.exp(-(np.abs(a+.95)/.34)**1.6)*np.clip(.55+.5*pat,0,1)+.55*np.exp(-(np.abs(b+1.25)/.25)**1.6)
    rgb=blend(rgb,np.clip(d,0,1)*np.clip(1.05-.8*(gr-.3),0,1)*.66,[38,35,38])
    return rgb,84+12*(fine-.5),88,(700,700)

def klad_zrnity(rng):
    # Bush-hammered face: crushed pale crystals with dark pits between them.
    a=crystals(rng,330,X,Y,1.0);b=crystals(rng,560,X,Y,.9);c=crystals(rng,820,X,Y,.6);w=flow(rng,16,14,Y,X)
    v=.56+(a-.5)*.75+(b-.5)*.55+(c-.5)*.22+.04*w;v=np.clip(v,0,1)
    rgb=lerp([62,74,96],[154,167,188],np.clip(v/.55,0,1));rgb=blend(rgb,np.clip((v-.55)/.45,0,1),[214,221,232])
    return rgb,190+20*(b-.5),84,(700,700)

def modra_patina(rng):
    # Blue stone paint rubbed off on the crests, wear drawn along u.
    y=Y+.010*flow(rng,8,8,Y,X);f=lambda r,q:flow(rng,r,q,y,X);fine=crystals(rng,520,X,Y,.8);a,b,c=f(90,26),f(200,60),f(12,8)
    v=np.clip(.36+.17*a+.13*b+.10*c+(fine-.5)*.42,0,1);rgb=lerp([58,62,160],[96,98,186],1-v);rgb=blend(rgb,np.clip((v-.42)*1.6,0,1)*.75,[150,132,168])
    return rgb,150+30*(fine-.5),86,(700,700)

def kora_siva(rng):
    # Chiselled bark: long wavering ridges, near-black furrows, dusty tan-grey crests. Runs along u.
    F=lambda r,a=None:flow(rng,r,r if a is None else a,Y,X)
    y=Y+.0050*F(6)+.0022*F(15);f=lambda ry,rx:flow(rng,ry,rx,y,X)
    fine=crystals(rng,640,X,Y,.7);a,b,c=f(150,9),f(260,16),f(60,5)
    v=.43+.17*a+.21*b+.03*c+(fine-.5)*.16
    v=np.clip(v,0,1);rgb=lerp([15,13,13],[62,57,52],np.clip(v/.55,0,1));rgb=blend(rgb,np.clip((v-.55)/.45,0,1),[196,184,170])
    return rgb,120+60*(1-v),86,(700,700)

def striebrena_latka(rng):
    # Silver paint dry-brushed over dark stone: thin broken strokes both ways, the ground shows only as fine grey thread.
    a=.7*flow(rng,420,26,Y,X)+.5*flow(rng,700,60,Y,X); b=.7*flow(rng,30,380,Y,X)+.4*flow(rng,64,640,Y,X); cloud=flow(rng,9,7,Y,X)
    pit=crystals(rng,520,X,Y,.6); t=np.clip(.70+.17*a+.10*b+.13*cloud,0,1)
    rgb=lerp([134,141,147],[212,216,217],t); rgb=blend(rgb,np.clip((-(a+.6*b)-.75)*1.1,0,1)*np.clip(.55-cloud*.5,0,1)*.75,[92,97,104])
    return blend(rgb,np.clip((.13-pit)*9,0,1)*.35,[98,102,108]),150+20*(pit-.5),84,(700,700)

def bronzova_patina(rng):
    # Black-brown patina with bronze powder rubbed on: the metal is caught only by the raised grain.
    grain=crystals(rng,430,X,Y,.7); fine=crystals(rng,820,X,Y,.5); rub=.8*flow(rng,260,34,Y,X)+.5*flow(rng,90,70,Y,X); cloud=flow(rng,14,12,Y,X)
    t=np.clip(.36+.24*rub+.22*cloud+.45*(grain-.5)+.35*(fine-.5),0,1)
    rgb=lerp([40,28,18],[150,106,55],t); rgb=blend(rgb,np.clip((rub+cloud-1.25)*1.2,0,1)*np.clip(grain*1.4,0,1)*.7,[206,160,92])
    return rgb,120+30*(fine-.5),84,(700,700)

def bahama_stiepana(rng):
    # Split face of the same stone: wet-dark ground, tiny glittering cleavage flecks sown in clusters, a rusty breath here and there.
    ids,_=cells(rng,760,(1.2,1)); pick,tone,kind=per_cell(rng,ids,3); fine=crystals(rng,900,X,Y,.45); cl=.6*flow(rng,26,20,Y,X)+.5*flow(rng,90,80,Y,X); warm=flow(rng,9,8,Y,X)
    rgb=lerp([38,36,36],[104,102,102],np.clip(.30+.5*(tone-.5)+.5*(fine-.5)+.26*cl,0,1)); rgb=blend(rgb,np.clip((kind-.72)*3,0,1)*np.clip(.5+.4*warm,0,1)*.45,[86,66,50])
    spark=np.clip((pick-.93+.045*cl)*22,0,1)*(.45+.55*tone); rgb=blend(rgb,spark*.9,[206,212,214])
    return np.stack([gaussian_filter(rgb[...,c],.4,mode='wrap') for c in range(3)],-1),120+50*(fine-.5),86,(700,700)

def _pole(rng, uhol, sirka, kroky, krok):
    """Normalised flow-drawn field, 1024 px, upsampled to the tile: `sirka` is the thread width, `kroky*krok` half its length."""
    n = uhol.shape[0]; a = _strhnute(gaussian_filter(rng.standard_normal((n,n)).astype('f'),sirka,mode='wrap'),uhol,kroky,krok)
    a = (a-a.mean())/a.std(); return map_coordinates(a,[Y*n,X*n],order=1,mode='grid-wrap')

def _uhol(rng, stred, vlny):
    a = np.zeros((1024,1024),'f')+stred
    for sirka, sila in vlny:
        p = gaussian_filter(rng.standard_normal((1024,1024)).astype('f'),sirka,mode='wrap'); a += sila*(p-p.mean())/p.std()
    return a

def labrador_iskry(rng):
    # Labrador polished almost black: soft charcoal feldspar 1-2 cm across, and thin blue-white cleavage glints of all sizes sown over it.
    big,_=cells(rng,120,(1.15,1),256); a,b=per_cell(rng,big,2); mid,_=cells(rng,330,(1.3,1)); c,d=per_cell(rng,mid,2); fine=crystals(rng,900,X,Y,.5)
    a=gaussian_filter(a,1.6,mode='wrap'); t=np.clip(.20+.34*(a-.5)+.36*(c-.5)+.26*(fine-.5),0,1)
    rgb=lerp([13,16,19],[62,72,80],t)
    # A glint is one cleavage plane: a slim, straight-edged flake; its colour depends on how the plane is turned.
    small,_=cells(rng,250,(1,2.1)); e,h=per_cell(rng,small,2); tiny,_=cells(rng,470,(1.7,1)); k,m=per_cell(rng,tiny,2); shard,_=cells(rng,640,(1,1.3)); q,=per_cell(rng,shard,1)
    cl=.022*flow(rng,14,12,Y,X)
    g=np.clip((e-.948+cl)*40,0,1)*np.clip((q-.25)*4,0,1); rgb=blend(rgb,g*(.42+.5*h),[150,178,200]); rgb=blend(rgb,g*(h>.62)*.55,[222,234,240])
    g=np.clip((k-.955+cl)*40,0,1); rgb=blend(rgb,g*(.30+.6*m),[142,164,182]); rgb=blend(rgb,np.clip((d-.90)*9,0,1)*.42,[62,92,122])
    return _hot(rgb,.5),70+14*(fine-.5),88,(700,700)

def cervena_plamenna(rng):
    # Red migmatite of a photographed grave: wine and brick feldspar drawn into long tongues, black biotite wisps between them, grain visible everywhere.
    u=_uhol(rng,.10,((130,.17),(40,.06))); g=crystals(rng,560,X,Y,.6); f=crystals(rng,940,X,Y,.5)
    s=_pole(rng,u,11,30,3.4); p=_pole(rng,u,3.6,20,2.6); v=_pole(rng,u,1.1,10,1.5)
    t=np.clip(.45+.085*s+.075*p+.06*v+.85*(g-.5)+.50*(f-.5),0,1)
    rgb=np.where(t[...,None]<.5,lerp([44,30,28],[108,57,46],np.clip(t*2,0,1)),lerp([108,57,46],[176,108,86],np.clip(t*2-1,0,1)))
    w=_pole(rng,u+.05,4.5,34,3.0); q=_pole(rng,u-.04,1.5,24,2.0); slate=np.clip(w*.95-.70+.9*(g-.5),0,1)+.65*np.clip(q*.9-.75+1.0*(g-.5),0,1)
    rgb=blend(rgb,np.clip(slate,0,.92),lerp([32,30,34],[78,72,76],f))
    return _hot(rgb,.45),84+14*(f-.5),88,(700,700)

def modra_ihlicova(rng):
    # Bahama-like gneiss: lavender-grey ground of short pale needles that turn together in slow curves, dark mica threads between them.
    u=_uhol(rng,.75,((70,.50),(26,.22))); g=crystals(rng,760,X,Y,.55); f=crystals(rng,1050,X,Y,.45)
    u=u+.35*flow(rng,40,40,Y,X)[::2,::2]; a=_pole(rng,u,.55,4,1.1); b=_pole(rng,u,.9,7,1.3); c=_pole(rng,u,6,12,3.0)
    t=np.clip(.47+.150*a+.105*b+.035*c+.30*(g-.5)+.22*(f-.5),0,1)
    rgb=np.where(t[...,None]<.5,lerp([44,43,54],[101,101,117],np.clip(t*2,0,1)),lerp([101,101,117],[186,187,204],np.clip(t*2-1,0,1)))
    return _hot(rgb,.45),92+14*(f-.5),88,(700,700)

def zelena_supinova(rng):
    # Olive green gneiss: dark bottle-green ground with ragged flakes of pale grey-green feldspar 1-3 cm across, wide dark joints.
    x,y=X+.0022*flow(rng,80,80,Y,X)+.0012*flow(rng,200,200,Y,X),Y+.0022*flow(rng,80,80,Y,X)+.0012*flow(rng,200,200,Y,X)
    big,_=cells(rng,150,(1.2,1),300); a,b=per_cell(rng,big,2); a=at(a,x,y); b=at(b,x,y); g=crystals(rng,520,X,Y,.6); f=crystals(rng,900,X,Y,.5); m=crystals(rng,230,x,y,.9)
    u=_uhol(rng,.35,((60,.45),(24,.25))); th=_pole(rng,u,.9,6,1.4); cl=flow(rng,9,8,Y,X)
    flake=np.clip((a-.40+.07*cl+.55*(m-.5)+.10*th)*2.0,0,1)
    t=np.clip(.27+.27*flake+.52*(g-.5)+.34*(f-.5)+.065*th+.10*(b-.5),0,1)
    rgb=np.where(t[...,None]<.5,lerp([27,32,29],[86,94,84],np.clip(t*2,0,1)),lerp([86,94,84],[164,170,156],np.clip(t*2-1,0,1)))
    rgb=blend(rgb,np.clip((-th-.9)*.8,0,1)*.45,[22,28,26])
    return _hot(rgb,.45),90+14*(f-.5),88,(700,700)

def siva_nitkova(rng):
    # Warm grey gneiss cut along its foliation: thin parallel threads, a few cm long, grey, taupe and near-black, almost straight.
    u=_uhol(rng,.0,((100,.13),(36,.07))); g=crystals(rng,760,X,Y,.55); f=crystals(rng,1050,X,Y,.45)
    u=u+.16*flow(rng,30,30,Y,X)[::2,::2]; a=_pole(rng,u,.6,8,1.4); b=_pole(rng,u,.9,16,1.7); c=_pole(rng,u,7,30,4.0); w=_pole(rng,u,1.4,16,2.0)
    t=np.clip(.40+.125*a+.080*b+.030*c+.32*(g-.5)+.22*(f-.5),0,1)
    rgb=np.where(t[...,None]<.5,lerp([43,40,41],[107,101,99],np.clip(t*2,0,1)),lerp([107,101,99],[181,173,166],np.clip(t*2-1,0,1)))
    rgb=blend(rgb,np.clip((w-.5)*.6,0,1)*.36,[140,116,92])
    return _hot(rgb,.45),92+14*(f-.5),88,(700,700)

def kashmir_kvapkova(rng):
    # Kashmir White: milky feldspar with a cream breath, smoky quartz drawn along the stone and dark garnet-biotite drops strung in rows.
    u=_uhol(rng,.25,((90,.25),(30,.14))); g=crystals(rng,480,X,Y,.7); f=crystals(rng,900,X,Y,.5); m=crystals(rng,300,X,Y,.9)
    a=_pole(rng,u,3.0,20,2.6); c=_pole(rng,u,12,34,4.0); q=_pole(rng,u,1.6,12,2.0); cl=flow(rng,5,4,Y,X)
    t=np.clip(.55+.07*a+.04*c+.62*(g-.5)+.36*(f-.5)+.07*q,0,1); rgb=lerp([112,111,107],[218,214,203],t)
    rgb=blend(rgb,np.clip(.25+.45*cl+.2*c,0,1)*.30,[206,190,156])
    u=u+.4*flow(rng,40,40,Y,X)[::2,::2]; d=_pole(rng,u,1.5,3,1.4); drop=np.clip((d-1.38+.40*np.clip(c,-1,1.5)+1.7*(g-.5)+.6*(m-.5))*1.5,0,1); rgb=blend(rgb,drop*(.55+.5*f),[54,47,46])
    d2=_pole(rng,u,.8,3,1.2); rgb=blend(rgb,np.clip((d2-1.45+.35*c)*2.4,0,1)*.72,[70,60,58])
    return _hot(rgb,.5),92+14*(f-.5),88,(700,700)


def zelena_mramor(rng):
    # Verde marble look: grey-green ground, blue-black flecks gathered in clouds, short veins that curl every way.
    # A domain warp as wide as the flecks themselves keeps any single run from forming.
    a,b=flow(rng,5,5,Y,X),flow(rng,5,5,Y,X); c,d=flow(rng,17,17,Y,X),flow(rng,17,17,Y,X)
    v=Y+.020*a+.0036*c; u=X+.020*b+.0036*d
    ids,_=cells(rng,620); tone,pick,kind=per_cell(rng,ids,3); fine=crystals(rng,900,X,Y,.45)
    cloud=flow(rng,8,8,Y,X); m=.27*cloud+.36*flow(rng,26,24,v,u)+.36*flow(rng,70,60,v,u)+.46*flow(rng,190,160,v,u)
    f=seed_value(m,ids)+1.25*(pick-.5)
    rgb=lerp([54,66,69],[98,116,120],.10+.60*tone+.35*fine)
    rgb=blend(rgb,np.clip(.5+.55*flow(rng,6,6,Y,X),0,1)*.45,[88,102,96])
    rgb=blend(rgb,np.clip((f+.45)*.85,0,1)*.55,[38,48,51]); rgb=blend(rgb,np.clip((f-.28)*1.1,0,1)*(.34+.34*tone),[15,21,26])
    for r,w,k,off in((16,.060,.80,.05),(34,.085,.75,-.05),(60,.10,.6,-.1)):
        l=np.abs(flow(rng,r,r,v,u)+.10*flow(rng,90,90,Y,X)); on=np.clip(1.3*flow(rng,9,9,Y,X)-off,0,1)
        rgb=blend(rgb,np.clip(1.2-l/w,0,1)*on*(.35+.65*pick)*k,[17,24,29])
    l=np.abs(flow(rng,19,19,v,u)+.10*flow(rng,80,80,Y,X)); on=np.clip(1.3*flow(rng,8,8,Y,X)-.10,0,1)
    rgb=blend(rgb,np.clip(1.2-l/.07,0,1)*on*(.20+.70*tone)*.8,[132,148,146])
    rgb=blend(rgb,np.clip((kind-.95)*30,0,1)*np.clip(.5-f,0,1)*.8,[136,152,150])
    return rgb,92+16*(fine-.5),86,(700,700)

def multicolor_temnozily(rng):
    # Multicolor cut from the dark part of the block: rose grain and black in equal shares, thin rose threads folded through the black.
    a,b=flow(rng,2,2,Y,X),flow(rng,2,2,Y,X)
    v=Y+.060*a+.026*flow(rng,5,5,Y,X)+.010*flow(rng,17,15,Y,X)+.003*flow(rng,60,56,Y,X); u=X+.060*b+.026*flow(rng,5,5,Y,X)+.010*flow(rng,17,15,Y,X)
    ids,_=cells(rng,640,(1.15,1)); tone,pick,kind=per_cell(rng,ids,3); fine=crystals(rng,880,X,Y,.5)
    cloud=.80*flow(rng,5,3,v,u)+.55*flow(rng,14,5,v,u)+.46*flow(rng,40,11,v,u)+.30*flow(rng,110,30,v,u)+.10
    share=1/(1+np.exp(-3.0*cloud))
    for r,c,w,k in((13,4,.10,.55),(30,8,.13,.45)):
        l=np.abs(flow(rng,r,c,v,u)+.1*flow(rng,80,60,Y,X)); share=share+np.clip(1.2-l/w,0,1)*np.clip(.2+1.1*flow(rng,6,4,v,u),0,1)*k
    # rose threads inside the black
    l=np.abs(flow(rng,26,6,v,u)+.12*flow(rng,90,50,Y,X)); share=np.clip(share,0,1)-np.clip(1.2-l/.09,0,1)*np.clip(.1+1.1*flow(rng,7,5,v,u),0,1)*.75
    share=np.clip(share,0,1); share=.6*seed_value(share,ids)+.4*share
    own=np.clip((share-(.04+.92*pick))*2.0+.5,0,1); dark=.50*share+.50*own
    warm=np.clip(.5+.30*flow(rng,5,4,v,u)+.22*flow(rng,40,30,v,u),0,1)
    rose=lerp([82,57,53],[134,97,90],.10+.55*tone+.35*warm)
    rose=blend(rose,np.clip((kind-.78)*8,0,1)*.60,[56,46,46]); rose=blend(rose,np.clip((.13-kind)*9,0,1)*.50,[186,148,140])
    black=lerp([24,26,30],[52,50,53],.15+.85*tone*fine*1.5); black=blend(black,np.clip((kind-.88)*8,0,1)*.45,[98,72,68])
    rgb=rose*(1-dark[...,None])+black*dark[...,None]; rgb*=(.90+.20*fine)[...,None]
    rgb=np.stack([gaussian_filter(rgb[...,c],.45,mode='wrap') for c in range(3)],-1)
    return rgb,92+16*(fine-.5),84,(700,700)

def paradiso_hnede(rng):
    # Paradiso Dark: small charcoal and brown-rose grain, the beds thin and frayed, bending slowly; no wave repeats.
    a,b=flow(rng,2,2,Y,X),flow(rng,3,3,Y,X); v=Y+.085*a+.0075*flow(rng,7,6,Y,X)+.0016*flow(rng,26,22,Y,X); u=X+.085*b
    ids,_=cells(rng,600,(1.5,1)); tone,pick,kind=per_cell(rng,ids,3); fine=crystals(rng,860,X,Y,.5)
    bed=.34*flow(rng,5,3,v,u)+.27*flow(rng,22,6,v,u)+.38*flow(rng,74,16,v,u)+.50*flow(rng,210,50,v,u)
    share=1/(1+np.exp(-1.5*(bed-.18))); share=.7*seed_value(share,ids)+.3*share
    own=np.clip((share-(-.12+1.24*pick))*1.7+.5,0,1); rose=.42*share+.58*own
    rgb=lerp([28,27,29],[72,54,49],rose*(.75+.50*tone)); rgb=blend(rgb,np.clip(rose*1.8-.8,0,1)*(.45+.75*tone),[124,84,73])
    l=np.abs(flow(rng,12,4,v,u)+.1*flow(rng,70,40,Y,X)); rgb=blend(rgb,np.clip(1.2-l/.08,0,1)*np.clip(1.2*flow(rng,6,4,v,u),0,1)*(.4+.6*pick)*.7,[25,25,28])
    rgb=blend(rgb,np.clip((kind-.88)*10,0,1)*.55,[26,26,29]); rgb=blend(rgb,np.clip((.06-kind)*14,0,1)*.40,[152,126,118])
    rgb*=(.84+.18*tone+.16*fine)[...,None]
    rgb=np.stack([gaussian_filter(rgb[...,c],.45,mode='wrap') for c in range(3)],-1)
    return rgb,92+16*(fine-.5),84,(700,700)

def multicolor_hnedozily(rng):
    # The upright cut of Multicolor: dark brown granular ground, black clouds in it and faint rose-grey threads crossing them.
    a,b=flow(rng,3,3,Y,X),flow(rng,3,3,Y,X); v=Y+.055*a+.014*flow(rng,8,8,Y,X)+.005*flow(rng,24,22,Y,X); u=X+.055*b+.014*flow(rng,8,8,Y,X)
    ids,_=cells(rng,620,(1.2,1)); tone,pick,kind=per_cell(rng,ids,3); fine=crystals(rng,860,X,Y,.5)
    cloud=.55*flow(rng,7,4,v,u)+.55*flow(rng,20,9,v,u)+.50*flow(rng,52,20,v,u)+.32*flow(rng,130,50,v,u)+.18
    share=1/(1+np.exp(-2.4*cloud))
    l=np.abs(flow(rng,18,7,v,u)+.12*flow(rng,80,50,Y,X)); t=np.clip(1.2-l/.09,0,1)*np.clip(.1+1.1*flow(rng,7,6,v,u),0,1); share=np.clip(share-.6*t,0,1)
    share=.6*seed_value(share,ids)+.4*share; own=np.clip((share-(.05+.90*pick))*2.0+.5,0,1); dark=.48*share+.52*own
    warm=np.clip(.5+.38*flow(rng,6,5,v,u)+.20*flow(rng,40,30,v,u),0,1)
    rose=lerp([70,51,46],[114,85,77],.10+.55*tone+.35*warm); rose=blend(rose,np.clip((kind-.80)*8,0,1)*.62,[44,39,38]); rose=blend(rose,np.clip((.10-kind)*9,0,1)*.45,[150,122,114])
    black=lerp([25,26,28],[50,48,49],.15+.85*tone*fine*1.5); black=blend(black,np.clip((kind-.88)*8,0,1)*.40,[84,66,61])
    rgb=rose*(1-dark[...,None])+black*dark[...,None]; rgb*=(.90+.20*fine)[...,None]
    rgb=np.stack([gaussian_filter(rgb[...,c],.5,mode='wrap') for c in range(3)],-1)
    return rgb,92+16*(fine-.5),84,(700,700)

def siva_zilkovana(rng):
    # Viscount-like silver grey: even salt-and-pepper grain without a run, over it clear dark veins that swing in arcs and fray at the ends, a few pale ones.
    a,b=flow(rng,2,2,Y,X),flow(rng,2,2,Y,X); v=Y+.13*a+.012*flow(rng,9,8,Y,X)+.0030*flow(rng,34,30,Y,X); u=X+.13*b
    grain=crystals(rng,560,X,Y,.5); fine=crystals(rng,860,X,Y,.45); pick=crystals(rng,620,X,Y,.5); soft=flow(rng,6,5,Y,X); s=flow(rng,130,60,v,u)
    rgb=lerp([92,97,97],[186,191,189],.50+.55*(grain-.5)+.38*(fine-.5)+.035*soft+.06*s)
    rgb=blend(rgb,np.clip((pick-(.70-.05*s))*6,0,1)*.60,[62,68,70]); rgb=blend(rgb,np.clip((fine-.80)*7,0,1)*.45,[212,216,213])
    smoke=np.clip(.45*flow(rng,9,3,v,u)+.35*flow(rng,30,8,v,u)-.25,0,1); rgb=blend(rgb,smoke*(.25+.55*pick)*.65,[78,85,86])
    for r,c,w,k,off in((6,2,.085,.97,-.10),(11,3,.120,.92,.05),(23,6,.120,.75,.20)):
        l=np.abs(flow(rng,r,c,v,u)+.08*flow(rng,120,90,Y,X)); on=np.clip(1.5*flow(rng,5,4,v,u)-off,0,1)
        rgb=blend(rgb,np.clip(1.25-l/w,0,1)*on*np.clip(.35+.9*pick,0,1)*k,[36,41,44])
    l=np.abs(flow(rng,10,3,v,u)+.06*flow(rng,100,80,Y,X)); on=np.clip(1.3*flow(rng,5,4,v,u)-.25,0,1); rgb=blend(rgb,np.clip(1.2-l/.06,0,1)*on*(.35+.5*grain)*.8,[216,220,217])
    return rgb,92+16*(grain-.5),84,(700,700)

def multicolor_ostrovy(rng):
    # Red Multicolor slab: broad folded waves of rose feldspar, black lenses pinched off into islands of unequal size, thin threads that follow the folds.
    a,b=flow(rng,2,2,Y,X),flow(rng,2,2,Y,X); c,d=flow(rng,3,3,Y,X),flow(rng,3,3,Y,X)
    v=Y+.075*a+.045*c+.014*flow(rng,9,8,Y,X)+.0045*flow(rng,24,20,Y,X)+.0014*flow(rng,64,52,Y,X); u=X+.075*b+.045*d+.012*flow(rng,9,8,Y,X)
    ids,_=cells(rng,600,(1.2,1)); tone,pick,kind=per_cell(rng,ids,3); fine=crystals(rng,900,X,Y,.45)
    zone=flow(rng,3,2,Y,X); isl=flow(rng,10,7,v,u)
    mass=.34*flow(rng,12,4,v,u)+.62*flow(rng,32,6,v,u)+.56*flow(rng,78,12,v,u)+.70*np.clip(isl-.75,0,1.2)
    edge=mass+.20*zone-.36+.34*(pick-.5)
    haze=np.clip(.34*flow(rng,6,4,v,u)+.40*flow(rng,40,9,v,u)-.04,0,.62); dark=np.maximum(np.clip(edge/.15+.5,0,1),np.clip((haze-.75*tone+.18)*5,0,1)*.60)
    def thread(f,g,w,cut):
        q=np.abs(flow(rng,f,g,v,u)+.09*flow(rng,150,70,Y,X)); on=np.clip(1.5*flow(rng,8,4,v,u)+cut,0,1); return np.clip(1.4-q/w,0,1)*on
    rosy=np.maximum(thread(20,3,.11,.45),.9*thread(46,6,.13,.45)); black=np.maximum(thread(26,4,.11,.6),.9*thread(60,8,.14,.6))
    dark=np.clip(dark*(1-.90*rosy*(pick>.15))+(1-dark)*black*(.35+.65*(pick>.3)),0,1)
    rose=lerp([80,45,42],[138,88,82],.12+.76*tone); rose=blend(rose,np.clip((kind-.90)*14,0,1)*.55,[176,138,130]); rose=blend(rose,np.clip((.13-kind)*14,0,1)*.5,[48,37,39])
    ink=lerp([20,22,28],[50,50,57],.10+.8*tone*fine*1.4); ink=blend(ink,np.clip((kind-.965)*30,0,1)*.45,[126,94,92])
    rgb=rose*(1-dark[...,None])+ink*dark[...,None]; rgb*=(.90+.20*fine)[...,None]
    return np.stack([gaussian_filter(rgb[...,k],.45,mode='wrap') for k in range(3)],-1),92+16*(fine-.5),86,(700,700)

def viscont_stela(rng):
    """Predna vrstva stely plamen: tmavsi modrosivy Viscont, husta rovnobezna kresba s malymi zahybmi (seed 7111)."""
    w=.020*flow(rng,4,3,Y,X)+.0055*flow(rng,11,7,Y,X)+.0016*flow(rng,30,20,Y,X);y,x=Y+w,X+.6*w;f=lambda r,c:flow(rng,r,c,y,x)
    fine=crystals(rng,700,X,Y,.8);gr=crystals(rng,360,X,Y,1.0);dens=np.clip(.55+.28*f(9,5)+.26*f(26,12),0,1);ln=lambda v,w:np.exp(-(np.abs(v)/w)**1.4)
    rgb=lerp([128,133,146],[158,160,170],np.clip(.5+.28*f(7,3)+.40*(gr-.5),0,1))
    rgb=blend(rgb,dens*.38,[104,111,127]);rgb=blend(rgb,ln(f(46,9),.20)*(.30+.45*dens),[62,69,86]);rgb=blend(rgb,ln(f(96,17),.24)*(.32+.40*dens),[56,63,79])
    rgb=blend(rgb,ln(f(180,30),.26)*(.26+.26*dens),[68,75,90]);rgb=blend(rgb,ln(f(60,12)-1.0,.2)*(1-dens)*.5,[178,176,180]);rgb=rgb+(fine-.5)[...,None]*12
    return rgb,92+8*(fine-.5),86,(700,700)

def cierna_jemna(rng):
    # Fine black granite: charcoal ground with a breath of green, crowded small grey laths and a few cool glints; no gold, no clouds.
    a=crystals(rng,520,X,Y,.6); b=crystals(rng,430,X,Y,.6); fine=crystals(rng,900,X,Y,.45); m=flow(rng,7,7,Y,X)
    rgb=lerp([19,22,24],[43,48,50],.12+.45*a+.33*fine+.03*m)
    rgb=blend(rgb,np.clip((b-.72-.02*m)*4.5,0,1)*.42,[58,64,67])
    rgb=blend(rgb,np.clip((.25-b)*4,0,1)*.6,[10,12,13])
    rgb=blend(rgb,np.clip((crystals(rng,480,X,Y,.5)-.965)*30,0,1)*.45,[104,112,118])
    return rgb,86+12*(a-.5),84,(700,700)

def pikovana_siva(rng):
    # Bush-hammered black granite: bruised mid grey, soft pale flecks two or three millimetres wide between darker pits.
    a=crystals(rng,400,X,Y,.75); b=crystals(rng,560,X,Y,.65); fine=crystals(rng,860,X,Y,.5); m=flow(rng,12,12,Y,X)
    rgb=lerp([96,99,103],[176,180,184],.50+.52*(a-.5)+.36*(b-.5)+.16*(fine-.5)+.03*m)
    rgb=blend(rgb,np.clip((.13-b)*8,0,1)*.55,[78,81,85]); rgb=blend(rgb,np.clip((a-.90)*10,0,1)*.5,[204,207,210])
    return rgb,165+20*(a-.5),84,(700,700)

def biela_jemna(rng):
    # Fine white granite, flamed: almost even pale cool grey, tiny grey quartz and sparse biotite dots.
    a=crystals(rng,520,X,Y,.6); b=crystals(rng,430,X,Y,.65); fine=crystals(rng,900,X,Y,.5); m=flow(rng,9,9,Y,X)
    rgb=lerp([158,162,168],[224,228,233],.62+.62*(a-.5)+.34*(fine-.5)+.05*m)
    rgb=blend(rgb,np.clip((.22-b)*6,0,1)*.35,[158,162,168])
    return rgb,160+16*(a-.5),86,(700,700)

def _zivce(rng,x,y,hustota,podiel,polomer):
    # rounded feldspars of one size class: soft mask, tone of each crystal, relative distance from its heart
    c,_=cells(rng,hustota,(1,1.12),200);tone,kind,shape=per_cell(rng,c,3);r,s=np.indices((N,N));dy=(r-c[0]+N//2)%N-N//2;dx=(s-c[1]+N//2)%N-N//2
    d=np.sqrt(dx*dx+dy*dy*1.2)/(N/hustota*polomer);n=flow(rng,int(hustota*1.6),int(hustota*1.6),y,x);m=((kind<podiel)&(d<.70+.34*shape+.27*n))*1.
    return gaussian_filter(m.astype('f'),1.5,mode='wrap'),gaussian_filter(tone.astype('f'),1.5,mode='wrap'),d

def hneda_zivcova(rng):
    # Red-brown porphyritic granite: brick feldspars from three to twenty millimetres, scattered in a dark olive-grey ground of small quartz and biotite.
    x,y=jittered(rng,.0004);a=crystals(rng,640,X,Y,1.);b=crystals(rng,430,X,Y,1.1);f=crystals(rng,900,X,Y,.7);m=flow(rng,40,40,Y,X)
    rgb=lerp([44,41,42],[122,117,118],.10+.42*a+.34*b+.20*(f-.4)+.03*m)
    rgb=blend(rgb,np.clip((a-.87)*8,0,1)*.45,[162,161,160]);rgb=blend(rgb,np.clip((.20-b)*6,0,1)*.65,[26,26,28])
    for h,p,r in((270,.17,.62),(150,.25,.56),(76,.34,.46)):
        k,t,d=_zivce(rng,x,y,h,p,r);c=lerp([78,49,42],[150,92,76],.18+.6*t+.75*(f-.5)-.10*np.clip(d,0,1)+.06*m);k=k*(.66+.34*np.clip(1.7*a,0,1));rgb=rgb*(1-k[...,None])+c*k[...,None]
    return rgb,84+16*(a-.5),85,(700,700)

def cierna_iskriva(rng):
    # Black granite of the wave and the slab: blue-black ground, blurred slate laths three to six millimetres long and rare pale glints.
    x,y=jittered(rng,.0008);a=crystals(rng,430,X,Y,1.1);b=crystals(rng,560,X,Y,1.);f=crystals(rng,900,X,Y,.7);m=flow(rng,14,14,Y,X)
    rgb=lerp([17,21,24],[56,61,66],.02+.44*a+.34*b+.26*(f-.4)+.03*m)
    rgb=blend(rgb,np.clip((a-.80)*7,0,1)*.55,[78,84,86]);rgb=blend(rgb,np.clip((.16-b)*6,0,1)*.5,[13,15,17])
    rgb=blend(rgb,np.clip((crystals(rng,430,x,y,.7)-.955)*32,0,1)*.75,[140,146,148])
    return rgb,86+12*(a-.5),85,(700,700)

def tryskana_hneda(rng):
    # The same red-brown granite sandblasted: chalky grey grain, the bricks show through only as a pink breath.
    x,y=jittered(rng,.0004);a=crystals(rng,400,x,y,.8);f=crystals(rng,760,x,y,.55);m=flow(rng,40,40,Y,X);rgb=lerp([112,108,110],[194,190,192],.45+.50*(a-.5)+.42*(f-.5)+.04*m)
    for h,p,r in((150,.36,.58),(76,.30,.50)):
        k,t,d=_zivce(rng,x,y,h,p,r);c=lerp([140,108,100],[204,168,158],.35+.4*t+.35*(f-.5));k=k*.62;rgb=rgb*(1-k[...,None])+c*k[...,None]
    return rgb,172+18*(a-.5),84,(700,700)

def africa_zrnita(rng):
    # Nero Africa in daylight: grey-green feldspar crowded with short dark pyroxene laths lying loosely along the slab.
    # Every crystal carries its own tone, so neighbouring laths fade into each other instead of forming two-tone patches.
    w=X+.004*flow(rng,7,7,Y,X); a=crystals(rng,170,3*w,2*Y,.6); b=crystals(rng,290,2*w+.31,Y,.55); c=crystals(rng,520,X,Y,.55); fine=crystals(rng,900,X,Y,.45); m=flow(rng,10,10,Y,X)
    t=.42*a+.30*b+.18*c+.16*fine+.025*m
    rgb=lerp([46,53,51],[141,145,134],np.clip((t-.25)*1.85,0,1))
    rgb=blend(rgb,np.clip((.30-b)*3.2,0,1)*(.35+.5*(1-a)),[26,32,31])
    rgb=blend(rgb,np.clip((c-.84)*7,0,1)*.45,[160,163,152])
    return rgb,86+14*(a-.5),84,(700,700)

def piesok_svetly(rng):
    # Carved and sandblasted face of the same gabbro: bruised pale grey crystals, small dark pits between them.
    a=crystals(rng,420,X,Y,.6); b=crystals(rng,520,X,Y,.6); fine=crystals(rng,900,X,Y,.45); m=flow(rng,14,14,Y,X)
    rgb=lerp([112,120,127],[172,179,185],.30+.45*a+.25*fine+.03*m)
    rgb=blend(rgb,np.clip((b-.66-.03*m)*5,0,1)*.62,[84,93,101])
    rgb=blend(rgb,np.clip((fine-.90)*9,0,1)*.6,[215,218,220])
    return rgb,172+16*(a-.5),84,(700,700)

def himalaya_modrosiva(rng):
    # Himalayan Blue, polished: fine foliated gneiss. Short drawn-out grains follow a gently waving bedding,
    # pale quartz threads and dark mica films stay thin, so the slab reads calm grey-blue from a distance.
    w=Y+.010*flow(rng,2,3,Y,X)+.0022*flow(rng,5,9,Y,X); a=crystals(rng,170,X,3*w,.6); b=crystals(rng,300,X,2*w+.37,.55); c=crystals(rng,480,X,Y,.55); fine=crystals(rng,900,X,Y,.45); m=flow(rng,18,4,Y,X); n=flow(rng,5,3,Y,X); q=flow(rng,60,9,w,X)
    t=.27*a+.26*b+.25*c+.22*fine+.022*m+.022*n+.026*q
    rgb=lerp([62,68,73],[142,149,154],np.clip((t-.26)*1.65,0,1))
    rgb=blend(rgb,np.clip((.24-b)*4,0,1)*np.clip(.35+.12*m,0,1),[42,47,52])
    rgb=blend(rgb,np.clip((a-.84)*6,0,1)*np.clip(.36+.2*n,0,1),[172,178,181])
    return rgb,84+12*(a-.5),84,(700,700)

def himalaya_lamana(rng):
    # The same gneiss flamed and split: an even crystal crust of pale blue-grey feldspar, dark mica specks, a few loose dark nests.
    a=crystals(rng,230,X,Y,.6); b=crystals(rng,330,X,2*Y,.6); c=crystals(rng,560,X,Y,.5); fine=crystals(rng,900,X,Y,.45); m=flow(rng,9,11,Y,X); n=flow(rng,22,26,Y,X)
    t=.34*a+.28*b+.22*c+.20*fine+.03*m
    rgb=lerp([92,102,110],[186,193,198],np.clip((t-.25)*1.7,0,1))
    rgb=blend(rgb,np.clip((b-.70-.02*m)*5,0,1)*.60,[70,79,88])
    rgb=blend(rgb,np.clip((n-2.6)*2.2,0,1)*np.clip(1.25-a,0,1)*.42,[58,65,72])
    rgb=blend(rgb,np.clip((c-.86)*8,0,1)*.55,[212,217,220])
    return rgb,176+16*(a-.5),84,(700,700)

def viscount_ramovy(rng):
    # Viscount White kerb: near-white quartz ground, soft grey smoke drawn diagonally and thin broken mica veins.
    w=X+2*Y+.10*flow(rng,2,2,Y,X)+.030*flow(rng,6,6,Y,X)+.007*flow(rng,20,20,Y,X); s=flow(rng,2,3,Y,X); a=crystals(rng,260,X,Y,.6); b=crystals(rng,380,X,Y,.6); c=crystals(rng,560,X,Y,.5); fine=crystals(rng,900,X,Y,.45); m=flow(rng,11,11,Y,X)
    v=np.zeros_like(X)
    for f,p,h in((3,.0,.007),(4,.37,.005),(7,.71,.004)):
        u=np.abs(((f*w+p)%1)-.5); v=np.maximum(v,np.exp(-u/(h*f))*np.clip(.25+.55*flow(rng,5,5,Y,X),0,1))
    t=.5+.25*(a-.5)+.24*(b-.5)+.24*(c-.5)+.20*(fine-.5)+.045*s+.03*m
    rgb=lerp([140,147,153],[216,221,223],np.clip(t,0,1))
    rgb=blend(rgb,v*(.35+.35*b),[104,112,121])
    rgb=blend(rgb,np.clip((b-.90)*9,0,1)*.35,[108,115,122])
    return rgb,86+10*(a-.5),84,(700,700)

def himalaya_jemna(rng):
    # Copper feldspar is sown grain by grain: only its share drifts along folded beds, so no colour patch has an edge.
    fold=.040*flow(rng,2,2,Y,X)+.011*flow(rng,3,5,Y,X)+.0022*flow(rng,7,9,Y,X); v=Y+fold; u=X+.03*flow(rng,2,2,Y,X)
    grain=crystals(rng,560,X,Y,.55); pick=crystals(rng,500,X,Y,.55); fine=crystals(rng,900,X,Y,.45); hue=crystals(rng,360,X,Y,.8)
    swath=.80*flow(rng,5,2,v,u)+.50*flow(rng,11,2,v,u)+.52*flow(rng,22,5,v,u)+.34*flow(rng,60,14,v,u)
    share=1/(1+np.exp(-2.6*(swath-.10)))
    own=np.clip((share*.86-pick)*2.4+.42,0,1)
    dark=lerp([41,39,38],[70,66,64],np.clip(.45+.8*(grain-.5)+.75*(fine-.5),0,1))
    copper=lerp([72,46,38],[152,98,76],np.clip(.5+.85*(grain-.5)+.8*(fine-.5),0,1)); copper=blend(copper,np.clip((hue-.72)*3,0,1)*.6,[146,68,45]); copper=blend(copper,np.clip((.22-hue)*4,0,1)*.45,[112,96,86])
    rgb=dark*(1-own[...,None]*.93)+copper*own[...,None]*.93
    # thin copper threads crossing the black beds
    for many,wide,share_ in((9,.075,.85),(17,.10,.7)):
        line=np.abs(flow(rng,many,2,v,u)+.16*flow(rng,40,30,Y,X)); rgb=blend(rgb,np.exp(-(line/wide)**2)*np.clip(flow(rng,6,4,Y,X)*1.5,0,1)*np.clip(1.5*pick-.1,0,1)*share_,[150,86,62])
    # black mica flecks stretched along the bed, thickest inside the copper zones
    lam=.7*flow(rng,520,260,v,u)+.5*flow(rng,840,420,v,u)+1.3*(grain-.5); rgb=blend(rgb,np.clip((lam-.40-.35*flow(rng,7,4,v,u))*1.4,0,1)*np.clip(.35+fine,0,1)*.55,[33,32,32])
    pale=np.clip((fine-.93)*14,0,1)*np.clip((grain-.35)*2,0,1); rgb=blend(rgb,pale*.45,[156,138,126])
    return rgb,90+16*(grain-.5),86,(700,700)

def zelena_vlaknita(rng):
    # Olive Green: short grey-green fibres laid one way, dark hornblende threads weaving between them, pale feldspar grains.
    # Only fine scales carry contrast; the broad ones merely bend the grain, so no clumps form.
    v=Y+.026*flow(rng,2,2,Y,X)+.0060*flow(rng,6,6,Y,X)+.0026*flow(rng,36,36,Y,X); u=X+.026*flow(rng,2,2,Y,X)+.004*flow(rng,9,9,Y,X)
    ids,_=cells(rng,820,(1.7,1)); tone,pick,kind=per_cell(rng,ids,3); fine=crystals(rng,900,X,Y,.45)
    fib=.30*flow(rng,40,14,v,u)+.36*flow(rng,100,34,v,u)+.66*flow(rng,230,80,v,u); f=.5*seed_value(fib,ids)+.5*fib
    d=1/(1+np.exp(-1.7*(f-.05+2.6*(pick-.5))))
    rgb=lerp([84,99,98],[134,150,146],.10+.65*tone+.30*fine)
    rgb=blend(rgb,d*(.50+.40*tone),[44,56,58])
    for r,c,w,k in((15,8,.050,.86),(32,15,.080,.82),(90,36,.10,.60)):
        l=np.abs(flow(rng,r,c,v,u)+.16*flow(rng,200,170,Y,X)); on=np.clip(.02+1.1*flow(rng,12,10,v,u),0,1); rgb=blend(rgb,np.clip(1.35-l/w,0,1)*on*(.25+.75*pick)*k,[24,33,36])
    rgb=blend(rgb,np.clip((kind-.84)*14,0,1)*(1-.50*d)*.70,[182,196,190])
    rgb=blend(rgb,np.clip((.06-kind)*30,0,1)*.55,[24,32,35])
    return rgb,92+16*(fine-.5),86,(700,700)

def paradiso_ostrovy(rng):
    # Paradiso: broad dark grey streams part round torn wine-red islands; laminae show only in places, end and fan out; a few eddies.
    v=Y.astype('f').copy();u=X.astype('f').copy()
    for _ in range(7):
        # an eddy winds the layers up instead of leaving them side by side
        cy,cx=rng.random(2);s=.030+.050*rng.random();t=(.5+.8*rng.random())*rng.choice([-1,1]);dy=(v-cy+.5)%1-.5;dx=(u-cx+.5)%1-.5;a=t*np.exp(-(dy*dy+dx*dx*.45)/(s*s))
        v,u=cy+dy*np.cos(a)-dx*np.sin(a)*.8,cx+dx*np.cos(a)+dy*np.sin(a)
    y0,x0=v,u
    v=y0+.042*flow(rng,2,2,y0,x0)+.017*flow(rng,5,4,y0,x0)+.0085*flow(rng,15,11,y0,x0)+.0022*flow(rng,48,36,y0,x0); u=x0+.05*flow(rng,2,2,y0,x0)+.014*flow(rng,9,8,y0,x0)
    ids,_=cells(rng,860,(1.35,1)); tone,pick,kind=per_cell(rng,ids,3); fine=crystals(rng,1000,X,Y,.45)
    isl=.50*flow(rng,6,2,v,u)+.66*flow(rng,17,4,v,u)+.56*flow(rng,46,7,v,u)+.44*flow(rng,115,10,v,u)-.12
    frag=.5*seed_value(isl,ids)+.5*isl; red=1/(1+np.exp(-2.9*(frag+.85*(pick-.5))))
    where=np.clip(.55+.85*flow(rng,5,3,v,u),0,1)                                                    # laminae live only here
    lam=.75*flow(rng,46,5,v,u)+.85*flow(rng,105,8,v,u)+.55*flow(rng,210,14,v,u)
    slate=lerp([42,41,46],[84,81,87],.32+.42*tone+.17*lam*where+.10*flow(rng,7,4,v,u))
    wine=lerp([58,39,42],[108,69,70],.34+.38*tone+.18*lam*where+.13*flow(rng,8,4,v,u))
    rgb=slate*(1-red[...,None])+wine*red[...,None]
    for r,c,w,k in((20,5,.050,.72),(44,7,.075,.72),(96,12,.11,.62)):
        d=np.abs(flow(rng,r,c,v,u)); on=np.clip(.20+1.1*flow(rng,8,4,v,u),0,1)*np.clip(1.25-red,.15,1); rgb=blend(rgb,np.clip(1.35-d/w,0,1)*on*where*k*(.45+.55*pick),[25,23,27])
    # pale beaded threads along some island shores
    shore=np.exp(-(isl/.075)**2)*np.clip(-.15+1.2*flow(rng,7,5,v,u),0,1); rgb=blend(rgb,shore*np.clip(1.5*pick-.25,0,1)*.62,[170,160,162])
    grain=np.clip(.25+.8*flow(rng,6,5,v,u),0,1)*(1-red); rgb=blend(rgb,grain*np.clip((kind-.80)*7,0,1)*.50,[142,142,148]); rgb=blend(rgb,grain*np.clip((.18-kind)*8,0,1)*.60,[28,28,32])
    apr=np.clip(.8*flow(rng,9,4,v,u)+.35*flow(rng,40,9,v,u)-1.85,0,1)*1.8; rgb=blend(rgb,np.clip(apr,0,1)*np.clip(1.25-pick,0,1)*.50,[156,112,98])
    rgb=blend(rgb,np.clip((kind-.95)*20,0,1)*.34,[158,142,146]); rgb*=(.86+.28*fine)[...,None]
    rgb=np.stack([gaussian_filter(rgb[...,c],.45,mode='wrap') for c in range(3)],-1)
    return rgb,92+16*(fine-.5),86,(700,700)

def svestkova_ruzova(rng):
    # Plum-dark granite: blue-black mica ground crowded with ragged grey-mauve feldspar flakes, and loose old-rose crystals a thumbnail wide.
    wx=X+.0011*flow(rng,40,40,Y,X)+.0007*flow(rng,110,110,Y,X); wy=Y+.0011*flow(rng,40,40,Y,X)+.0007*flow(rng,110,110,Y,X)
    big=crystals(rng,96,wx,wy,1.6); mid=crystals(rng,190,wx,wy,.7); b=crystals(rng,330,X,2*Y,.6); c=crystals(rng,560,X,Y,.5); fine=crystals(rng,900,X,Y,.45); m=flow(rng,7,7,Y,X)
    t=.30*mid+.30*b+.24*c+.16*fine+.03*m
    rgb=lerp([24,24,31],[122,114,124],np.clip((t-.30)*1.9,0,1))
    rgb=blend(rgb,np.clip((.34-b)*4,0,1)*.6,[20,20,27])
    rose=np.clip((big-.60+.03*m)*3.2,0,1)*np.clip(.12+.75*c+.45*b,0,1)
    rgb=blend(rgb,rose*.74,[164,120,113])
    rgb=blend(rgb,np.clip((mid-.86)*8,0,1)*np.clip(.25+b,0,1)*.55,[150,140,148])
    return rgb,84+14*(b-.5),84,(700,700)

def orion_ihlicovy(rng):
    # Orion of a photographed slab: grey-lavender ground of fine short needles swept one way, soft plum belts, and small maroon to black mica flakes gathered along the flow.
    u=_uhol(rng,.62,((150,.20),(48,.14),(16,.10))); g=crystals(rng,760,X,Y,.5); f=crystals(rng,1100,X,Y,.4)
    a=_pole(rng,u,.55,5,1.2); b=_pole(rng,u,1.0,10,1.5); c=_pole(rng,u,7,30,3.4); w=_pole(rng,u,20,22,5.0); v=_pole(rng,u,2.4,16,2.2)
    belt=np.clip(.40+.22*c+.18*w,0,1)
    t=np.clip(.58+.10*a+.060*b+.030*v-.22*(belt-.4)+.42*(g-.5)+.34*(f-.5),0,1)
    rgb=np.where(t[...,None]<.5,lerp([58,55,62],[124,122,131],np.clip(t*2,0,1)),lerp([124,122,131],[186,186,195],np.clip(t*2-1,0,1)))
    rgb=blend(rgb,belt*.26,lerp([72,58,72],[126,112,126],t))
    ids,_=cells(rng,560,(1.25,1)); tone,kind=per_cell(rng,ids,2); share=np.clip(.055+.085*belt+.060*b+.045*v,0,.42)
    m=gaussian_filter((tone<share).astype('f'),.8,mode='wrap'); rgb=blend(rgb,m*(.55+.35*kind),lerp([84,56,66],[40,37,46],np.clip(kind*1.6-.3,0,1)))
    ids,_=cells(rng,900); tone,=per_cell(rng,ids,1); rgb=blend(rgb,gaussian_filter((tone<share*.9).astype('f'),.5,mode='wrap')*.62,[52,45,56])
    return _hot(rgb,.40),92+14*(f-.5),88,(700,700)

def aurora_vlny(rng):
    # India Aurora of a photographed slab: hair-fine steel-dark and taupe threads fanned in packets, each packet bent into and cut off by an oblique shear band; salmon seams and
    # spindles follow the threads, dark lenses stay between them, every border broken grain by grain.
    y,x=Y[::2,::2],X[::2,::2]; F=lambda r,c:flow(rng,r,c,Y,X)[::2,::2]
    s=4*x+1*y+.34*F(2,2)+.10*F(4,3); d=np.abs(s-np.round(s))*2; sila=np.clip(.62+.75*F(2,3),.08,1)
    blizko=np.exp(-(d/(.34+.10*F(3,3)))**2)*sila; vnutri=.42*F(3,2)+.20*F(6,5)+.09*F(13,11)
    u=(vnutri*(1-.6*blizko)-1.30*blizko).astype('f')
    g=crystals(rng,860,X,Y,.5); f=crystals(rng,1200,X,Y,.4); loc=flow(rng,3,3,Y,X); up=lambda a:map_coordinates(a.astype('f'),[Y*1024,X*1024],order=1,mode='grid-wrap'); pas=up(np.exp(-(d/.13)**2)*sila)
    l=_pole(rng,u,.8,40,1.8); k=_pole(rng,u,1.5,40,2.2); m=_pole(rng,u,3.0,44,3.0); n=_pole(rng,u,9,34,4.4)
    p=_pole(rng,u,1.7,44,2.8); q=_pole(rng,u,.9,32,2.0); r=_pole(rng,u,3.9,44,3.2); z=_pole(rng,u,6.5,40,3.8)
    t=np.clip(.40+.095*l+.085*k+.060*m+.060*n+.52*(g-.5)+.42*(f-.5),0,1)
    rgb=np.where(t[...,None]<.45,lerp([36,41,52],[92,84,87],np.clip(t/.45,0,1)),lerp([92,84,87],[166,142,136],np.clip((t-.45)/.55,0,1)))
    s=np.maximum(np.maximum(.80*p-1.02,.85*r-1.02),np.maximum(.66*q-1.10,.80*z-1.16))+.22*loc+.40*pas-.02; los=lerp([124,86,76],[196,150,134],np.clip(.05+.55*g+.55*f,0,1))
    w=np.clip((s+1.15*(g-.5)+.95*(f-.5))*1.3,0,1); rgb=blend(rgb,w*.80,los)
    e=np.clip((np.maximum(-.95*z,np.maximum(-m,-.8*r))-.86+.10*n-.5*pas+.75*(g-.5))*1.7,0,1)*(1-w); rgb=blend(rgb,e*.84,lerp([27,34,48],[70,78,94],f))
    ids,_=cells(rng,820); tone,=per_cell(rng,ids,1); rgb=blend(rgb,gaussian_filter((tone<.07).astype('f'),.6,mode='wrap')*.6,[38,38,44])
    return _hot(rgb,.36),88+16*(f-.5),88,(700,700)

def himalaja_zily(rng,tepla=False):
    # Himalaya Blue of the photographed double graves: blue-grey ground of fine short needles, soft slate islands, and thin tan to salmon veils running round them.
    u=_uhol(rng,.30,((110,.42),(40,.26),(14,.16))); g=crystals(rng,760,X,Y,.5); f=crystals(rng,1100,X,Y,.4)
    a=_pole(rng,u,.55,4,1.2); b=_pole(rng,u,1.1,9,1.5); c=_pole(rng,u,8,9,3.0)
    x,y=X+.035*flow(rng,4,4,Y,X),Y+.030*flow(rng,4,4,Y,X); isl=.70*flow(rng,6,9,y,x)+.42*c+.10*b; w=np.clip((isl-.10)*1.3,0,1)
    t=np.clip(.50+.045*a+.045*b+.03*c-.10*w+.52*(g-.5)+.46*(f-.5),0,1)
    rgb=np.where(t[...,None]<.5,lerp(*(([44,42,42],[102,95,90]) if tepla else ([50,49,57],[112,108,114])),np.clip(t*2,0,1)),lerp(*(([102,95,90],[166,154,145]) if tepla else ([112,108,114],[180,173,175])),np.clip(t*2-1,0,1)))
    rgb=blend(rgb,w*.36,lerp([42,48,64],[98,104,122],t))
    k=flow(rng,9,8,y,x); veil=np.maximum(np.exp(-((isl+.05)/.16)**2),.8*np.exp(-(k/.10)**2)); q=_pole(rng,u,2.2,34,2.8); z=_pole(rng,u,4.0,40,3.2)
    m=np.clip(veil*(.30+.26*q)+.62*np.clip(z-1.0,0,1.2)+.34*np.clip(q-1.1,0,1)+1.0*(veil+np.clip(z-1.0,0,1))*(g-.5),0,1); m=np.clip(m+(.34*np.clip(.75-w,0,1)*np.clip(1+.9*k,0,2)*np.clip(.35+g,0,1) if tepla else 0),0,1); rgb=blend(rgb,m*.80,lerp(*(([108,78,58],[184,138,106]) if tepla else ([122,90,78],[196,158,142])),np.clip(.5*g+.5*f,0,1)))
    return _hot(rgb,.40),90+14*(f-.5),88,(700,700)

def himalaja_tepla(rng):
    # The brown block of the same stone: olive-brown ground, tan veils spread wider between slate islands.
    return himalaja_zily(rng,True)

def _riasy(rng,k):
    # folded stream coordinates: broad bends, local eddies that differ from place to place, small crinkle
    e=np.clip(.55+.9*flow(rng,3,3,Y,X),.05,1.7)
    v=Y+k*(.050*flow(rng,2,2,Y,X)+.026*e*flow(rng,5,4,Y,X)+.011*e*flow(rng,12,9,Y,X)+.0032*flow(rng,30,22,Y,X))
    u=X+k*(.050*flow(rng,2,2,Y,X)+.030*e*flow(rng,5,5,Y,X)+.010*e*flow(rng,13,11,Y,X))
    return v,u

def viscount_prudovy(rng):
    # Viscount White, pale: near-white quartz combed by thin grey mica threads that fork, fade out and return.
    v,u=_riasy(rng,.72);a=crystals(rng,420,X,Y,.7);b=crystals(rng,560,X,Y,.6);f=crystals(rng,900,X,Y,.45);s=.6*flow(rng,3,2,v,u)+.4*flow(rng,8,3,v,u)
    t=np.zeros_like(X)
    for r,c,w,k,o in((26,4,.13,.55,.05),(52,6,.17,.75,.0),(96,9,.24,.75,.0),(170,16,.34,.55,.05)):
        g=flow(rng,r,c,v,u);on=np.clip(.52+.75*flow(rng,max(4,r//7),c,v,u)+.35*s-o,0,1);wd=w*np.clip(1+.8*flow(rng,r//4,c,v,u),.3,2.2);t=1-(1-t)*(1-k*on*np.exp(-(g/wd)**2))
    share=np.clip(.16+.10*s+.78*t,0,1);own=np.clip((share-b*.85)*2.2+.42,0,1);w=.45*share+.55*own*np.clip(share*1.7,0,1)
    light=lerp([158,162,170],[222,224,230],.55+.42*(a-.5)+.36*(f-.5)-.10*s);dark=lerp([66,72,84],[126,132,144],.5+.6*(f-.5)+.4*(a-.5))
    rgb=light*(1-w)[...,None]+dark*w[...,None]
    rgb=blend(rgb,np.clip((b-.93)*12,0,1)*.45,[84,90,102])
    return rgb,84+12*(a-.5),84,(700,700)

def viscount_tecuci(rng):
    # Viscount White, strongly folded: charcoal speckled beds, white quartz streams from hairlines to a hand's width that split, pinch out and curl.
    v,u=_riasy(rng,1.12);a=crystals(rng,430,X,Y,.7);b=crystals(rng,540,X,Y,.6);f=crystals(rng,900,X,Y,.45)
    big=.10*flow(rng,3,2,v,u)+.30*flow(rng,9,4,v,u)
    g=big+.46*flow(rng,21,5,v,u)+.44*flow(rng,46,8,v,u)+.26*flow(rng,95,18,v,u)+.16*flow(rng,210,50,v,u)
    share=.10+.86/(1+np.exp(-(g-.36)*2.7))
    for r,c,w,k in((13,4,.085,.95),(24,5,.10,.9),(44,7,.14,.75),(80,11,.18,.5)):
        q=flow(rng,r,c,v,u);on=np.clip(.36+1.0*flow(rng,8,4,v,u)+.35*big,0,1);wd=w*np.clip(1+1.1*flow(rng,r,c*2,v,u),.2,2.6);share=1-(1-share)*(1-k*on*np.exp(-(q/wd)**2))
    for r,c,w,k in((14,4,.07,.7),(34,8,.11,.6),(80,14,.2,.45)):       # mica threads inside the white streams
        q=flow(rng,r,c,v,u);on=np.clip(.35+.9*flow(rng,7,5,v,u),0,1);share=share*(1-k*on*np.exp(-(q/w)**2))
    own=np.clip((share*1.12-.06-b*.9)*2.0+.5,0,1);w=.50*share+.50*own
    dark=lerp([36,41,49],[124,130,140],.42+.62*(a-.5)+.55*(f-.5));light=lerp([170,175,183],[232,234,238],.55+.40*(a-.5)+.35*(f-.5))
    rgb=dark*(1-w)[...,None]+light*w[...,None]
    rgb=blend(rgb,np.clip((crystals(rng,520,X,Y,.55)-.86)*9,0,1)*.5*(1-share),[24,28,36])
    return rgb,84+12*(a-.5),84,(700,700)

def viscount_zvrasneny(rng):
    # Viscount White cut across the folds: charcoal mica packed in thin parallel threads that bend into tight hooks, pale quartz ribbons between them.
    F=lambda r,a=None:flow(rng,r,r if a is None else a,Y,X)
    y=Y+.060*F(2)+.034*F(4)+.014*F(7)+.004*F(18);x=X+.050*F(2)+.028*F(5)+.006*F(13);v=y+.018*flow(rng,4,7,y,x);u=x
    a=crystals(rng,520,X,Y,.7);b=crystals(rng,700,X,Y,.6);c=crystals(rng,940,X,Y,.45);f=lambda r,q:flow(rng,r,q,v,u)
    big=f(7,3);g=.42*big+.50*f(20,4)+.50*f(44,6)+.42*f(92,11)+.24*f(190,24);share=1/(1+np.exp(-(g+.10)*2.5))
    for r,q,w,k in((11,3,.075,.95),(23,5,.085,.85),(52,7,.13,.6)):
        on=np.clip(.25+1.1*f(6,4),0,1);share=1-(1-share)*(1-k*on*np.exp(-(f(r,q)/w)**2))
    for r,q,w,k in((17,4,.08,.8),(38,6,.12,.65)):
        on=np.clip(.30+1.0*f(7,4),0,1);share=share*(1-k*on*np.exp(-(f(r,q)/w)**2))
    own=np.clip((share*1.15-.08-b*.95)*2.0+.5,0,1);w=.52*share+.48*own
    dark=lerp([38,37,42],[112,108,114],.38+.62*(a-.5)+.55*(c-.5));light=lerp([158,154,158],[222,219,221],.55+.40*(a-.5)+.35*(c-.5))
    return lerp(dark,light,w),86+12*(c-.5),86,(700,700)

def juparana_india(rng):
    # Juparana India: salmon feldspar lenses swept round by pale green-grey beds, and by bundles of dark mica threads that fold, fork and close again.
    e=np.clip(.55+.8*flow(rng,3,3,Y,X),.1,1.6)
    v=Y+.085*flow(rng,2,2,Y,X)+.032*e*flow(rng,4,4,Y,X)+.009*e*flow(rng,10,9,Y,X)+.0035*flow(rng,28,24,Y,X);u=X+.07*flow(rng,2,2,Y,X)+.035*e*flow(rng,4,5,Y,X)+.010*e*flow(rng,12,11,Y,X)
    a=crystals(rng,430,X,Y,.7);b=crystals(rng,560,X,Y,.6);c=crystals(rng,900,X,Y,.45);f=lambda r,q:flow(rng,r,q,v,u)
    big=f(5,2);ruz=1/(1+np.exp(-(.46*big+.56*f(12,4)+.46*f(30,7)+.30*f(80,16)+.14)*2.4))      # where the pink lenses lie
    t=np.zeros_like(X);okraj=np.exp(-((ruz-.45)/.20)**2)                                          # threads crowd along their rims
    for r,q,w,k,o in((9,3,.10,.60,.14),(18,4,.13,.74,-.02),(36,5,.18,.78,-.14),(72,7,.25,.74,-.20),(140,12,.34,.62,-.20)):
        g=f(r,q);on=np.clip(.22+.70*f(max(4,r//6),q)+.55*okraj-.30*np.clip((ruz-.62)*6,0,1)-o,0,1);t=1-(1-t)*(1-k*on*np.exp(-(g/(w*np.clip(1+.8*f(max(4,r//4),q),.35,2.2)))**2))
    pole=np.clip(.5+.9*f(7,3),0,1)*(1-ruz)*.55
    share=np.clip(.05+.95*t+.45*pole,0,1);own=np.clip((share-b*.85)*2.1+.44,0,1);w=.50*share+.50*own*np.clip(share*1.6,0,1)
    salm=lerp([180,144,128],[224,198,184],.5+.6*(a-.5)+.45*(c-.5));zel=lerp([160,158,148],[220,216,204],.5+.6*(a-.5)+.45*(c-.5));dark=lerp([62,74,76],[126,138,136],.5+.6*(c-.5)+.5*(a-.5))
    rgb=lerp(zel,salm,np.clip((ruz-.30)*2.2+.35*(b-.5),0,1));rgb=rgb*(1-w)[...,None]+dark*w[...,None]
    rgb=blend(rgb,np.clip((b-.94)*14,0,1)*.5,[74,80,80])
    return rgb,86+12*(a-.5),86,(700,700)

def bahama_mapa(rng):
    # Bahama Blue cut across the beds: a dark slate face mapped with soft cloudy patches, each patch combed by short curved pale fibres.
    a=crystals(rng,420,X,Y,.7);b=crystals(rng,700,X,Y,.5);u=X+.020*flow(rng,3,4,Y,X)+.012*flow(rng,7,8,Y,X)+.009*flow(rng,22,16,Y,X);v=Y+.020*flow(rng,4,3,Y,X)+.012*flow(rng,8,7,Y,X)+.007*flow(rng,16,18,Y,X)
    f=lambda r,q:flow(rng,r,q,v,u);m=.40*f(10,7)+.55*f(22,15)+.45*f(48,32)
    on=1/(1+np.exp(-(m+.05)*3.6));vl=.5*f(70,10)+.5*f(150,20)+.45*f(300,40);ot=.5*f(12,80)+.5*f(24,170)
    k=np.clip(.5+.5*f(5,5)*1.6,0,1);t=(vl*k+ot*(1-k))
    w=np.clip(.17+.20*on+.17*on*np.clip(t,-1,1)+.10*np.clip(t,-1,1)+.32*(a-.5)+.16*(b-.5),0,1)
    rgb=lerp([34,37,48],[132,138,154],w);rgb=blend(rgb,np.clip((t-.75)*2.2,0,1)*on*.35,[168,172,184])
    return rgb,86+10*(a-.5),86,(700,700)
def paradiso_pena(rng):
    # Viscont Brown: an even brown-grey grained ground with scattered knots of pale blue-grey curls and a few salmon eyes.
    a=crystals(rng,400,X,Y,.7);b=crystals(rng,620,X,Y,.5);c=crystals(rng,980,X,Y,.4)
    u=X+.040*flow(rng,3,4,Y,X)+.030*flow(rng,7,8,Y,X)+.014*flow(rng,15,14,Y,X)+.004*flow(rng,40,36,Y,X);v=Y+.040*flow(rng,4,3,Y,X)+.030*flow(rng,8,7,Y,X)+.014*flow(rng,14,15,Y,X)+.004*flow(rng,36,40,Y,X);f=lambda r,q:flow(rng,r,q,v,u)
    hnizda=np.clip(.22+1.1*flow(rng,7,6,Y,X)+.45*flow(rng,17,14,Y,X),0,1)
    g=.5+.10*f(7,4)+.13*f(28,7)+.12*f(70,12)+.38*(a-.5)+.30*(b-.5)+.16*(c-.5);rgb=lerp([58,52,54],[142,128,124],np.clip(g,0,1))
    for r,q,wd,k in((11,6,.12,.95),(22,10,.15,.75),(46,16,.18,.5)):
        l=np.exp(-(f(r,q)/wd)**2);rgb=blend(rgb,np.clip(l*hnizda*k*(.75+.7*(b-.5)),0,.9),[172,180,190])
        l=np.exp(-((f(r,q)-.30)/wd)**2);rgb=blend(rgb,np.clip(l*hnizda*k*.7,0,.8),[52,50,56])
    o=np.clip((f(16,12)-1.25)*3,0,1)*np.clip(hnizda*1.4,0,1);rgb=blend(rgb,o*(.55+.5*(a-.5)),[184,136,112])
    return rgb,86+10*(a-.5),86,(700,700)
def aurora_rovna(rng):
    # Indian Aurora cut along the beds: a quiet grey-brown ground, straight hair-fine black and rose streaks and a few long rose lenses, all of it salted with grain.
    e=np.clip(.5+.8*flow(rng,3,3,Y,X),.05,1.5)
    v=Y+.010*flow(rng,2,2,Y,X)+.0030*e*flow(rng,5,3,Y,X)+.0014*e*flow(rng,14,7,Y,X)+.0010*flow(rng,36,20,Y,X);u=X+.05*flow(rng,2,2,Y,X)+.012*e*flow(rng,5,4,Y,X);f=lambda r,q:flow(rng,r,q,v,u)
    a=crystals(rng,430,X,Y,.7);b=crystals(rng,600,X,Y,.6);c=crystals(rng,960,X,Y,.45)
    siroke=.17*f(7,2)+.28*f(16,2);h=siroke+.34*f(38,4)+.34*f(80,6)+.34*f(160,9)+.26*f(300,20)
    w=np.clip(.44+.30*h+.46*(b-.5)+.34*(c-.5),0,1)
    for r,q,wd,k in((40,3,.10,.70),(90,5,.13,.62),(170,9,.20,.50),(300,16,.28,.40)):
        on=np.clip(.35+1.0*f(max(4,r//9),3)-.3*siroke,0,1);w=w*(1-k*on*np.exp(-(f(r,q)/wd)**2))
    sos=np.clip((f(9,2)+.35*f(30,4)+.25*f(90,8)-.72)*2.0,0,1)*np.clip(1.1-1.3*np.clip((c-.60)*3,0,1),0,1);w=w*(1-.55*sos)+.55*sos*np.clip(.86+.3*(a-.5),0,1)
    tm=np.clip((-f(11,2)-.35*f(34,4)-.25*f(100,9)-.95)*2.2,0,1);w=w*(1-.78*tm)
    hned=lerp([36,35,42],[104,90,88],np.clip(w*1.75,0,1));rgb=lerp(hned,lerp([112,82,76],[160,122,112],.5+.7*(a-.5)),np.clip((w-.46)*2.6+.35*(c-.5),0,1))
    rgb=blend(rgb,np.clip((b-.90)*9,0,1)*.45,[40,40,46]);rgb=blend(rgb,np.clip((c-.92)*9,0,1)*.28,[176,150,142])
    return rgb,86+12*(a-.5),86,(700,700)

def himalaja_plamene(rng):
    # Himalaya slab sawn across the folds: a grainy brown-rose ground, salmon flames with frayed tips, and charcoal mica ropes that curl between them.
    e=np.clip(.55+.8*flow(rng,3,3,Y,X),.1,1.6)
    v=Y+.085*flow(rng,2,2,Y,X)+.030*e*flow(rng,4,4,Y,X)+.0085*e*flow(rng,10,9,Y,X)+.0035*flow(rng,28,26,Y,X);u=X+.07*flow(rng,2,2,Y,X)+.030*e*flow(rng,4,5,Y,X)+.0085*e*flow(rng,11,10,Y,X)+.003*flow(rng,30,28,Y,X)
    f=lambda r,q:flow(rng,r,q,v,u);a=crystals(rng,420,X,Y,.7);b=crystals(rng,600,X,Y,.6);c=crystals(rng,960,X,Y,.45)
    h=.34*f(7,3)+.44*f(15,5)+.50*f(32,8)+.44*f(70,15)+.34*f(150,30);zrn=.5*(b-.5)+.5*(a-.5)
    ruz=np.clip((h*.80+zrn*2.9-.10)*1.10+.38,0,1)
    t=np.zeros_like(X)
    for r,q,w,k,o in((9,3,.15,.85,-.05),(18,4,.20,.85,-.12),(38,7,.27,.80,-.16),(80,13,.36,.70,-.18),(160,26,.42,.5,-.1)):
        on=np.clip(.18+1.1*f(max(4,r//4),q)-.35*h-o,0,1);t=1-(1-t)*(1-k*on*np.exp(-(f(r,q)/(w*np.clip(1+.8*f(max(4,r//3),q),.3,2.2)))**2))
    tma=np.clip((t-b*.80-c*.20)*2.2+.40,0,1)*.66+t*.34
    hned=lerp([66,52,52],[134,104,98],.5+.7*(a-.5)+.5*(c-.5));losos=lerp([104,74,68],[196,150,136],.5+.6*(a-.5)+.5*(c-.5));uhol=lerp([26,27,32],[66,64,70],.45+.7*(c-.5)+.4*(a-.5))
    rgb=lerp(hned,losos,ruz);rgb=rgb*(1-tma)[...,None]+uhol*tma[...,None];rgb=blend(rgb,np.clip((b-.90)*10,0,1)*.55,[44,42,46])
    return rgb,86+12*(a-.5),86,(700,700)

def bahama_ihlicova(rng):
    # Bahama Blue sawn along the schist: countless short needles of pale quartz and violet-grey mica, all leaning one way, with a few longer white threads.
    e=np.clip(.5+.8*flow(rng,3,3,Y,X),.05,1.5);z=Y-X
    v=z+.030*flow(rng,2,2,Y,X)+.010*e*flow(rng,6,5,Y,X)+.0028*flow(rng,20,18,Y,X);u=X+.04*flow(rng,2,2,Y,X)+.010*e*flow(rng,7,6,Y,X)
    a=crystals(rng,520,X,Y,.6);c=crystals(rng,960,X,Y,.45);f=lambda r,q:flow(rng,r,q,v,u)
    h=.16*f(9,3)+.24*f(24,6)+.34*f(60,12)+.50*f(130,24)+.56*f(260,48)+.40*f(420,90)+.9*(a-.5)+.6*(c-.5)
    t=1/(1+np.exp(-h*1.75));rgb=lerp([74,73,84],[178,177,189],t)
    nit=np.zeros_like(X)
    for r,q,w,k in((40,9,.07,.55),(95,20,.11,.50),(180,40,.16,.40)):
        on=np.clip(-.10+1.3*f(max(5,r//5),q),0,1);nit=1-(1-nit)*(1-k*on*np.exp(-(f(r,q)/w)**2))
    rgb=blend(rgb,nit*.55,[226,225,232]);d=np.clip(-.15+1.2*f(22,8),0,1)*np.exp(-(f(110,26)/.16)**2);rgb=blend(rgb,d*.5,[44,42,52])
    return rgb,86+12*(a-.5),86,(700,700)

def viscont_nite(rng):
    # A quiet grey-brown gneiss: fine salt-and-pepper ground drawn out along the beds, crossed by scattered bundles of hair-thin white threads that bend and hook, with a few blush lenses.
    e=np.clip(.5+.8*flow(rng,3,3,Y,X),.05,1.6);z=Y-X
    v=z+.055*flow(rng,2,2,Y,X)+.028*e*flow(rng,4,4,Y,X)+.011*e*flow(rng,10,9,Y,X)+.0035*e*flow(rng,24,22,Y,X);u=X+.05*flow(rng,2,2,Y,X)+.028*e*flow(rng,5,5,Y,X)+.010*e*flow(rng,11,10,Y,X)
    f=lambda r,q:flow(rng,r,q,v,u);a=crystals(rng,440,X,Y,.7);b=crystals(rng,620,X,Y,.6);c=crystals(rng,980,X,Y,.45)
    h=.34*f(20,6)+.42*f(60,16)+.46*f(140,40)+.34*f(300,90);g=np.clip(.48+.17*h+.34*(a-.5)+.30*(b-.5)+.16*(c-.5)+.05*f(4,2),0,1)
    rgb=lerp([70,68,69],[158,153,153],g)
    nit=np.zeros_like(X);zv=np.clip(-.18+1.25*f(5,3),0,1)
    for r,q,w,k in((16,4,.045,.80),(34,7,.070,.72),(70,13,.110,.58),(140,26,.16,.42)):
        on=np.clip((.10+1.0*f(max(4,r//4),q))*(.25+1.1*zv),0,1);nit=1-(1-nit)*(1-k*on*np.exp(-(f(r,q)/(w*np.clip(1+.7*f(max(4,r//3),q),.4,2.)))**2))
    rgb=blend(rgb,nit*np.clip(.72+.5*(b-.5),0,1),[226,226,228])
    d=np.clip(-.1+1.1*f(7,3),0,1)*np.exp(-(f(52,11)/.13)**2);rgb=blend(rgb,d*.45,[46,45,48]);r=np.clip((f(6,3)*.7+f(18,7)*.5+.25*f(90,30)-1.02)*3.0,0,1);rgb=blend(rgb,r*.42,[196,146,134])
    return rgb,86+12*(a-.5),86,(700,700)

def paradiso_modrave(rng):
    # Paradiso sawn across: short salmon and plum flecks packed between charcoal wisps, washed through by pale blue-grey threads that swing like smoke.
    e=np.clip(.55+.8*flow(rng,3,3,Y,X),.1,1.6)
    v=Y+.075*flow(rng,2,2,Y,X)+.030*e*flow(rng,4,4,Y,X)+.011*e*flow(rng,10,9,Y,X)+.004*flow(rng,26,24,Y,X);u=X+.06*flow(rng,2,2,Y,X)+.030*e*flow(rng,4,5,Y,X)+.010*e*flow(rng,11,10,Y,X)+.004*flow(rng,28,26,Y,X)
    f=lambda r,q:flow(rng,r,q,v,u);a=crystals(rng,430,X,Y,.7);b=crystals(rng,600,X,Y,.6);c=crystals(rng,960,X,Y,.45)
    h=.20*f(8,3)+.34*f(20,6)+.50*f(48,14)+.52*f(105,32)+.42*f(220,70);r=np.clip(.50+.36*h+.55*(a-.5)+.45*(b-.5),0,1);t=np.zeros_like(X)
    for q,w_,wd,k in((12,4,.14,.75),(28,7,.22,.75),(60,16,.30,.70),(130,36,.38,.55)):
        on=np.clip(.30+1.0*f(max(4,q//4),w_),0,1);t=1-(1-t)*(1-k*on*np.exp(-(f(q,w_)/wd)**2))
    t=np.clip((t-b*.58-c*.18)*2.3+.46,0,1)*.68+t*.24
    base=lerp([92,62,62],[182,136,126],r)*lerp([.94,.94,.96],[1.06,1.05,1.05],c);uhol=lerp([24,25,32],[64,62,72],.5+.7*(c-.5));rgb=base*(1-t)[...,None]+uhol*t[...,None]
    n=np.zeros_like(X);zv=np.clip(.05+1.1*f(5,2),0,1)
    for q,w_,wd,k in((14,3,.13,.8),(32,6,.20,.72),(74,13,.26,.6),(150,30,.3,.4)):
        on=np.clip((.32+1.0*f(max(4,q//4),w_))*(.35+zv),0,1);n=1-(1-n)*(1-k*on*np.exp(-(f(q,w_)/wd)**2))
    rgb=blend(rgb,np.clip(n*(.80+.9*(b-.5)),0,1),[164,172,186])
    return rgb,86+12*(a-.5),86,(700,700)

def lapponia_zelena(rng):
    # Verde Lapponia: a banded gneiss of blush quartz, mint-green mica and near-black beds, drawn out into long tapering ribbons with frayed rims.
    e=np.clip(.55+.7*flow(rng,3,3,Y,X),.1,1.5)
    v=Y+.050*flow(rng,2,2,Y,X)+.020*e*flow(rng,4,3,Y,X)+.0055*e*flow(rng,11,7,Y,X)+.0016*flow(rng,34,20,Y,X);u=X+.05*flow(rng,2,2,Y,X)+.02*e*flow(rng,5,4,Y,X)
    a=crystals(rng,430,X,Y,.7);b=crystals(rng,620,X,Y,.6);c=crystals(rng,1000,X,Y,.45);f=lambda r,q:flow(rng,r,q,v,u)
    h=.50*f(9,2)+.52*f(19,3)+.46*f(40,5)+.34*f(88,9)+.17*f(190,18)+.10*f(380,40)+.10*(b-.5)      # bed height: blush on top, black at the bottom
    jem=.5+.5*np.clip(.9*f(150,9)+.5*f(330,24),-1,1)
    blush=lerp([170,148,136],[216,198,186],.5+.6*(a-.5)+.5*(c-.5)+.25*(jem-.5));mint=lerp([62,112,96],[146,182,162],.45+.75*(jem-.5)+.5*(c-.5)+.3*(a-.5))
    green=lerp([20,64,54],[62,120,100],.45+.7*(jem-.5)+.6*(c-.5));dark=lerp([12,24,24],[36,58,52],.45+.8*(c-.5)+.4*(jem-.5))
    g=lambda t,w:(1/(1+np.exp(-np.clip((h-t)/w,-30,30))))[...,None]
    rgb=dark+(green-dark)*g(-.46,.090);rgb=rgb+(mint-rgb)*g(-.12,.100);rgb=rgb+(blush-rgb)*g(.36,.120)
    nit=np.exp(-(f(120,6)/.11)**2)*np.clip(.15+1.1*f(14,3),0,1)*(h>-.1);rgb=blend(rgb,nit*.70,[34,74,64])
    nit=np.exp(-(f(160,8)/.10)**2)*np.clip(.05+1.1*f(16,3),0,1)*(h<-.02);rgb=blend(rgb,nit*.55,[166,204,184])
    return rgb,90+10*(a-.5),90,(700,700)

def juparana_ruzova(rng):
    # Rose Juparana: an even salt-and-pepper ground of white, grey and black grains, stretched along the beds, with salmon feldspar eyes and smoky grey streaks.
    e=np.clip(.6+.7*flow(rng,3,3,Y,X),.1,1.5)
    v=Y+.040*flow(rng,2,2,Y,X)+.012*e*flow(rng,5,4,Y,X)+.0030*e*flow(rng,16,11,Y,X);u=X+.04*flow(rng,2,2,Y,X)+.015*e*flow(rng,5,5,Y,X);f=lambda r,q:flow(rng,r,q,v,u)
    p,q=X+.0016*flow(rng,40,40,Y,X),Y+.0016*flow(rng,40,40,Y,X)+.004*flow(rng,9,9,Y,X);a=crystals(rng,470,p,q,.7);b=crystals(rng,640,p,q,.6);c=crystals(rng,980,X,Y,.5);d=crystals(rng,400,p,q,.7)
    dym=.60*f(7,2)+.50*f(17,4)+.42*f(42,8)+.28*f(95,18);los=.55*f(10,4)+.60*f(24,9)+.50*f(55,18)+.30*f(120,36)
    L=1/(1+np.exp(-(los-.34)*3.6));D=1/(1+np.exp(-(dym-.20)*4.2));nit=np.exp(-(f(34,3)/.10)**2)*np.clip(.0+1.1*f(9,2),0,1)
    biel=lerp([176,168,164],[230,224,220],.5+.7*(a-.5)+.4*(c-.5));ruz=lerp([192,156,140],[228,198,184],.5+.7*(a-.5)+.4*(c-.5))
    rgb=lerp(biel,ruz,np.clip(L*1.0+.22*(d-.5)+.10,0,1))
    seda=np.clip((b-(.62-.34*D+.16*L-.20*nit))*7,0,1);rgb=blend(rgb,seda*.72,[112,112,114])
    tma=np.clip((.5*b+.5*d-(.690-.150*D+.055*L-.16*nit))*13,0,1);rgb=blend(rgb,tma*.86,[46,46,48])
    return rgb,88+10*(a-.5),88,(700,700)

def viscount_cesany(rng):
    # The same pale stone cut across the beds: long, almost parallel hair lines of grey mica, dense in some lanes and sparse in others, bent only gently.
    e=np.clip(.35+.9*flow(rng,3,3,Y,X),.0,1.4);v=Y+.040*flow(rng,2,2,Y,X)+.010*e*flow(rng,5,4,Y,X)+.0045*e*flow(rng,13,9,Y,X)+.0014*flow(rng,34,26,Y,X);u=X+.04*flow(rng,2,2,Y,X)+.012*e*flow(rng,5,5,Y,X)
    a=crystals(rng,440,X,Y,.7);b=crystals(rng,600,X,Y,.55);f=crystals(rng,900,X,Y,.45);s=.55*flow(rng,5,2,v,u)+.45*flow(rng,14,3,v,u);t=np.zeros_like(X)
    for r,c,w,k,o in((30,3,.10,.45,.15),(66,6,.18,.62,.05),(120,11,.27,.66,.0),(210,22,.36,.5,.0)):
        g=flow(rng,r,c,v,u);on=np.clip(.50+.65*flow(rng,max(4,r//9),c,v,u)+.35*s-o,0,1);wd=w*np.clip(1+.7*flow(rng,r//4,c,v,u),.3,2.);t=1-(1-t)*(1-k*on*np.exp(-(g/wd)**2))
    share=np.clip(.20+.09*s+.74*t,0,1);own=np.clip((share-b*.85)*2.0+.42,0,1);w=.45*share+.55*own*np.clip(share*1.7,0,1)
    light=lerp([150,153,161],[212,214,220],.55+.44*(a-.5)+.36*(f-.5)-.08*s);dark=lerp([66,71,82],[128,133,144],.5+.6*(f-.5)+.4*(a-.5))
    rgb=light*(1-w)[...,None]+dark*w[...,None]
    rgb=blend(rgb,np.clip((b-.92)*12,0,1)*.45,[84,90,102])
    return rgb,84+12*(a-.5),84,(700,700)

def viscount_rezany(rng):
    # The folded stone cut along its beds: dark speckled ground combed by long fine pale streaks, a few broader white streams that taper and fork.
    e=np.clip(.40+.8*flow(rng,3,3,Y,X),.0,1.4);v=Y+.052*flow(rng,2,2,Y,X)+.013*e*flow(rng,5,4,Y,X)+.0050*e*flow(rng,13,9,Y,X)+.0016*flow(rng,34,26,Y,X);u=X+.05*flow(rng,2,2,Y,X)+.014*e*flow(rng,5,5,Y,X)
    a=crystals(rng,430,X,Y,.7);b=crystals(rng,540,X,Y,.6);f=crystals(rng,900,X,Y,.45)
    big=.16*flow(rng,4,2,v,u)+.26*flow(rng,11,3,v,u);g=big+.36*flow(rng,26,4,v,u)+.36*flow(rng,60,7,v,u)+.34*flow(rng,130,13,v,u)+.20*flow(rng,240,30,v,u)
    share=.06+.66/(1+np.exp(-(g-.72)*2.7))
    for r,c,w,k,o in((9,2,.07,.80,.30),(19,3,.09,.82,.18),(38,5,.13,.6,.0),(85,9,.18,.45,.0)):
        q=flow(rng,r,c,v,u);on=np.clip(.34+.9*flow(rng,7,3,v,u)+.35*big-o,0,1);wd=w*np.clip(1+1.*flow(rng,r,c*2,v,u),.25,2.4);share=1-(1-share)*(1-k*on*np.exp(-(q/wd)**2))
    own=np.clip((share*1.10-.05-b*.9)*2.0+.5,0,1);w=.45*share+.55*own
    dark=lerp([38,43,51],[128,134,144],.42+.62*(a-.5)+.55*(f-.5));light=lerp([160,165,173],[222,225,229],.55+.40*(a-.5)+.35*(f-.5))
    rgb=dark*(1-w)[...,None]+light*w[...,None]
    rgb=blend(rgb,np.clip((crystals(rng,520,X,Y,.55)-.86)*9,0,1)*.5*(1-share),[26,30,38])
    return rgb,84+12*(a-.5),84,(700,700)

def viscount_hnedy(rng):
    # The same bedded stone in its warm trade: brown ground, cream streaks.
    rgb,*rest=viscount_rezany(rng);t=np.clip((rgb.mean(2)-52)/150,0,1)[...,None];rgb=lerp([64,50,43],[206,182,162],t[...,0])
    return rgb,*rest

def tan_brown_zrnity(rng):
    # Tan Brown seen close: blue-black ground of tiny pyroxene and mica grains; feldspar crystals of very unequal size, ragged at the rim and mottled inside.
    warp=.0032*flow(rng,46,46,Y,X)+.0016*flow(rng,130,130,Y,X); x,y=X+warp,Y+.0032*flow(rng,46,46,Y,X)+.0016*flow(rng,130,130,Y,X)
    fine=crystals(rng,820,X,Y,.5); grain=crystals(rng,520,X,Y,.6); mid=crystals(rng,300,X,Y,.8); rag=flow(rng,190,190,Y,X); share=np.zeros((N,N),'f'); hue=np.zeros((N,N),'f')
    rows,cols=(y*N),(x*N)
    for dens,part,size in((76,.13,.56),(122,.20,.56),(200,.22,.56)):
        big,_=cells(rng,dens,(1,1.1),200); tone,kind,sh=per_cell(rng,big,3)
        iy,ix=(np.round(rows).astype(int)%N,np.round(cols).astype(int)%N); a,b=big[0][iy,ix],big[1][iy,ix]; tone,kind,sh=tone[iy,ix],kind[iy,ix],sh[iy,ix]
        r=np.hypot((rows-a+N/2)%N-N/2,((cols-b+N/2)%N-N/2)*(.75+.6*tone))/(N/dens*size)
        f=np.clip((.52+.42*sh-r+.13*rag+.42*(grain-.5)+.22*(fine-.5))*4.2,0,1)*(kind<part)
        hue=np.where(f>share,tone,hue); share=np.maximum(share,f)
    share=share*np.clip(1.10-.62*np.clip((.40-fine)*3,0,1)-.35*np.clip((.35-grain)*3,0,1),0,1)
    ground=lerp([14,13,18],[86,82,90],np.clip(.30+.75*(fine-.5)+.55*(grain-.5)+.45*(mid-.5),0,1)**1.35)
    ground=blend(ground,np.clip((mid-.80)*7,0,1)*np.clip((fine-.3)*2,0,1)*.45,[78,66,60]); ground=blend(ground,np.clip((grain-.94)*20,0,1)*.6,[118,114,122])
    feld=lerp([80,58,51],[142,106,94],np.clip(.40+.55*(hue-.5)+.75*(grain-.5)+.55*(fine-.5),0,1)); feld=blend(feld,np.clip((hue-.72)*3,0,1)*.5,[118,96,74])
    rgb=ground*(1-share[...,None]*.80)+feld*share[...,None]*.80+(rng.normal(0,1,(N,N)).astype('f')*1.6)[...,None]
    return rgb,90+14*(fine-.5),84,(700,700)

def g603_jemna(rng):
    # Fine grey-white granite: 3-5 mm interlocking white feldspar, grey quartz and small mica, with faint rosy patches a hand wide.
    x,y=jittered(rng,.0009);a=crystals(rng,560,x,y,.6);b=crystals(rng,390,x,y,.7);c=crystals(rng,900,X,Y,.5);rose=np.clip(flow(rng,12,12,Y,X)*.7+.1,0,1)*np.clip((b-.45)*4,0,1)
    v=np.clip(.52+.62*(a-.5)+.42*(b-.5)+.30*(c-.5),0,1);rgb=lerp([84,85,89],[232,232,230],np.clip(v*1.25-.12,0,1))
    rgb=blend(rgb,np.clip((a-.91)*18,0,1)*np.clip((c-.25)*3,0,1)*.62,[78,79,84]);rgb=blend(rgb,np.clip((b-.955)*30,0,1)*.45,[92,93,97]);rgb=blend(rgb,rose*.34,[196,172,160])
    return rgb+(rng.normal(0,1,(N,N)).astype('f')*2.)[...,None],92+16*(c-.5),84,(700,700)

def tan_brown_cerveny(rng):
    # Tan Brown with round red-brown feldspar 1-2 cm, close together, in a blue-black fine ground.
    wy=.0022*flow(rng,60,60,Y,X)+.0011*flow(rng,150,150,Y,X);wx=.0022*flow(rng,60,60,Y,X)+.0011*flow(rng,150,150,Y,X);rows,cols=(Y+wy)*N,(X+wx)*N
    fine=crystals(rng,820,X,Y,.5);grain=crystals(rng,480,X,Y,.6);mid=crystals(rng,280,X,Y,.8);share=np.zeros((N,N),'f');hue=np.zeros((N,N),'f');core=np.zeros((N,N),'f')
    for dens,part,size in((72,.25,.58),(104,.25,.57),(170,.24,.55)):
        big,_=cells(rng,dens,(1,1.05),200);tone,kind,sh=per_cell(rng,big,3);iy,ix=(np.round(rows).astype(int)%N,np.round(cols).astype(int)%N);a,b=big[0][iy,ix],big[1][iy,ix];tone,kind,sh=tone[iy,ix],kind[iy,ix],sh[iy,ix]
        r=np.hypot((rows-a+N/2)%N-N/2,((cols-b+N/2)%N-N/2)*(.85+.35*tone))/(N/dens*size);f=np.clip((.70+.34*sh-r+.20*(grain-.5)+.12*(fine-.5))*5,0,1)*(kind<part);hue=np.where(f>share,tone,hue);core=np.where(f>share,np.clip(1-r,0,1),core);share=np.maximum(share,f)
    share=share*np.clip(1.05-.45*np.clip((.36-fine)*3,0,1)-.25*np.clip((.3-grain)*3,0,1),0,1)
    ground=lerp([11,13,16],[72,72,78],np.clip(.30+.7*(fine-.5)+.5*(grain-.5)+.5*(mid-.5),0,1)**1.4)
    feld=lerp([66,37,31],[136,80,62],np.clip(.32+.5*(hue-.5)+.5*(grain-.5)+.45*(fine-.5)+.35*core,0,1));feld=blend(feld,np.clip((hue-.78)*4,0,1)*.4,[104,82,58])
    return ground*(1-share[...,None]*.88)+feld*share[...,None]*.88+(rng.normal(0,1,(N,N)).astype('f')*1.5)[...,None],90+14*(fine-.5),84,(700,700)

def viscount_zrnity(rng):
    # Viscount White, green-grey and granular: salt-and-pepper grain drawn out along the flow; thin pale threads curl through it, here and there a wider quartz stream or a dark biotite film.
    c=np.clip(.25+.9*flow(rng,3,3,Y,X),0,1.3)
    v=Y+.045*flow(rng,2,2,Y,X)+.030*c*flow(rng,5,4,Y,X)+.016*c*flow(rng,11,9,Y,X)+.0042*flow(rng,26,20,Y,X)+.0012*flow(rng,60,50,Y,X)
    u=X+.05*flow(rng,2,2,Y,X)+.030*c*flow(rng,5,5,Y,X)+.014*c*flow(rng,12,11,Y,X)
    a=crystals(rng,720,X,Y,.5);b=crystals(rng,900,X,Y,.42);f=crystals(rng,900,X,Y,.42)
    s=.40*flow(rng,230,44,v,u)+.52*flow(rng,125,19,v,u)+.30*flow(rng,64,10,v,u)+.20*flow(rng,24,6,v,u)
    m=np.clip(.75+.55*flow(rng,6,4,v,u),.25,1.6)                      # calm grainy fields next to combed ones
    share=.40+.115*s*m+.045*flow(rng,5,3,v,u)
    for r,k_,w,k,o in((14,4,.075,.62,.30),(30,6,.11,.52,.15),(62,9,.16,.42,.05)):
        q=flow(rng,r,k_,v,u)+.10*flow(rng,120,60,Y,X);on=np.clip(.10+.95*flow(rng,7,5,v,u)-o,0,1);wd=w*np.clip(.9+1.0*flow(rng,r,k_*2,v,u),.25,2.6);share=1-(1-share)*(1-k*on*np.exp(-(q/wd)**2))
    w=1/(1+np.exp(-(share-.06-.40*a-.36*b)*11));w=.84*w+.16*np.clip(share,0,1)
    dark=lerp([16,20,21],[66,72,71],.35+.6*(f-.5)+.5*(a-.5));light=lerp([142,147,143],[220,223,217],.5+.5*(f-.5)+.5*(b-.5))
    rgb=dark*(1-w)[...,None]+light*w[...,None]
    for r,k_,w_,k,o in((12,4,.055,.75,.55),(30,6,.08,.6,.35)):          # biotite films
        q=np.abs(flow(rng,r,k_,v,u)+.12*flow(rng,120,60,Y,X));on=np.clip(1.1*flow(rng,6,4,v,u)-o,0,1);rgb=blend(rgb,np.clip(1.25-q/w_,0,1)*on*(.35+.65*a)*k,[24,29,33])
    p=np.clip((flow(rng,22,15,v,u)+.35*flow(rng,90,70,Y,X)-2.75)*1.3,0,1);rgb=blend(rgb,p*(.25+.75*b),[204,202,196])   # small quartz knots
    return rgb,84+12*(a-.5),84,(700,700)

def _halandia(rng,k,podiel,ostr,dk,ru,vln,zrno):
    """k = hustota pruhov, podiel = prah lososovych pruhov, ostr = ostrost okraja, vln = zvlnenie, zrno = velkost zrna"""
    v=Y+vln*(.011*flow(rng,2,2,Y,X)+.0030*flow(rng,5,3,Y,X)+.0012*flow(rng,14,6,Y,X))+.0006*flow(rng,60,50,Y,X);u=X+.01*flow(rng,3,3,Y,X)
    a=crystals(rng,int(430*zrno),X,Y,.5);b=crystals(rng,int(620*zrno),X,Y,.45);f=crystals(rng,int(820*zrno),X,Y,.42)
    el=.6*flow(rng,int(330*zrno),int(110*zrno),v,u)+.5*flow(rng,int(210*zrno),int(60*zrno),v,u)                      # grain drawn out along the bands
    n=lambda y,x:flow(rng,int(y*k),x,v,u)
    s=.45*n(9,1)+.60*n(22,2)+.80*n(46,3)+.70*n(90,4)+.40*n(170,7)
    q=1/(1+np.exp(-(s-podiel)*ostr));comb=.6*n(130,7)+.45*flow(rng,250,24,v,u)
    share=.07+.62*q+.05*comb+.055*el;w=1/(1+np.exp(-(share-.05-.42*a-.42*b)*9));w=np.clip(.80*w+.20*share,0,1)
    dark=lerp(dk[0],dk[1],np.clip(.42+.60*(f-.5)+.50*(a-.5)+.16*comb+.07*el,0,1));pink=lerp(ru[0],ru[1],np.clip(.5+.7*(f-.5)+.5*(b-.5)+.18*n(12,3)+.10*el,0,1))
    rgb=dark*(1-w)[...,None]+pink*w[...,None]
    t=np.abs(n(40,3)+.10*flow(rng,120,60,Y,X));rgb=blend(rgb,np.clip(1.2-t/.09,0,1)*np.clip(1.2*flow(rng,6,4,v,u)-.1,0,1)*(.3+.6*a)*.6,[34,38,40])
    t=np.abs(n(34,2)+.12*flow(rng,120,60,Y,X)-.5);rgb=blend(rgb,np.clip(1.2-t/.05,0,1)*np.clip(1.2*flow(rng,7,5,v,u)-.35,0,1)*b*.6,[190,180,166])
    return rgb,86+12*(a-.5),86,(700,700)

def halandia_pruhy(rng):
    # Halandia with the grain: olive-grey gneiss combed into long straight bands, thin granular salmon stripes swell and thin out.
    return _halandia(rng,2.1,1.05,2.6,([28,29,29],[90,89,85]),([112,84,69],[190,150,126]),.55,1.25)

def halandia_zrnita(rng):
    # Halandia, the paler granular cut of the pillar: beige salt-and-pepper field with broad blue-grey bands.
    return _halandia(rng,1.0,-.75,1.25,([44,47,47],[126,124,117]),([134,108,90],[216,184,160]),.8,1.0)

def verde_marina(rng):
    # Verde Marina: granular grey-green clouds 2-6 cm across, parted by dark feathery smears that all lean one way.
    v=Y+.007*flow(rng,5,5,Y,X)+.0045*flow(rng,16,14,Y,X)+.0024*flow(rng,40,34,Y,X)+.0010*flow(rng,90,80,Y,X);u=X+.010*flow(rng,6,6,Y,X)+.006*flow(rng,22,20,Y,X)
    a=crystals(rng,470,X,Y,.5);b=crystals(rng,640,X,Y,.45);f=crystals(rng,860,X,Y,.42)
    cloud=.30*flow(rng,15,11,v,u)+.60*flow(rng,46,32,v,u)+.72*flow(rng,92,58,v,u)
    fib=.74*flow(rng,180,96,v,u)+.62*flow(rng,310,170,v,u)+.42*flow(rng,360,280,Y,X)
    s=cloud+.95*fib+.38;q=1/(1+np.exp(-s*1.45))
    share=.06+.72*q;w=1/(1+np.exp(-(share-.02-.46*a-.46*b)*7));w=.78*w+.22*share
    tone=np.clip(.42+.16*flow(rng,9,7,v,u)+.55*(f-.5)+.55*(b-.5),0,1);dark=lerp([10,18,22],[56,66,69],np.clip(.42+.7*(f-.5)+.6*(a-.5),0,1));light=lerp([70,86,90],[132,149,148],tone)
    rgb=dark*(1-w)[...,None]+light*w[...,None]
    k=np.clip(flow(rng,6,5,v,u)-.6,0,1);rgb=blend(rgb,k*w*.28,[118,114,98])                       # olive-brown tint here and there
    return rgb,86+12*(a-.5),86,(700,700)

def viscount_linky(rng):
    # Viscount White of the grave with the black stripe: nearly white fine salt and pepper, flakes of mica three to six millimetres long lying along the
    # beds; long hair-thin, almost parallel dark films; only three small places where the beds fold into a bundle of dark and white threads.
    D=lambda a:(a+.5)%1-.5
    v=Y+.018*flow(rng,2,2,Y,X)+.0045*flow(rng,6,4,Y,X)+.0010*flow(rng,22,14,Y,X);u=X+.02*flow(rng,2,2,Y,X);B=np.zeros_like(X)
    for cx,cy,rx,ry,h in((.27,.30,.100,.060,.062),(.76,.70,.110,.050,-.052),(.62,.08,.060,.030,.030)):
        dx=D(X-cx);dy=D(Y-cy-.25*dx);r2=(dx/rx)**2+(dy/ry)**2;v+=h*np.exp(-r2)*(1+.35*flow(rng,8,8,Y,X));B=np.maximum(B,np.exp(-(r2/1.7)**2))
    a=crystals(rng,1000,X,Y,.5);f=crystals(rng,1000,X,Y,.4);e=.10*flow(rng,300,160,Y,X)
    s=.72*flow(rng,560,260,v,u)+.28*flow(rng,330,100,v,u)                                             # flakes stretched along the beds
    lane=flow(rng,60,3,v,u)*.5+flow(rng,130,6,v,u)*.5                                                 # hair lanes: more flakes along a line, never a cloud
    p=.50*s+1.05*(a-.5)+.95*(f-.5)+.17*lane+.12*B
    mica=np.clip((p-.34)*1.8,0,1);white=np.clip((-p-.25)*1.6,0,1)
    rgb=lerp([128,136,145],[156,164,173],.5+.5*(f-.5)+.4*(a-.5));rgb=blend(rgb,white*.85,[190,197,204]);rgb=blend(rgb,mica*.88,[60,67,77])
    for r,c,w,k,o in((13,2,.070,.90,.30),(26,2,.095,.80,.32),(47,4,.13,.65,.36)):                      # long dark films
        q=np.abs(flow(rng,r,c,v,u)+.6*e);on=np.clip((flow(rng,max(5,r//3),2,v,u)-o)*2.2,0,1)*(.35+.65*np.clip(.6+flow(rng,r,26,v,u),0,1));rgb=blend(rgb,np.clip(1.3-q/w,0,1)*on*k*(.45+.75*a),[34,39,47])
    c=np.sin(2*np.pi*(v*62+.55*flow(rng,9,4,v,u)))+1.3*e+.5*flow(rng,40,8,v,u);g=np.clip(B*1.35,0,1)                 # the folded bundle
    rgb=blend(rgb,g*np.clip((c-.55)*1.5,0,1)*(.45+.8*a)*.92,[52,58,67]);rgb=blend(rgb,g*np.clip((-c-.75)*1.6,0,1)*.85,[208,212,214])
    return rgb,84+10*(a-.5),88,(700,700)

def impala_ostra(rng):
    # Nero Impala of the portal: almost black neutral ground, crowded sharp little grey feldspars two to five millimetres long; no drift of tone at all.
    a=crystals(rng,430,X,Y,.42);b=crystals(rng,600,X,Y,.42);f=crystals(rng,900,X,Y,.4)
    rgb=lerp([17,18,18],[46,48,47],.10+.55*b+.35*f)
    rgb=blend(rgb,np.clip((a-.70)*9,0,1)*(.35+.65*f)*.85,[112,115,112]);rgb=blend(rgb,np.clip((b-.88)*14,0,1)*.8,[146,149,145])
    rgb=blend(rgb,np.clip((.22-a)*8,0,1)*.7,[10,11,11])
    return rgb,86+10*(b-.5),88,(700,700)

def aurora_plamenna(rng):
    # Indian Aurora: brown-grey migmatite; feathery greenish-black smears and rust-red feldspar flames, both only as changing shares of grains.
    a=flow(rng,2,2,Y,X);b=flow(rng,2,2,Y,X);v=Y+.042*a+.008*flow(rng,6,6,Y,X)+.004*flow(rng,17,15,Y,X)+.0028*flow(rng,46,40,Y,X);u=X+.050*b+.014*flow(rng,6,5,Y,X)+.006*flow(rng,20,18,Y,X)
    ids,_=cells(rng,560,(1.3,1));tone,pick,kind=per_cell(rng,ids,3);fine=crystals(rng,860,X,Y,.45);p2=crystals(rng,430,X,Y,.5)
    bed=.24*flow(rng,8,4,v,u)+.50*flow(rng,26,7,v,u)+.62*flow(rng,72,15,v,u)+.62*flow(rng,180,32,v,u)
    fl=.28*flow(rng,6,4,v,u)+.50*flow(rng,21,6,v,u)+.62*flow(rng,66,14,v,u)+.62*flow(rng,170,30,v,u)
    dk=1/(1+np.exp(-1.5*(bed-.95)));rd=1/(1+np.exp(-1.6*(fl-.86)))*(1-.75*dk)
    dw=np.clip((dk*1.10-pick)*1.5+.36,0,1);dw=.62*dw+.38*dk
    rw=np.clip((rd*1.10-.55*kind-.45*p2)*1.7+.40,0,1);rw=.66*rw+.34*rd
    rgb=lerp([66,54,49],[112,90,80],.25+.62*tone+.26*(fine-.5))
    rgb=blend(rgb,rw*.84,lerp([116,66,50],[164,102,78],tone));rgb=blend(rgb,dw*.86,lerp([26,27,27],[56,53,51],.5*tone+.5*fine))
    rgb=blend(rgb,np.clip((kind-.935)*22,0,1)*.62,[30,29,28]);rgb=blend(rgb,np.clip((.030-kind)*60,0,1)*.42,[150,130,118])
    rgb=np.stack([gaussian_filter(rgb[...,c],.5,mode='wrap') for c in range(3)],-1)
    return rgb,90+14*(fine-.5),84,(700,700)

def paradiso_klasicke(rng):
    # Paradiso Classico: fine blue-black gneiss ribbons between coarse pink-beige feldspar bands; bands swell into lenses, thin parallel strings run beside them.
    a=flow(rng,2,2,Y,X);v=Y+.030*a+.005*flow(rng,6,4,Y,X)+.0030*flow(rng,15,9,Y,X)+.0014*flow(rng,40,30,Y,X);u=X+.05*flow(rng,2,2,Y,X)
    ids,_=cells(rng,400,(1.3,1));tone,pick,kind=per_cell(rng,ids,3);fine=crystals(rng,900,X,Y,.45);mid=crystals(rng,330,X,Y,.5)
    wide=.20*flow(rng,13,2,v,u)+.56*flow(rng,40,4,v,u)+.68*flow(rng,84,7,v,u)+.52*flow(rng,170,13,v,u)
    strings=.75*flow(rng,150,8,v,u)+.55*flow(rng,260,14,v,u)
    band=1/(1+np.exp(-3.4*(wide-.86+2.0*(mid-.5))));line=1/(1+np.exp(-5*(strings-.60+.45*np.minimum(wide,0))))
    rgb=lerp([21,24,26],[52,56,59],.12+.46*fine+.42*np.clip(.5+.30*strings+.18*wide,0,1))
    grain=lerp([66,54,49],[118,95,84],tone);grain=blend(grain,np.clip((pick-.78)*12,0,1)*.75,[142,130,121]);grain=blend(grain,np.clip((.27-pick)*12,0,1)*.85,[36,38,41]);grain=blend(grain,np.clip((kind-.86)*14,0,1)*.6,[118,68,50])
    rgb=blend(rgb,np.clip(line*(.35+.65*(mid>.34)),0,1)*.55,lerp([78,68,64],[118,104,95],fine))
    m=np.clip(band*1.10-.45*(kind<.30)*(band<.95),0,1);rgb=blend(rgb,m*.88,grain)
    rgb=np.stack([gaussian_filter(rgb[...,c],.62,mode='wrap') for c in range(3)],-1)
    return rgb,88+16*(fine-.5),84,(700,700)

def paradiso_lomene(rng):
    # Paradiso Classico: long, nearly parallel gneiss seams. Many thin salmon and grey threads, a few coarse feldspar
    # lenses that taper out slowly; grey-blue ribbons between them, no broad black areas.
    a=flow(rng,2,2,Y,X);v=Y+.020*a+.0045*flow(rng,4,4,Y,X)+.0016*flow(rng,14,12,Y,X)+.0008*flow(rng,50,40,Y,X);u=X+.04*flow(rng,3,3,Y,X)
    ids,_=cells(rng,460,(1.2,1));tone,pick,kind=per_cell(rng,ids,3);fine=crystals(rng,900,X,Y,.45);mid=crystals(rng,360,X,Y,.5)
    big=.42*flow(rng,22,2,v,u)+.62*flow(rng,58,3,v,u);thin=.70*flow(rng,120,4,v,u)+.55*flow(rng,210,7,v,u);rib=.6*flow(rng,46,3,v,u)+.6*flow(rng,150,5,v,u)
    seam=1/(1+np.exp(-5*(big+.38*thin-.60+.9*(mid-.5)+.30*(tone-.5)+.42*flow(rng,30,14,v,u)-.05)));thread=1/(1+np.exp(-6*(thin+.30*big-.42+.9*(mid-.5)+.40*flow(rng,40,20,v,u))))
    dark=1/(1+np.exp(-6*(rib-.55)))
    rgb=lerp([30,34,37],[66,71,74],.12+.55*fine+.22*np.clip(rib,-1,1)+.18*(tone-.5));rgb=blend(rgb,dark*.55,lerp([20,22,24],[34,37,39],fine))
    grain=lerp([72,60,54],[128,108,95],.10+.75*tone);grain=blend(grain,np.clip((pick-.84)*14,0,1)*.7,[158,145,134]);grain=blend(grain,np.clip((.25-pick)*12,0,1)*.85,[38,41,44]);grain=blend(grain,np.clip((kind-.74+.10*flow(rng,9,5,v,u))*12,0,1)*.62,[138,76,52])
    rgb=blend(rgb,thread*.66*(.45+.55*(pick>.25)),lerp([82,71,65],[124,106,95],fine))
    rgb=blend(rgb,seam*.86,grain)
    rgb=np.stack([gaussian_filter(rgb[...,c_],.6,mode='wrap') for c_ in range(3)],-1)
    return rgb,88+16*(fine-.5),84,(700,700)

def aurora_oblacna(rng):
    # Indian Aurora: short rust-red feldspar flames drawn out along one swept direction, between them fine greenish-black
    # threads on a plum-brown ground; every edge is only a changing share of 2-4 mm grains.
    s=flow(rng,2,2,Y,X);y=Y+.060*s+.020*flow(rng,5,4,Y,X)+.0050*flow(rng,16,13,Y,X)+.0018*flow(rng,44,36,Y,X);x=X+.05*flow(rng,2,3,Y,X)+.010*flow(rng,9,9,Y,X)
    ids,_=cells(rng,520,(1.1,1));tone,pick,kind=per_cell(rng,ids,3);fine=crystals(rng,900,X,Y,.45);p2=crystals(rng,380,X,Y,.5)
    red=.36*flow(rng,17,5,y,x)+.62*flow(rng,46,13,y,x)+.55*flow(rng,110,34,y,x);dark=.30*flow(rng,19,5,y,x)+.60*flow(rng,58,14,y,x)+.60*flow(rng,140,34,y,x)
    rd=1/(1+np.exp(-2.6*(red-.42)));dk=1/(1+np.exp(-2.8*(dark-.40)))*(1-.55*rd)
    rw=np.clip((rd*1.12-.5*pick-.5*p2)*1.7+.40,0,1);rw=.55*rw+.45*rd;dw=np.clip((dk*1.12-.5*kind-.5*p2)*1.7+.40,0,1);dw=.55*dw+.45*dk
    rgb=lerp([66,53,50],[112,92,84],.25+.60*tone+.28*(fine-.5))
    rgb=blend(rgb,dw*.62,lerp([32,33,33],[64,64,60],.5*tone+.5*fine));rgb=blend(rgb,rw*.74,lerp([106,67,55],[164,110,90],.8*tone+.2*fine))
    rgb=blend(rgb,np.clip((kind-.925)*22,0,1)*.62,[30,29,28]);rgb=blend(rgb,np.clip((.03-kind)*60,0,1)*.42,[150,130,118])
    rgb=np.stack([gaussian_filter(rgb[...,c],.5,mode='wrap') for c in range(3)],-1)
    return rgb,90+14*(fine-.5),84,(700,700)

def viscount_zvazky(rng):
    # Viscount White of the grave with the black stripe, second reading of the photo: even, dense salt and pepper of four to six millimetre grains without direction,
    # and exactly three folds of different shape per tile. (u,v) = texture coordinates, v up; pas.py lays every slab so that it shows at most one of them.
    from scipy.interpolate import CubicSpline
    from scipy.spatial import cKDTree
    def D(q):return (q+.5)%1-.5
    V=1-Y;wx=X+.006*flow(rng,14,14,Y,X)+.0005*flow(rng,60,60,Y,X);wy=V+.006*flow(rng,14,14,Y,X)+.0005*flow(rng,60,60,Y,X)
    a=crystals(rng,860,X,Y,.5);b=crystals(rng,1000,X,Y,.45);f=crystals(rng,1000,X,Y,.4);t=flow(rng,420,300,Y,X);m=flow(rng,7,5,Y,X)
    v=Y+.030*flow(rng,2,2,Y,X)+.010*flow(rng,5,4,Y,X)+.0022*flow(rng,16,12,Y,X);u=X+.02*flow(rng,3,3,Y,X)       # wavy beds
    lane=.55*flow(rng,44,3,v,u)+.60*flow(rng,120,7,v,u)+.45*flow(rng,330,34,v,u)
    p=.62*(a-.5)+.62*(b-.5)+.45*(f-.5)+.22*t+.17*lane+.05*m
    rgb=lerp([118,126,136],[166,174,182],np.clip(.5+.9*p,0,1))
    rgb=blend(rgb,np.clip((-p-.26)*2.4,0,1)*.85,[199,205,210]);rgb=blend(rgb,np.clip((p-.22)*2.4,0,1)*.80,[70,78,88])
    for r_,c_,w,k,o in((8,2,.030,.85,.55),(15,3,.050,.70,.50)):                                                # a few long hair-thin dark films, broken
        q=np.abs(flow(rng,r_,c_,v,u)+.05*t);on=np.clip((flow(rng,5,4,v,u)-o)*3,0,1);rgb=blend(rgb,np.clip(1.4-q/w,0,1)*on*k*(.4+.8*a),[42,47,55])
    def pas(pts,sir,sila,nite,biele,okraj=1.):
        """dark band along a curve: the same grain, only darker, drawn out into fine white threads that run with the band"""
        nonlocal rgb
        P=np.array(pts,float);l=np.r_[0,np.cumsum(np.linalg.norm(np.diff(P,axis=0),axis=1))];l/=l[-1];s=np.linspace(0,1,900);Q=CubicSpline(l,P)(s);T=np.gradient(Q,axis=0);T/=np.linalg.norm(T,axis=1)[:,None]
        W=np.interp(s,np.linspace(0,1,len(sir)),sir);c=Q.mean(0);r=np.abs(Q-c).max(0)+max(sir)*2.2
        dx=D(wx-c[0]);dy=D(wy-c[1]);M=(np.abs(dx)<r[0])&(np.abs(dy)<r[1]);A=np.c_[dx[M],dy[M]]+c;_,i=cKDTree(Q).query(A,workers=1)
        e=A-Q[i];q=(e[:,0]*-T[i,1]+e[:,1]*T[i,0])/W[i];dal=np.linalg.norm(e,axis=1)/W[i]
        n=flow(rng,26,26,Y,X)[M];j=flow(rng,90,90,Y,X)[M];g=np.clip((1.15-dal+.35*n)*1.6,0,1)*np.clip(np.minimum(s[i],1-s[i])*7,0,1)*sila
        z=np.zeros(X.shape,np.float32);z[M]=g*np.clip(.62+.75*p[M]+.16*j,.15,1);rgb=blend(rgb,z,[66,74,84])
        k=np.sin(np.pi*nite*q+.95*n+2.2*np.sin(s[i]*9)+.12*j);z=np.zeros(X.shape,np.float32);z[M]=g*np.clip((k-.60)*3.2,0,1)*np.clip(.86-.45*p[M],0,1)*np.clip(.62+.75*n+.1*j,.08,1)*biele;rgb=blend(rgb,z,[204,210,215])
        z=np.zeros(X.shape,np.float32);z[M]=np.clip(g*1.3,0,1)*np.clip((-k-.80)*5,0,1)*(.15+.35*(p[M]>0))*okraj;rgb=blend(rgb,z,[38,43,51])
    def nit(pts,w,sila):
        nonlocal rgb
        P=np.array(pts,float);l=np.linspace(0,1,len(P));s=np.linspace(0,1,700);Q=CubicSpline(l,P)(s);c=Q.mean(0);r=np.abs(Q-c).max(0)+.02;dx=D(wx-c[0]);dy=D(wy-c[1]);M=(np.abs(dx)<r[0])&(np.abs(dy)<r[1]);d,i=cKDTree(Q).query(np.c_[dx[M],dy[M]]+c)
        z=np.zeros(X.shape,np.float32);z[M]=np.clip(1.4-d/(w*(.45+.9*np.sin(np.pi*s[i])))+.5*t[M],0,1)*sila*np.clip(np.minimum(s[i],1-s[i])*8,0,1);rgb=blend(rgb,z,[40,45,53])
    # A: the long bundle that turns twice, on the narrow slab left of the stripe
    pas([(.142,.296),(.136,.240),(.120,.175),(.098,.112),(.082,.058),(.091,.016),(.116,-.004),(.134,-.032)],[.018,.027,.031,.030,.025,.019,.021,.024],.62,4.4,.40,.35)
    # B: the arch at the foot of the stele
    pas([(0.2513, 0.44), (0.2522, 0.492), (0.2662, 0.533), (0.2909, 0.548), (0.3146, 0.532), (0.3261, 0.5), (0.3278, 0.44)],[.019,.019,.020,.022,.020,.019,.016],.55,4.0,.42,.25)
    nit([(.275,.440),(.279,.497),(.293,.516),(.309,.500),(.313,.440)],.0013,.7);nit([(0.2425, 0.52), (0.2654, 0.561), (0.2918, 0.571), (0.3182, 0.556), (0.3384, 0.52)],.0009,.45)
    # C: two loose wisps in the wide slab
    pas([(.560,.345),(.600,.352),(.632,.380),(.668,.384),(.705,.372)],[.006,.012,.016,.012,.006],.75,3.0,.75);nit([(.690,.425),(.716,.416),(.728,.392),(.752,.386)],.0022,.8);nit([(.640,.455),(.668,.447),(.700,.450)],.0016,.6)
    # a few hairlines along the beds
    h=np.abs(flow(rng,17,2,Y+.02*flow(rng,3,3,Y,X),X)+.12*t);on=np.clip((flow(rng,9,3,Y,X)-.42)*2.5,0,1);rgb=blend(rgb,np.clip(1.2-h/.05,0,1)*on*.45*(.5+.6*a),[52,58,67])
    return rgb,84+10*(a-.5),88,(700,700)

def multicolor_viry(rng):
    # Red Multicolor laid flat: folded laminae of red feldspar and black mica curl round dark lenses. Every tone is a mix of
    # red, black and grey-green grains; only the share of red drifts, from pure red streaks through a dusky mix to near black.
    v=Y+.060*flow(rng,3,3,Y,X)+.034*flow(rng,6,6,Y,X);u=X+.060*flow(rng,3,3,Y,X)+.034*flow(rng,6,6,Y,X)
    v2=v+.017*flow(rng,12,11,v,u)+.0045*flow(rng,30,26,v,u);u2=u+.017*flow(rng,12,11,v,u)
    ids,_=cells(rng,640,(1.15,1));tone,pick,kind=per_cell(rng,ids,3);fine=crystals(rng,900,X,Y,.45);mica=crystals(rng,620,X,Y,.5)
    big=.42*flow(rng,9,5,v2,u2);lam=.42*flow(rng,30,4,v2,u2)+.55*flow(rng,64,6,v2,u2)+.55*flow(rng,130,9,v2,u2)
    lens=np.clip(flow(rng,17,8,v2,u2)-.80,0,1.2);streak=np.clip(1.25*(flow(rng,22,6,v2,u2)+.50*flow(rng,60,8,v2,u2))-.92,0,1.3)
    share=1/(1+np.exp(-(1.35*(big+lam)-.42-3.0*lens+2.4*streak)))
    share=.55*seed_value(share,ids)+.45*share
    own=np.clip((share-(.05+.90*pick))*2.0+.5,0,1);w=.40*share+.60*own
    red=lerp([94,52,49],[172,100,90],.10+.70*tone+.30*np.clip(streak,0,1));dusk=lerp([26,29,31],[92,93,90],.04+.88*tone*(.35+.9*fine)-.25*np.clip(lens,0,1))
    rgb=red*w[...,None]+dusk*(1-w)[...,None]
    rgb=blend(rgb,np.clip((kind-.93)*20,0,1)*(.25+.35*share),[176,146,142])
    rgb=blend(rgb,np.clip((mica-.74)*7,0,1)*.80,[26,28,30])
    rgb*=(.88+.24*fine)[...,None];rgb=np.stack([gaussian_filter(rgb[...,c],.45,mode='wrap') for c in range(3)],-1)
    return rgb,92+16*(fine-.5),86,(700,700)

def multicolor_opar(rng):
    # Hazy Multicolor: a fine salt-and-pepper grain of grey feldspar and black mica under wide, soft clouds. The clouds only tint
    # the grain, dusky rose here and slate blue there; thin pale rose laminae fold through the rose parts.
    v=Y+.075*flow(rng,3,3,Y,X)+.030*flow(rng,7,6,Y,X);u=X+.075*flow(rng,3,3,Y,X)+.030*flow(rng,7,6,Y,X)
    v2=v+.014*flow(rng,14,12,v,u);u2=u+.014*flow(rng,14,12,v,u)
    ids,_=cells(rng,760,(1.1,1));tone,pick,kind=per_cell(rng,ids,3);fine=crystals(rng,1000,X,Y,.45);mica=crystals(rng,700,X,Y,.5)
    # The grain is drawn out along the folds: short streaks two to three times as long as wide in gently waving rows.
    rg=np.random.default_rng(3122);vg=Y+.013*flow(rg,3,2,Y,X)+.0025*flow(rg,14,7,Y,X);take=lambda f:map_coordinates(f,[(vg%1)*N,X*N],order=1,mode='grid-wrap')
    ids,_=cells(rg,880,(2.3,1));tone=take(per_cell(rg,ids,1)[0]);ids,_=cells(rg,1050,(2.2,1));fine=take(per_cell(rg,ids,1)[0])
    ids,_=cells(rg,760,(2.4,1));mica=take(per_cell(rg,ids,1)[0])*.98
    big=flow(rng,5,3,v2,u2);wisp=.6*flow(rng,26,3,v2,u2)+.4*flow(rng,70,5,v2,u2)
    rose=1/(1+np.exp(-(1.5*big+1.5*wisp-1.3)));slate=1/(1+np.exp(-(1.5*flow(rng,7,3,v2,u2)+1.4*flow(rng,34,3,v2,u2)-1.4)))*(1-rose)
    fold=np.clip(flow(rng,44,5,v2,u2)-1.35,0,1)*np.clip(rose*1.6-.35,0,1)
    grey=lerp([58,55,57],[178,172,174],np.clip(.10+.62*tone+.34*(fine-.35)+.075*wisp,0,1))
    tint=np.ones(3)+rose[...,None]*np.array([.050,-.060,-.040])+slate[...,None]*np.array([-.095,-.040,.015])
    rgb=grey*tint
    rgb=blend(rgb,np.clip(fold*1.1,0,.32),[178,148,144])
    rgb=blend(rgb,np.clip((mica-.70)*6,0,1)*(.50+.16*slate),[40,41,44])
    rgb=np.stack([gaussian_filter(rgb[...,c],.5,mode='wrap') for c in range(3)],-1)
    return rgb,92+16*(fine-.5),86,(700,700)

def cervenohneda_tahana(rng):
    # Brick-red granite of a photographed heart: red-brown feldspar patches of 6-15 mm melting into one another, a net of fine frayed dark mica veins leaning one way between them, a little slate-blue quartz, soft at every edge.
    u=_uhol(rng,0,((150,.22),(40,.20)))
    a=_pole(rng,u,7,4,3.);b=_pole(rng,u,3.0,5,2.0);c=_pole(rng,u,1.5,6,1.2);e=_pole(rng,u,.8,5,1.0);v1=_pole(rng,u,3.4,5,2.4);v2=_pole(rng,u,1.9,5,1.6);q=_pole(rng,u,1.9,3,1.4)
    n=a.shape[0];j=[(n/760)*(lambda x:x/x.std())(gaussian_filter(rng.standard_normal((n,n)).astype('f'),n/800,mode='wrap')) for _ in(0,1)]
    a,b,c,v1,v2,q=[map_coordinates(z,[Y*n+j[0],X*n+j[1]],order=1,mode='grid-wrap') for z in(a,b,c,v1,v2,q)]
    ids,_=cells(rng,560,(1.4,1));tone,pick,hue=per_cell(rng,ids,3);f=crystals(rng,980,X,Y,.5);k=1.25*(tone-.5)+1.5*(f-.5)
    t=np.clip(.50+.10*a+.09*b+.07*c+.06*e+.24*k,0,1)
    rgb=np.where(t[...,None]<.5,lerp([92,51,36],[137,77,53],np.clip(t*2,0,1)),lerp([137,77,53],[172,102,72],np.clip(t*2-1,0,1)))
    h=np.clip(.5+.28*b+.22*q+.7*(hue-.5),0,1);rgb=blend(rgb,np.clip(h*2-1.1,0,1)*.45,lerp([126,50,38],[166,80,64],t));rgb=blend(rgb,np.clip(.8-h*2,0,1)*.45,lerp([108,74,44],[160,112,70],t))   # cervenejsie a hnedsie zivce
    w=np.clip(-.26*a-.30*b-.52*c-.46*e+.75*k-.46,0,1)                      # chumace sludy medzi zivcami
    z=np.maximum(np.exp(-(v1/.20)**2)*np.clip(.55-.45*a+.5*e,0,1),np.exp(-(v2/.22)**2)*np.clip(.30-.45*b+.5*e,0,1))*np.clip(.8+.9*k,0,1)   # jemne zilky
    rgb=blend(rgb,np.clip(z*.60+w*.52,0,.78),lerp([42,33,34],[74,60,58],f))
    rgb=blend(rgb,np.clip(q*.55-.62+.9*(pick-.5),0,1)*.50,lerp([88,84,90],[142,134,136],f))      # sivomodry kremen
    return _hot(rgb,.5),86+14*(f-.5),88,(700,700)

def zelenosiva_oblacna(rng):
    # Green-grey gneiss of a photographed teardrop stele: soft olive-grey clouds 3-8 cm across, violet-black mica gathered between them in crumbling wisps that all lean one way, salt-fine grain over everything.
    u=_uhol(rng,0,((150,.20),(48,.14)))
    a=_pole(rng,u,19,4,5);b=_pole(rng,u,7,6,3.8);c=_pole(rng,u,3.4,6,2.8);d=_pole(rng,u,1.8,5,1.8);e=_pole(rng,u,1,3,1)
    # crumbled edges: every field is read through a fine two-scale jitter, so no streak stays smooth
    n=a.shape[0];j=[sum(k*x/x.std() for k,x in((n/420,gaussian_filter(rng.standard_normal((n,n)).astype('f'),n/500,mode='wrap')),(n/800,gaussian_filter(rng.standard_normal((n,n)).astype('f'),n/1300,mode='wrap')))) for _ in(0,1)]
    a,b,c,d=[map_coordinates(q,[Y*n+j[0],X*n+j[1]],order=1,mode='grid-wrap') for q in(a,b,c,d)]
    ids,_=cells(rng,620,(1.3,1));tone,pick,hue=per_cell(rng,ids,3);f=crystals(rng,980,X,Y,.5);k=(tone-.5)*1.7+(f-.5)*2.0
    t=1/(1+np.exp(-1.0*(.52*a+.46*b+.44*c+.42*d+.40*e+k+0.1)))
    rgb=np.where(t[...,None]<.5,lerp([42,45,47],[72,81,78],np.clip(t*2,0,1)),lerp([72,81,78],[112,125,116],np.clip(t*2-1,0,1)))
    rgb=blend(rgb,np.clip((pick-.72)*4,0,1)*np.clip(t*1.6-.3,0,1)*.42,lerp([112,122,116],[144,154,146],f))      # zivcove zrnka
    w=np.clip((-.46*a-.52*b-.60*c-.55*d-.50*e+.9*k-1.0)*.80,0,1);rgb=blend(rgb,w*.84,lerp([25,24,30],[48,47,55],f))      # sluda v drobivych tahoch
    rgb=blend(rgb,np.clip((hue-.84)*6,0,1)*.45,[36,34,42])
    g=crystals(rng,980,X,Y,.42);rgb*=(1+.26*(g-.5)+.10*(tone-.5))[...,None]
    return _hot(rgb,.5),88+14*(f-.5),86,(700,700)

def otryskana_siva(rng):
    # The same gneiss shot-blasted: crushed crystals turn it pale grey, the mica survives as pepper specks gathered in faint diagonal streaks.
    u=_uhol(rng,0,((150,.35),(48,.30)))
    a=_pole(rng,u,8,6,2.5);b=_pole(rng,u,2.6,6,2.);ids,_=cells(rng,860,(1.2,1));tone,pick,hue=per_cell(rng,ids,3);f=crystals(rng,980,X,Y,.45)
    t=np.clip(.55+.40*(tone-.5)+.55*(f-.5)+.05*a,0,1);rgb=lerp([112,116,116],[224,226,223],t)
    d=np.clip((pick-(.76-.10*a-.12*b))*4.5,0,1);rgb=blend(rgb,d*(.30+.42*hue),[66,74,79])
    return _hot(rgb,.5),200+20*(f-.5),86,(700,700)

def zelenosiva_zilkovana(rng):
    # The same gneiss cut along its bed: paler olive-grey islands 3-10 cm long, between them violet-black mica in level, broken, crumbling bands; never a drawn hairline.
    u=_uhol(rng,0,((170,.12),(60,.09)))
    a=_pole(rng,u,15,7,5);b=_pole(rng,u,5.5,9,4);c=_pole(rng,u,2.7,8,3);d=_pole(rng,u,1.5,7,2);e=_pole(rng,u,.9,4,1)
    # crumbled edges: every field is read through a fine two-scale jitter, so no streak stays smooth
    n=a.shape[0];j=[sum(k*x/x.std() for k,x in((n/420,gaussian_filter(rng.standard_normal((n,n)).astype('f'),n/500,mode='wrap')),(n/800,gaussian_filter(rng.standard_normal((n,n)).astype('f'),n/1300,mode='wrap')))) for _ in(0,1)]
    a,b,c,d=[map_coordinates(q,[Y*n+j[0],X*n+j[1]],order=1,mode='grid-wrap') for q in(a,b,c,d)]
    ids,_=cells(rng,620,(1.3,1));tone,pick,hue=per_cell(rng,ids,3);f=crystals(rng,980,X,Y,.5);k=(tone-.5)*1.7+(f-.5)*2.0
    t=1/(1+np.exp(-1.0*(.52*a+.46*b+.44*c+.42*d+.40*e+k+0.05)))
    rgb=np.where(t[...,None]<.5,lerp([42,45,47],[72,81,78],np.clip(t*2,0,1)),lerp([72,81,78],[112,125,116],np.clip(t*2-1,0,1)))
    rgb=blend(rgb,np.clip((pick-.72)*4,0,1)*np.clip(t*1.6-.3,0,1)*.42,lerp([112,122,116],[144,154,146],f))      # zivcove zrnka
    w=np.clip((-.46*a-.52*b-.60*c-.55*d-.50*e+.9*k-0.95)*.80,0,1);rgb=blend(rgb,w*.84,lerp([25,24,30],[48,47,55],f))      # sluda v drobivych tahoch
    rgb=blend(rgb,np.clip((hue-.84)*6,0,1)*.45,[36,34,42])
    g=crystals(rng,980,X,Y,.42);rgb*=(1+.26*(g-.5)+.10*(tone-.5))[...,None]
    return _hot(rgb,.5),88+14*(f-.5),86,(700,700)

def azul_noche(rng):
    # Azul Noche, read off a slab rectified to scale: an even near-black and grey pepper of 1-4 mm grains, and in it feldspar laths, straight-sided,
    # 1-6 cm long and a third as wide, lying mostly along two directions, huddled in loose groups. Few are bright; most only just lift from the ground.
    def soft(s):
        n=gaussian_filter(rng.standard_normal((N,N)).astype('f'),s,mode='wrap');return n/n.std()
    x,y=jittered(rng,.0006)
    ids,_=cells(rng,430,(1.5,1));g1,g2,g3=per_cell(rng,ids,3)
    ids2,_=cells(rng,700,(1.3,1));h1,h2=per_cell(rng,ids2,2);f=crystals(rng,980,X,Y,.42);d=soft(26);cloud=soft(70)
    g1,g2,h1,h2=(at(q,x,y) for q in(g1,g2,h1,h2))
    rgb=lerp([27,29,32],[78,81,85],.10+.60*h1+.45*(f-.5)+.05*d)
    rgb=blend(rgb,np.clip((g1-.60+.05*d)*7,0,1)*(.35+.55*f),lerp([78,83,87],[126,131,134],g2))
    rgb=blend(rgb,np.clip((h1-.80)*11,0,1)*(.40+.55*f)*.75,lerp([100,105,108],[156,161,162],h2))
    # a fine two-scale warp frays the rims without bending the laths
    wx=.0003*flow(rng,90,90,Y,X)+.0007*flow(rng,340,340,Y,X);wy=.0003*flow(rng,90,90,Y,X)+.0007*flow(rng,340,340,Y,X)
    eye=np.zeros((N,N),'f');tone=np.zeros((N,N),'f');side=np.zeros((N,N),'f')
    pts=[];tries=0
    while len(pts)<4200 and tries<60000:
        p=rng.random(2);tries+=1
        # groups: a lath is likelier where the slow cloud is high
        if rng.random()>np.clip(.50+.20*cloud[int(p[1]*N),int(p[0]*N)],.08,1):continue
        pts.append(p)
    for q in pts:
        big=rng.random();L=.0032+.0140*big**3.4;S=max(.0015,L*(.24+.22*rng.random()));a=(rng.normal(.42,.20) if rng.random()<.55 else rng.normal(1.15,.24)) if rng.random()<.82 else rng.random()*np.pi
        glow=(.18+.30*rng.random()) if rng.random()<.70 else .42+.36*rng.random()
        c,s=np.cos(a),np.sin(a);r=int(N*(L*1.35+.008));ci,cj=int(q[1]*N),int(q[0]*N)
        I=np.arange(ci-r,ci+r)%N;J=np.arange(cj-r,cj+r)%N;K=np.ix_(I,J);dy=(np.arange(-r,r)/N)[:,None]+wy[K];dx=(np.arange(-r,r)/N)[None]+wx[K]
        u=np.abs(dx*c+dy*s)/L;v_=(dy*c-dx*s)/S;w=np.clip((1-u)*L/.0016,0,1)*np.clip((1-np.abs(v_))*S/.0013,0,1)*glow
        m=w>eye[K];e_=eye[K];e_[m]=w[m];eye[K]=e_;t_=tone[K];t_[m]=rng.random();tone[K]=t_
        # twinned feldspar: one half of the lath a shade brighter
        z=side[K];z[m]=(np.broadcast_to(v_>0,m.shape)[m]*1.);side[K]=z
    grit=np.clip(.52+.85*(g3-.5)+.62*(f-.5)+.45*(h2-.5),.10,1);hole=np.clip(1.15-2.6*np.clip(g1-.72,0,1)-1.3*np.clip(h1-.80,0,1),.15,1)
    rgb=blend(rgb,np.clip(eye*(.25+1.15*grit)*hole,0,.86),lerp(lerp([128,136,140],[150,156,158],tone),[172,179,181],np.clip(grit+.12*(side-.5),0,1)))
    rgb=np.stack([gaussian_filter(rgb[...,i],.42,mode='wrap') for i in range(3)],-1)
    return rgb,88+12*(f-.5),88,(700,700)
def impala_nitkova(rng):
    # Dark polished gabbro: an almost black ground crowded with tiny sharp feldspar flakes, 1 mm wide and 1-3 mm long, lying in all directions and huddling in loose clusters.
    H,W=X.shape
    def field(s):
        n=gaussian_filter(rng.standard_normal((H,W)).astype('float32'),s,mode='wrap');return n/n.std()
    def slivers(angle,long,wide):
        # Noise smoothed along one direction only, done in the frequency domain so the tile wraps.
        fy=np.fft.fftfreq(H)[:,None];fx=np.fft.rfftfreq(W)[None];u=fx*np.cos(angle)+fy*np.sin(angle);v=fy*np.cos(angle)-fx*np.sin(angle);r2=fx*fx+fy*fy
        k=np.exp(-2*np.pi**2*((u*long)**2+(v*wide)**2))*(1-np.exp(-2*np.pi**2*r2*3.6**2))
        n=np.fft.irfft2(np.fft.rfft2(rng.standard_normal((H,W)))*k,s=(H,W)).astype('float32');return n/n.std()
    drift=field(14);clump=field(4.2);c=field(1.9)
    ids,_=cells(rng,900,(1.0,1));tone,pick,_k=per_cell(rng,ids,3)
    lift=.16*clump+.07*drift;flake=np.zeros((H,W),'float32')
    for m in range(6):flake=np.maximum(flake,np.clip((slivers(.26+m*np.pi/6,1.45+.25*(m%3),.90)+lift-1.42)*1.9,0,1))
    dim=np.clip((c+.25*clump-.25)*.8,0,1)
    ground=lerp([57,57,61],[68,68,72],.5+.06*drift+.35*(tone-.5))
    rgb=blend(ground,dim*.30,[84,88,93]);rgb=blend(rgb,flake*(.50+.50*tone),lerp([104,109,114],[143,148,151],pick))
    rgb=blend(rgb,np.clip(-c-1.0,0,1)*.5*(1-flake),[40,40,44])
    rgb=np.stack([gaussian_filter(rgb[...,i],.38,mode='wrap') for i in range(3)],-1)
    return rgb,90+14*(tone-.5),88,(700,700)

def vinova_vlocky(rng):
    # Wine-red polished granite: soft brick grains with blue-black flakes 4-12 mm long, all lying level, and thin smoky films between them.
    H,W=X.shape
    def grain(a,b):
        n=rng.standard_normal((H,W)).astype('float32');n=gaussian_filter(n,(a,b),mode='wrap')-gaussian_filter(n,(a*2.2,b*2.2),mode='wrap');return n/n.std()
    ids,_=cells(rng,2600,(1.7,1));tone,pick,_k=per_cell(rng,ids,3)
    big=grain(5.2,8.0);mid=grain(2.3,3.5);fine=grain(1.0,1.4);warm=grain(3.4,5.2);slow=gaussian_filter(rng.standard_normal((H,W)).astype('float32'),(13,20),mode='wrap');slow/=slow.std()
    ground=lerp([60,38,42],[112,65,60],np.clip(.5+.17*warm+.16*mid+.24*fine+.16*(tone-.5),0,1))
    rgb=blend(ground,np.clip(warm*.55+fine*.4+.25*slow-.9,0,1)*.55,[132,98,98])
    mix=.52*big+.52*mid+.46*fine+.42*slow
    rgb=blend(rgb,np.clip((mix+.25)*.8,0,1)*.50,[52,41,45])
    rgb=blend(rgb,np.clip((mix-.32)*1.15,0,1)*(.60+.30*pick),[36,33,37])
    rgb=np.stack([gaussian_filter(rgb[...,i],.55,mode='wrap') for i in range(3)],-1)
    return rgb,88+12*(tone-.5),84,(700,700)

def vinova_zrnita(rng):
    # Wine-red granite of a plain cover slab: a close felt of 1-3 mm wine and dusty-rose feldspar, black mica specks between them that gather in loose nests 1-2 cm across, everything drawn very slightly along the slab.
    u=_uhol(rng,np.pi/2,((120,.10),(40,.10)))
    a=_pole(rng,u,9,6,3);b=_pole(rng,u,4.2,8,2.6);c=_pole(rng,u,2.0,7,2.0)
    ids,_=cells(rng,860,(1,1.8));tone,pick,hue=per_cell(rng,ids,3);jd,_=cells(rng,980,(1,1.25));t2,p2=per_cell(rng,jd,2);f=crystals(rng,980,X,Y,.45)
    t=np.clip(.46+.50*(tone-.5)+.30*(f-.5)+.13*b+.13*c+.06*a,0,1)
    rgb=lerp([84,46,51],[152,104,105],t);rgb=blend(rgb,np.clip(.55*c+.45*b-.55,0,1)*.55,lerp([116,48,52],[168,92,90],t));rgb=blend(rgb,np.clip(-.55*c-.45*b-.75,0,1)*.40,[74,64,68])
    rgb=blend(rgb,np.clip((hue-.62)*4,0,1)*.62,lerp([84,76,76],[140,124,121],f))
    d=np.clip((.330+.10*b+.12*c+.05*a-pick)*3.0,0,1);rgb=blend(rgb,d*.74,lerp([40,39,42],[70,65,67],t2))
    rgb=blend(rgb,np.clip((.200+.022*b+.035*c-p2)*5,0,1)*.72,[36,33,37])
    rgb=blend(rgb,np.clip((p2-.987)*90,0,1)*.45,[190,168,164])
    rgb*=(1+.16*(f-.5)+.05*(t2-.5))[...,None]
    q=(rgb@np.array([.3,.59,.11],'f'))[...,None];rgb=(q+(rgb-q)*.92);m=np.array([64.,43.,44.5],'f');rgb=np.clip(m+(rgb-np.array([102.,73.,75.],'f'))*1.06,6,255)
    return _hot(rgb,.55),86+14*(f-.5),86,(700,700)

def modrocierna_mauve(rng):
    # Dark gneiss of a photographed stone book: mauve-grey feldspar crumbs on near black, blue-black mica lenses 3-9 cm long lying almost level, their ends frayed into single grains.
    u=_uhol(rng,0,((140,.13),(46,.12)))
    a=_pole(rng,u,11,10,6);b=_pole(rng,u,4.2,12,4.);c=_pole(rng,u,2.2,8,2.4);e=_pole(rng,u,1.1,5,1.4)
    ids,_=cells(rng,900,(1.5,1));tone,pick,hue=per_cell(rng,ids,3);f=crystals(rng,980,X,Y,.45)
    s=.34*a+.42*b+.34*c+.22*e                                   # plus = mauve, minus = sluda
    m=1/(1+np.exp(-1.55*(s+.42)))
    g=np.clip(.40+.74*(tone-.5)+.62*(f-.5)+.07*e,0,1)
    mauve=lerp([44,38,42],[132,117,118],g);slate=lerp([20,23,27],[72,76,82],np.clip(g-.04+.05*c,0,1))
    w=np.clip((m-pick)*1.5+.50,0,1);w=.62*w+.38*m
    rgb=slate*(1-w[...,None])+mauve*w[...,None]
    rgb=blend(rgb,np.clip((hue-.66)*4,0,1)*.74,[18,18,21])
    rgb=blend(rgb,np.clip(-.8*c-.7*e-.35*b-1.1,0,1)*.50,[22,25,31])
    rgb=blend(rgb,np.clip((.030-hue)*40,0,1)*.40*(.3+.7*m),[166,146,144])
    q=(rgb@np.array([.3,.59,.11],'f'))[...,None];rgb=(q+(rgb-q)*.66)*(1+.22*(f-.5))[...,None]
    return _hot(rgb,.42),84+14*(f-.5),86,(700,700)

def modrocervena_vrasnena(rng):
    # Folded blue-black gneiss of an urn slab: fine mauve laminae bent into tight folds, thin brick-red threads that follow them, and two or three broad salmon bands of coarse feldspar peppered with mica that cut across.
    a=flow(rng,2,2,Y,X);b=flow(rng,2,2,Y,X)
    v=X+Y+.120*a+.060*flow(rng,5,5,Y,X)+.014*flow(rng,12,12,Y,X)+.0050*flow(rng,40,38,Y,X)+.0030*flow(rng,110,108,Y,X);u=Y-X+.060*b+.040*flow(rng,5,5,Y,X)+.006*flow(rng,17,16,Y,X)
    ids,_=cells(rng,760,(1.2,1));tone,pick,kind=per_cell(rng,ids,3);jd,_=cells(rng,620,(1.1,1));t2,p2=per_cell(rng,jd,2);ed,_=cells(rng,1080,(1.2,1));t3,p3=per_cell(rng,ed,2);f=crystals(rng,980,X,Y,.45)
    rgb=lerp([17,19,24],[45,49,58],np.clip(.42+.55*(tone-.5)+.45*(f-.5)+.10*flow(rng,7,6,v,u),0,1))
    # laminy: jemne fialovosive prazky, iba miestami
    kde=np.clip(.80+.55*flow(rng,8,5,v,u),0,1);lam=.30*flow(rng,24,4,v,u)+.62*flow(rng,64,8,v,u)+.70*flow(rng,130,14,v,u)+.35*flow(rng,240,22,v,u)
    m=np.clip((lam-.12+1.4*(pick-.5))*.80,0,1)*kde;rgb=blend(rgb,m*.66,lerp([60,46,48],[120,80,68],tone))
    # tehlove nitky pozdlz vras
    r=0
    for (m1,m2,w0,k) in((7,3,.17,1.),(12,4,.16,.95),(22,6,.17,.9),(9,4,.46,.42)):
        q=flow(rng,m1,m2,v,u)+.09*flow(rng,60,50,Y,X)+.10*flow(rng,150,110,Y,X);o=np.clip(.36+.95*flow(rng,5,4,v,u),0,1);n=np.exp(-(q/(w0*(.55+.9*o)))**2)*o*k;r=1-(1-r)*(1-n)
    r=np.clip((r*1.12-pick*.46-p3*.38-p2*.16)*1.7,0,1);rgb=blend(rgb,r*.80,lerp([72,42,37],[132,77,62],np.clip(tone*.8+.3*(f-.5)+.1,0,1)))
    # siroke zrnite pasy zivca
    # poloha pasu a jeho vetvy podla dosky na fotke (cast dlazdice; X zlava doprava, Y k predku)
    c=np.interp(X%1,[0,.129,.251,.364,.43,.51,.60,.70,.793,.90,1],[.209,.193,.166,.142,.149,.217,.277,.279,.251,.227,.209])
    w=(Y-c+.013*flow(rng,4,4,Y,X)+.013*flow(rng,11,11,Y,X)+.009*flow(rng,28,28,Y,X)+.007*flow(rng,80,80,Y,X)+.5)%1-.5
    h=.034+.010*flow(rng,6,6,Y,X)-np.abs(w)
    g=np.interp((Y+.5)%1,[.487,.534,.572,.597,.625,.655],[.120,.134,.150,.158,.182,.232]);w2=(X-g+.010*flow(rng,9,9,Y,X)+.005*flow(rng,30,30,Y,X)+.5)%1-.5
    h2=np.where(((Y+.5)%1>.40)&((Y+.5)%1<.677),np.interp((Y+.5)%1,[.407,.507,.577,.657],[-.012,.004,.014,.022])-np.abs(w2),-.1)
    s=1/(1+np.exp(np.clip(-np.maximum(h,h2)*85,-60,60)));pas=np.clip((s*1.16-p2*.22-p3*.34-pick*.30)*1.9,0,1)
    sal=lerp([82,48,42],[130,80,66],np.clip(.08+.42*t3+.26*tone+.22*t2+.10*flow(rng,20,18,Y,X),0,1));sal=blend(sal,np.clip((p3-.60)*5,0,1)*.62,[92,82,82]);sal=blend(sal,np.clip((.13-p2)*14,0,1)*.80,[34,32,37]);sal=blend(sal,np.clip((.20-p3)*9,0,1)*.60,[46,42,47])
    rgb=blend(rgb,pas*.84,sal)
    rgb=blend(rgb,np.clip((kind-.9982)*600,0,1)*.5,[196,186,184])
    rgb*=(1+.18*(f-.5))[...,None]
    return _hot(rgb,.5),84+14*(f-.5),86,(700,700)

def modrosiva_ruzove_pasy(rng):
    # The calm part of the same block, taken for the tablet: even grey-blue salt-and-pepper grain with soft rose bands 2-5 cm wide running in two crossing directions and a few thin brick veins.
    ids,_=cells(rng,800,(1.15,1));tone,pick,kind=per_cell(rng,ids,3);f=crystals(rng,980,X,Y,.45);c=flow(rng,5,5,Y,X)
    t=np.clip(.46+.56*(tone-.5)+.45*(f-.5)+.07*c,0,1);rgb=lerp([26,29,36],[96,98,108],t);rgb=blend(rgb,np.clip((kind-.74)*5,0,1)*.62,[22,23,28])
    red=0
    for (p,q,s,k,o) in((5,-2,.13,.95,.30),(9,-5,.20,.80,.62),(3,7,.040,.90,.15),(2,5,.10,.80,.55),(7,-3,.05,.70,.0)):
        l=np.sin(np.pi*2*(p*X+q*Y+o)+.80*flow(rng,3,3,Y,X)+.20*flow(rng,12,12,Y,X)+.12*flow(rng,46,44,Y,X))
        g=np.exp(-((1-l)/s)**1.0*1.0)*np.clip(.55+.75*flow(rng,4,4,Y,X),0,1.15)*k;red=1-(1-red)*(1-np.clip(g,0,1))
    w=np.clip((red*1.05+.09-pick*.95)*1.5,0,1)*.70+red*.16;rgb=blend(rgb,w*.66,lerp([80,48,44],[142,84,72],np.clip(tone*.75+.35*(f-.5)+.12,0,1)))
    rgb*=(1+.18*(f-.5))[...,None]
    return _hot(rgb,.45),84+14*(f-.5),86,(700,700)

def hneda_korenista(rng):
    # Close-packed rounded red-brown feldspar, 0.6-1.4 cm, peppered with blue-grey quartz and dark biotite.
    x, y = jittered(rng, .0010)
    big, _ = cells(rng, 190, (1, 1.1), 160)
    tone, kind, shape = per_cell(rng, big, 3)
    rows, cols = np.indices((N,N))
    dy = (rows - big[0] + N//2) % N - N//2
    dx = (cols - big[1] + N//2) % N - N//2
    radius = np.sqrt(dx*dx + dy*dy) / (N/190*.58)
    mottle = flow(rng,40,40,Y,X)
    broad = flow(rng,7,7,Y,X)
    feld = ((kind < .74 + .07*broad) & (radius < .98 + .30*shape + .12*flow(rng,260,260,Y,X)))*1.
    feld = gaussian_filter(feld, .6, mode='wrap')
    core = np.clip(1.05 - radius, 0, 1)
    feldspar = lerp([72,40,35], [142,86,75], .62*tone + .28*core + .12*mottle)
    small, _ = cells(rng, 430)
    s_tone, s_kind = per_cell(rng, small, 2)
    ground = lerp([24,26,29], [62,66,72], s_tone)
    ground = blend(ground, (s_kind > .86)*.75, [104,106,112])
    ground = blend(ground, (s_kind < .16)*.7, [104,62,54])
    rgb = ground*(1-feld[...,None]) + feldspar*feld[...,None]
    rgb = at_rgb(rgb, x, y)
    rgb += (rng.normal(0,1,(N,N)).astype('f')*1.5 + 1.8*at(mottle,x,y))[...,None]
    fine = crystals(rng,650,x,y,.8)
    return rgb, 92 + 16*(fine-.5) - 10*at(feld,x,y), 84

def biela_okata(rng):
    # Augen gneiss: white rounded feldspar eyes, 2-4 cm, in a white ground laced by thin wavy biotite films.
    drift = flow(rng,9,6,Y,X)
    x = X + .0016*flow(rng,90,64,Y,X) + .0011*noise(rng,256,256,Y,X)
    y = Y + .0019*flow(rng,84,70,Y,X) + .0011*noise(rng,232,232,Y,X)
    rows, cols = np.indices((N,N))
    def eyes(density, share, size, sampling):
        ids, _ = cells(rng, density, sampling, 200)
        kind, shape, tone = per_cell(rng, ids, 3)
        dy = ((rows - ids[0] + N//2) % N - N//2)*sampling[0]
        dx = ((cols - ids[1] + N//2) % N - N//2)*sampling[1]
        r = np.sqrt(dx*dx + dy*dy)/(N/density*size*(.7+.6*shape))
        return np.where(kind < share, r, 9.), tone
    big, tone = eyes(52, .55, .46, (1.2,1))
    mid, mtone = eyes(100, .36, .48, (1.25,1))
    eye = np.clip((1.06 - np.minimum(big, mid))*7, 0, 1)
    rim = np.exp(-((big-1.10)/.10)**2) + .7*np.exp(-((mid-1.12)/.13)**2)
    # Mica films: borders of small stretched grains, thick and thin by turns, never crossing an eye.
    web = np.zeros((N,N),'f')
    for density, weight, sampling in ((170,1.,(1.5,1)),(300,.7,(1.7,1))):
        _, edge = cells(rng, density, sampling, 160)
        web += weight*gaussian_filter(edge, .80, mode='wrap')*1.35
    gate = np.clip(.50 + .52*flow(rng,230,170,Y,X) + .12*drift, 0, 1.25)
    mica = np.clip((web*gate - .27)*1.9, 0, 1)*(1-eye) + .40*np.clip(rim,0,1)*np.clip(gate,0,1)
    blots = np.clip((flow(rng,330,230,Y,X) + .15*drift - 1.0)*1.5, 0, 1)*(1-eye)
    mica = gaussian_filter(np.clip(mica + .45*blots, 0, 1), .7, mode='wrap')
    cloudy = flow(rng,150,120,Y,X)
    white = lerp([176,179,184], [214,217,221], .55 + .20*cloudy)
    white = blend(white, eye*.75, [212,215,220])
    white += ((tone-.5)*10*(big<1.06) + (mtone-.5)*8*(mid<1.06))[...,None]
    grey = np.clip((flow(rng,210,170,Y,X)-.55)*.8, 0, 1)*(1-.7*eye)
    white = blend(white, grey*.3, [136,139,146])
    rgb = white*(1-mica[...,None]) + mica[...,None]*np.asarray([52,53,61],'f')
    rgb = at_rgb(rgb, x, y)
    rgb += (rng.normal(0,1,(N,N)).astype('f')*1.8)[...,None]
    fine = crystals(rng,650,x,y,.8)
    return rgb, 92 + 16*(fine-.5) + 14*at(mica,x,y), 86

def hneda_zihana(rng):
    # Gneissic red granite: rust-brown feldspar drawn out sideways, dark biotite in short broken streaks.
    rgb, rough = mineral_mosaic(rng, 430, [(.40,[98,52,39],[132,78,60]),(.33,[78,44,36],[112,66,53]),(.13,[96,74,66],[138,112,101]),(.14,[28,20,20],[58,40,36])], sampling=(2.1,1), bands=.07)
    streaks = np.clip((flow(rng,120,26,Y,X) + .5*flow(rng,14,5,Y,X) - 1.15)*.8, 0, 1)
    streaks *= np.clip(.5 + .8*flow(rng,420,190,Y,X), 0, 1)
    rgb = blend(rgb, gaussian_filter(streaks, .8, mode='wrap')*.72, [34,24,24])
    # A standing stone shows the grain lying down, and the renderer turns the slab by a quarter.
    return rgb.transpose(1,0,2), rough.T, 84

RECIPES = {
    'hneda-prudova': hneda_prudova,
    'hneda-zihana': hneda_zihana,
    'bahama-tecuca': bahama_tecuca,
    'biela-okata': biela_okata,
    'hneda-korenista': hneda_korenista,
    'modrosiva-ruzove-pasy': modrosiva_ruzove_pasy,
    'modrocervena-vrasnena': modrocervena_vrasnena,
    'modrocierna-mauve': modrocierna_mauve,
    'vinova-zrnita': vinova_zrnita,
    'vinova-vlocky': vinova_vlocky,
    'impala-nitkova': impala_nitkova,
    'azul-noche': azul_noche,
    'zelenosiva-zilkovana': zelenosiva_zilkovana,
    'otryskana-siva': otryskana_siva,
    'zelenosiva-oblacna': zelenosiva_oblacna,
    'cervenohneda-tahana': cervenohneda_tahana,
    'multicolor-opar': multicolor_opar,
    'multicolor-viry': multicolor_viry,
    'viscount-zvazky': viscount_zvazky,
    'aurora-oblacna': aurora_oblacna,
    'paradiso-lomene': paradiso_lomene,
    'paradiso-klasicke': paradiso_klasicke,
    'aurora-plamenna': aurora_plamenna,
    'impala-ostra': impala_ostra,
    'viscount-linky': viscount_linky,
    'verde-marina': verde_marina,
    'halandia-zrnita': halandia_zrnita,
    'halandia-pruhy': halandia_pruhy,
    'viscount-zrnity': viscount_zrnity,
    'tan-brown-cerveny': tan_brown_cerveny,
    'g603-jemna': g603_jemna,
    'tan-brown-zrnity': tan_brown_zrnity,
    'labrador-iskry': labrador_iskry,
    'cervena-plamenna': cervena_plamenna,
    'modra-ihlicova': modra_ihlicova,
    'zelena-supinova': zelena_supinova,
    'siva-nitkova': siva_nitkova,
    'kashmir-kvapkova': kashmir_kvapkova,
    'viscount-rezany': viscount_rezany,
    'viscount-hnedy': viscount_hnedy,
    'viscount-cesany': viscount_cesany,
    'viscount-tecuci': viscount_tecuci,
    'viscount-zvrasneny': viscount_zvrasneny,
    'juparana-india': juparana_india,
    'bahama-mapa': bahama_mapa,
    'paradiso-pena': paradiso_pena,
    'aurora-rovna': aurora_rovna,
    'viscont-nite': viscont_nite,
    'paradiso-modrave': paradiso_modrave,
    'himalaja-plamene': himalaja_plamene,
    'bahama-ihlicova': bahama_ihlicova,
    'lapponia-zelena': lapponia_zelena,
    'juparana-ruzova': juparana_ruzova,
    'viscount-prudovy': viscount_prudovy,
    'svestkova-ruzova': svestkova_ruzova,
    'paradiso-ostrovy': paradiso_ostrovy,
    'zelena-vlaknita': zelena_vlaknita,
    'himalaya-jemna': himalaya_jemna,
    'viscount-ramovy': viscount_ramovy,
    'himalaya-lamana': himalaya_lamana,
    'himalaya-modrosiva': himalaya_modrosiva,
    'piesok-svetly': piesok_svetly,
    'africa-zrnita': africa_zrnita,
    'tryskana-hneda': tryskana_hneda,
    'cierna-iskriva': cierna_iskriva,
    'hneda-zivcova': hneda_zivcova,
    'biela-jemna': biela_jemna,
    'pikovana-siva': pikovana_siva,
    'cierna-jemna': cierna_jemna,
    'viscont-stela': viscont_stela,
    'multicolor-ostrovy': multicolor_ostrovy,
    'siva-zilkovana': siva_zilkovana,
    'multicolor-hnedozily': multicolor_hnedozily,
    'paradiso-hnede': paradiso_hnede,
    'multicolor-temnozily': multicolor_temnozily,
    'zelena-mramor': zelena_mramor,
    'bahama-stiepana': bahama_stiepana,
    'bronzova-patina': bronzova_patina,
    'striebrena-latka': striebrena_latka,
    'kora-siva': kora_siva,
    'modra-patina': modra_patina,
    'klad-zrnity': klad_zrnity,
    'bahama-oblaky': bahama_oblaky,
    'bahama-strom': bahama_strom,
    'vanga-zrnita': vanga_zrnita,
    'bahama-blue-zrno': bahama_blue_zrno,
    'assoluto-zrnity': assoluto_zrnity,
    'himalaya-zrnita': himalaya_zrnita,
    'siva-jemna-sol': siva_jemna_sol,
    'paradiso-viry': paradiso_viry,
    'paradiso-pruhy': paradiso_pruhy,
    'modra-zrnita': modra_zrnita,
    'viscont-prudy': viscont_prudy,
    'piesok-sivy': piesok_sivy,
    'galaxy-jemna': galaxy_jemna,
    'olive-verde-zrno': olive_verde_zrno,
    'biela-zilkovana': biela_zilkovana,
    'zelena-chumacova': zelena_chumacova,
    'juparana-vlnita': juparana_vlnita,
    'hneda-virova': hneda_virova,
    'zlata-zrnita': zlata_zrnita,
    'siva-vlnena': siva_vlnena,
    'siva-vlnita': siva_vlnita,
    'fialovosiva-vlnena': fialovosiva_vlnena,
    'viscont-zrnity': viscont_zrnity,
    'fialova-iskrena': fialova_iskrena,
    'impala-tmava': impala_tmava,
    'impala-portal': impala_portal,
    'lom-modrocierny': lom_modrocierny,
    'aurora-povrazy': aurora_povrazy,
    'orion-ihlicovy': orion_ihlicovy,
    'aurora-vlny': aurora_vlny,
    'himalaja-zily': himalaja_zily,
    'himalaja-tepla': himalaja_tepla,
    'himalaya-prudy': himalaya_prudy,
    'multicolor-oblaky': multicolor_oblaky,
    'vanga-jemna': vanga_jemna,
    'vizag-modra': vizag_modra,
    'vlaknita-sivozelena': vlaknita_sivozelena,
    'aurora-tmava': aurora_tmava,
    'slonovina-hneda': slonovina_hneda,
    'viscont-kresba': viscont_kresba,
    'orion-hnedy': orion_hnedy,
    'zlato-tepane': zlato_tepane,
    'lom-biely': lom_biely,
    'siva-teplohneda': siva_teplohneda,
    'zelenosiva-tecuca': zelenosiva_tecuca,
    'modra-svrnita': modra_svrnita,
    'multicolor-temny': multicolor_temny,
    'paradiso-zrno': paradiso_zrno,
    'paradiso-vlakna': paradiso_vlakna,
    'multicolor-oka': multicolor_oka,
    'paradiso-ruzove': paradiso_ruzove,
    'rosa-hneda': rosa_hneda,
    'orion-luna': orion_luna,
    'zlatenie-luna': zlatenie_luna,
    'multicolor-luk': multicolor_luk,
    'modra-hodvabna': modra_hodvabna,
    'multicolor-zily': multicolor_zily,
    'paradiso-zrnite': paradiso_zrnite,
    'viscount-vlnity': viscount_vlnity,
    'multicolor-losos': multicolor_losos,
    'multicolor-tmavy': multicolor_tmavy,
    'multicolor-mraky': multicolor_mraky,
    'paradiso-tmave': paradiso_tmave,
    'zelena-vlnita': zelena_vlnita,
    'zelena-zilkovana': zelena_zilkovana,
    'multicolor-bordo': multicolor_bordo,
    'paradiso-vlnite': paradiso_vlnite,
    'rosa-jemna': rosa_jemna,
    'biela-dymova': biela_dymova,
    'ruzova-skvrnita': ruzova_skvrnita,
    'impala-svetla': impala_svetla,
    'paradiso-piesok': paradiso_piesok,
    'rosa-porrino': rosa_porrino,
    'vanga-red': vanga_red,
    'indian-aurora': indian_aurora,
    'viscon-zilkovany': viscon_zilkovany,
    'oranzova-pasova': oranzova_pasova,
    'perla-tmava': perla_tmava,
    'impala-jemna': impala_jemna,
    'cervenohneda': cervenohneda,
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
    'impala-teplejsia': impala_teplejsia,
    'biela-dymova-jemna': biela_dymova_jemna,
}

if __name__=='__main__':
    names = sys.argv[1:] or FIRST
    unknown = [name for name in names if name not in STONES]
    if unknown:
        sys.exit('unknown stone: '+', '.join(unknown))
    # A stone keeps its seed however the list is chosen.
    for name in names:
        bake(name, STONES[name], SEEDS.get(name, 3912+list(STONES).index(name)))
