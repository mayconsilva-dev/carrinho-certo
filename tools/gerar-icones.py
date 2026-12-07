"""Gera os ícones do app (cupom fiscal estilizado). Só para desenvolvimento.
Uso: python3 tools/gerar-icones.py   (precisa do Pillow)"""
from pathlib import Path
from PIL import Image, ImageDraw

VERDE, PAPEL, TINTA, LINHA, ETIQUETA = '#14402e', '#fffef9', '#16201b', '#b3beb7', '#ffd23f'
OUT = Path(__file__).resolve().parent.parent / 'icons'
S = 1024  # desenha grande e reduz, para bordas suaves


def cupom(d, escala):
    """Cupom centrado; escala = fração do lado ocupada pela altura do cupom."""
    h = S * escala; w = h * 0.68
    x0, y0 = (S - w) / 2, (S - h) / 2
    x1, y1 = x0 + w, y0 + h
    dente = w / 8
    # corpo com borda serrilhada embaixo
    pts = [(x0, y0), (x1, y0), (x1, y1 - dente / 2)]
    for i in range(8):
        xa = x1 - i * dente
        pts += [(xa - dente / 2, y1), (xa - dente, y1 - dente / 2)]
    d.polygon(pts, fill=PAPEL)
    pad, lw = w * 0.14, max(2, int(h * 0.035))
    y = y0 + h * 0.14
    for frac in (0.75, 0.55, 0.65):  # itens
        d.rounded_rectangle([x0 + pad, y, x0 + pad + (w - 2 * pad) * frac, y + lw], radius=lw / 2, fill=LINHA)
        y += h * 0.12
    # linha tracejada
    seg = (w - 2 * pad) / 7
    for i in range(0, 7, 2):
        d.rectangle([x0 + pad + i * seg, y, x0 + pad + (i + 1) * seg, y + lw * 0.6], fill=TINTA)
    y += h * 0.1
    # total em etiqueta amarela
    d.rounded_rectangle([x0 + pad * 0.7, y, x1 - pad * 0.7, y + h * 0.17], radius=h * 0.03, fill=ETIQUETA)
    d.rounded_rectangle([x0 + pad * 1.3, y + h * 0.065, x1 - pad * 1.3, y + h * 0.065 + lw], radius=lw / 2, fill=TINTA)


def icone(maskable):
    img = Image.new('RGBA', (S, S), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    if maskable:
        d.rectangle([0, 0, S, S], fill=VERDE)  # sangria total; o desenho fica na zona segura (80%)
        cupom(d, 0.56)
    else:
        d.rounded_rectangle([0, 0, S, S], radius=S * 0.22, fill=VERDE)
        cupom(d, 0.72)
    return img


for nome, mask, lado in [('icon-192', False, 192), ('icon-512', False, 512),
                         ('icon-maskable-192', True, 192), ('icon-maskable-512', True, 512),
                         ('apple-touch-icon', True, 180)]:
    icone(mask).resize((lado, lado), Image.LANCZOS).save(OUT / f'{nome}.png', optimize=True)
    print('ok', nome)
