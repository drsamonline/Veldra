#!/usr/bin/env python3
"""Pack every glTF whose buffer is a base64 data URI into a GLB.

Base64 is four characters for every three bytes, so a glTF that carries its own
buffer is a third larger than the binary it encodes. A GLB holds the same JSON
and the same bytes in one file with no encoding at all.

    python tools/glb.py            # convert, report, leave the .gltf in place
    python tools/glb.py --verify   # parse each .glb and report what is inside
    python tools/glb.py --apply    # convert, then delete the .gltf it replaced

Nothing here touches a glTF whose buffer is an external .bin: those are already
binary, and their .bin is shared by exactly one file.
"""

import base64
import json
import os
import struct
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
MODELS = ROOT / 'play' / 'assets' / 'models'
GLB_MAGIC = 0x46546C67          # 'glTF'
CHUNK_JSON = 0x4E4F534A         # 'JSON'
CHUNK_BIN = 0x004E4942          # 'BIN\0'


def embedded(gltf: dict) -> bool:
    return any(str(b.get('uri', '')).startswith('data:') for b in gltf.get('buffers', []))


def pack(path: Path) -> tuple[Path, int, int]:
    """Write path.with_suffix('.glb'); return (out, bytes_before, bytes_after)."""
    raw = path.read_bytes()
    gltf = json.loads(raw)
    buffers = gltf.get('buffers', [])
    blob = b''
    for b in buffers:
        uri = b.get('uri', '')
        if not uri.startswith('data:'):
            raise SystemExit(f'{path.name}: a buffer points at {uri!r}, not at a data URI')
        head, _, payload = uri.partition(',')
        if ';base64' not in head:
            raise SystemExit(f'{path.name}: a buffer is a data URI but not base64')
        blob += base64.b64decode(payload)
        b.pop('uri', None)
        b['byteLength'] = len(blob) if len(buffers) == 1 else b.get('byteLength', 0)
    if len(buffers) != 1:
        raise SystemExit(f'{path.name}: {len(buffers)} buffers; the packer handles one')

    # a GLB buffer has no uri at all; byteLength is the length of the BIN chunk
    buffers[0]['byteLength'] = len(blob)
    js = json.dumps(gltf, separators=(',', ':')).encode('utf-8')
    js += b' ' * ((4 - len(js) % 4) % 4)          # JSON chunk is padded with spaces
    blob += b'\x00' * ((4 - len(blob) % 4) % 4)   # BIN chunk is padded with zeros

    total = 12 + 8 + len(js) + (8 + len(blob) if blob else 0)
    out = path.with_suffix('.glb')
    with open(out, 'wb') as f:
        f.write(struct.pack('<III', GLB_MAGIC, 2, total))
        f.write(struct.pack('<II', len(js), CHUNK_JSON))
        f.write(js)
        if blob:
            f.write(struct.pack('<II', len(blob), CHUNK_BIN))
            f.write(blob)
    return out, len(raw), out.stat().st_size


def verify(path: Path) -> dict:
    """Read a GLB back and report what a loader would see."""
    data = path.read_bytes()
    magic, version, total = struct.unpack('<III', data[:12])
    if magic != GLB_MAGIC or version != 2 or total != len(data):
        raise SystemExit(f'{path.name}: not a valid GLB')
    length, kind = struct.unpack('<II', data[12:20])
    if kind != CHUNK_JSON:
        raise SystemExit(f'{path.name}: first chunk is not JSON')
    gltf = json.loads(data[20:20 + length])
    bin_len = 0
    off = 20 + length
    if off < len(data):
        bin_len, kind2 = struct.unpack('<II', data[off:off + 8])
        if kind2 != CHUNK_BIN:
            raise SystemExit(f'{path.name}: second chunk is not BIN')
    want = gltf['buffers'][0]['byteLength']
    if want > bin_len:
        raise SystemExit(f'{path.name}: buffer wants {want} bytes, chunk holds {bin_len}')
    return {
        'nodes': len(gltf.get('nodes', [])),
        'meshes': len(gltf.get('meshes', [])),
        'materials': len(gltf.get('materials', [])),
        'accessors': len(gltf.get('accessors', [])),
        'bin': bin_len,
    }


def main():
    mode = sys.argv[1] if len(sys.argv) > 1 else ''
    targets = [p for p in sorted(MODELS.glob('*.gltf')) if embedded(json.loads(p.read_bytes()))]
    if not targets:
        print('nothing to pack')
        return 0

    before = after = 0
    packed = []
    for p in targets:
        out, b, a = pack(p)
        before += b
        after += a
        packed.append((p, out))
        print(f'{p.name:44} {b/1e6:6.2f} -> {a/1e6:6.2f} MB')
    print(f'\n{len(packed)} files · {before/1e6:.1f} MB -> {after/1e6:.1f} MB '
          f'(saved {(before - after)/1e6:.1f} MB)')

    if mode == '--verify':
        for p, out in packed:
            v = verify(out)
            print(f'{out.name:44} nodes {v["nodes"]:3} meshes {v["meshes"]:3} '
                  f'materials {v["materials"]:3} accessors {v["accessors"]:4} bin {v["bin"]/1e6:.2f} MB')

    if mode == '--apply':
        for p, _out in packed:
            p.unlink()
            binp = p.with_suffix('.bin')
            if binp.exists():
                binp.unlink()
        print(f'removed {len(packed)} glTF files and any .bin beside them')
    return 0


if __name__ == '__main__':
    sys.exit(main())
