#!/usr/bin/env python3
"""
Собирает PNG-иконки приложения из того же знака, что лежит в
src/components/EchoLogo.tsx и public/icon.svg.

Запуск:  python3 scripts/gen-icons.py
Зависимостей нет — растеризация построчная, поэтому быстрая.

Если знак изменится, поправить нужно только MARK ниже.
"""

import math
import os
import struct
import zlib

TEAL = (0x45, 0xA9, 0xA8)
NAVY = (0x1E, 0x3F, 0x68)
SHARED = (0x8F, 0xD6, 0xD3)

def arc(cx, cy, r, a0, a1, n=64):
    """Дуга от угла a0 до a1 в градусах; 0 - вправо, 90 - вверх."""
    return [(cx + r * math.cos(math.radians(a0 + (a1 - a0) * i / n)),
             cy - r * math.sin(math.radians(a0 + (a1 - a0) * i / n))) for i in range(n + 1)]


# Знак в координатах viewBox 0..100 — один в один с EchoLogo.tsx
_T = math.degrees(math.acos(15 / 27))  # где плечи пересекаются, x = 50
MARK = [
    ("circle", (34, 28, 13), NAVY),
    ("circle", (66, 28, 13), TEAL),
    ("poly", arc(35, 73, 27, 180, 0) + [(62, 84)] + arc(17, 75, 9, 270, 180), NAVY),
    ("poly", arc(65, 73, 27, 180, 0) + arc(83, 75, 9, 0, -90) + [(38, 84)], TEAL),
    ("poly", arc(35, 73, 27, _T, 0) + [(62, 84), (38, 84)] + arc(65, 73, 27, 180, 180 - _T), SHARED),
]


def poly_spans(poly, y):
    """Интервалы по x, где строка y попадает внутрь многоугольника."""
    xs = []
    n = len(poly)
    for i in range(n):
        x1, y1 = poly[i]
        x2, y2 = poly[(i + 1) % n]
        if (y1 <= y < y2) or (y2 <= y < y1):
            xs.append(x1 + (y - y1) * (x2 - x1) / (y2 - y1))
    xs.sort()
    return [(xs[i], xs[i + 1]) for i in range(0, len(xs) - 1, 2)]


def circle_span(c, y):
    cx, cy, r = c
    d = r * r - (y - cy) ** 2
    if d <= 0:
        return []
    h = math.sqrt(d)
    return [(cx - h, cx + h)]


def rounded_rect_span(size, radius, y):
    """Скруглённая плитка-подложка."""
    if y < 0 or y > size:
        return []
    if y < radius:
        h = radius - math.sqrt(max(radius**2 - (radius - y) ** 2, 0))
    elif y > size - radius:
        h = radius - math.sqrt(max(radius**2 - (y - (size - radius)) ** 2, 0))
    else:
        h = 0
    return [(h, size - h)]


def mark_bbox():
    """Габариты знака — чтобы вписать его в плитку по центру."""
    xs, ys = [], []
    for kind, data, _ in MARK:
        if kind == "circle":
            cx, cy, r = data
            data = [(cx - r, cy - r), (cx + r, cy + r)]
        xs += [x for x, _ in data]
        ys += [y for _, y in data]
    return min(xs), min(ys), max(xs), max(ys)


def render(size, pad, radius_ratio, out):
    SS = 4  # подстроки на пиксель — сглаживание по вертикали
    radius = size * radius_ratio

    # Вписываем знак в квадрат с полем, по центру
    bx0, by0, bx1, by1 = mark_bbox()
    box = size * (100 - 2 * pad) / 100
    scale = box / max(bx1 - bx0, by1 - by0)
    offset = (
        (size - (bx1 - bx0) * scale) / 2 - bx0 * scale,
        (size - (by1 - by0) * scale) / 2 - by0 * scale,
    )

    shapes = []
    for kind, data, color in MARK:
        if kind == "circle":
            cx, cy, r = data
            placed = (offset[0] + cx * scale, offset[1] + cy * scale, r * scale)
        else:
            placed = [(offset[0] + x * scale, offset[1] + y * scale) for x, y in data]
        shapes.append((kind, placed, color))

    # Слои снизу вверх: подложка, затем фигуры в порядке отрисовки
    palette = [(255, 255, 255)] + [color for _, _, color in shapes]

    rows = []
    for y in range(size):
        # Покрытие каждого слоя копим отдельно, смешиваем уже в конце:
        # иначе полупрозрачные доли слоёв разбавляют друг друга и цвет блёкнет.
        cover = [[0.0] * size for _ in palette]
        for s in range(SS):
            yc = y + (s + 0.5) / SS
            spans_by_layer = [rounded_rect_span(size, radius, yc)]
            for kind, data, _ in shapes:
                spans_by_layer.append(
                    circle_span(data, yc) if kind == "circle" else poly_spans(data, yc)
                )
            for layer, spans in enumerate(spans_by_layer):
                acc = cover[layer]
                for x0, x1 in spans:
                    a, b = max(x0, 0.0), min(x1, float(size))
                    if b <= a:
                        continue
                    for x in range(int(a), min(int(b) + 1, size)):
                        cov = (min(b, x + 1) - max(a, x)) / SS
                        if cov > 0:
                            acc[x] = min(acc[x] + cov, 1.0)

        row = bytearray([0])
        for x in range(size):
            r = g = b = a = 0.0
            for layer, color in enumerate(palette):
                c = cover[layer][x]
                if c <= 0:
                    continue
                r = color[0] * c + r * (1 - c)
                g = color[1] * c + g * (1 - c)
                b = color[2] * c + b * (1 - c)
                a = c + a * (1 - c)
            row += bytes((int(r + 0.5), int(g + 0.5), int(b + 0.5), int(a * 255 + 0.5)))
        rows.append(bytes(row))

    def chunk(tag, data):
        body = tag + data
        return struct.pack(">I", len(data)) + body + struct.pack(">I", zlib.crc32(body))

    png = (
        b"\x89PNG\r\n\x1a\n"
        + chunk(b"IHDR", struct.pack(">IIBBBBB", size, size, 8, 6, 0, 0, 0))
        + chunk(b"IDAT", zlib.compress(b"".join(rows), 9))
        + chunk(b"IEND", b"")
    )
    with open(out, "wb") as f:
        f.write(png)
    print("готово:", out, os.path.getsize(out), "байт")


if __name__ == "__main__":
    here = os.path.dirname(os.path.abspath(__file__))
    d = os.path.join(here, "..", "public", "icons")
    os.makedirs(d, exist_ok=True)
    render(192, 14, 0.235, os.path.join(d, "icon-192.png"))
    render(512, 14, 0.235, os.path.join(d, "icon-512.png"))
    # maskable: система сама обрежет углы, поэтому поле больше, а скругления нет
    render(512, 24, 0.0, os.path.join(d, "maskable-512.png"))
    # iOS сам скругляет и не любит прозрачность — плитка без скругления
    render(180, 14, 0.0, os.path.join(d, "apple-touch-icon.png"))
