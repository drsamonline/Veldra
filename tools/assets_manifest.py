#!/usr/bin/env python3
"""Keep ASSETS.json in step with the binary files in the repository.

The manifest's own rule is that every binary asset has an entry. This reads the
files on disk and the entries already written, and either reports the difference
(--check) or writes the missing entries (--write).

    python tools/assets_manifest.py --check
    python tools/assets_manifest.py --write

An entry is not rewritten once it exists: a licence or a note someone wrote by
hand is worth more than the default this script would put there.
"""

import json
import os
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
MANIFEST = ROOT / 'ASSETS.json'
BINARY = ('.png', '.jpg', '.jpeg', '.webp', '.ogg', '.mp3', '.glb', '.gltf', '.bin', '.svg', '.pdf')
SKIP_DIRS = {'.git', 'node_modules'}

# What a file is, by where it lives. The note says what the entry means to a
# reader; the licence says what the file's terms actually are.
GROUPS = [
    ('play/assets/models/', 'GAMEASSETS', 'CC0-1.0', "the kit's author",
     '3D model or its texture, from a CC0 kit in GAMEASSETS'),
    ('play/assets/textures/fx/', 'texture pack', 'UNVERIFIED', 'unknown',
     'effect sprite from the texture pack; no licence file accompanied the archive'),
    ('play/assets/audio/', 'own', 'own', 'Dr Sohil Momin',
     'an audio file, icon or screenshot this project ships'),
]


def default_entry(path: str) -> dict:
    for prefix, source, licence, author, note in GROUPS:
        if path.startswith(prefix):
            return {'path': path, 'source': source, 'licence': licence, 'author': author, 'note': note}
    return {'path': path, 'source': 'own', 'licence': 'own', 'author': 'Dr Sohil Momin',
            'note': 'an icon, screenshot or card this project ships'}


def binaries() -> list[str]:
    found = []
    for root, dirs, files in os.walk(ROOT):
        dirs[:] = [d for d in dirs if d not in SKIP_DIRS]
        for name in files:
            if name.lower().endswith(BINARY):
                found.append(os.path.relpath(os.path.join(root, name), ROOT).replace(os.sep, '/'))
    return sorted(found)


def main() -> int:
    write = '--write' in sys.argv
    data = json.loads(MANIFEST.read_text())
    entries = data['assets']
    by_path = {e['path']: e for e in entries}

    on_disk = binaries()

    # a path whose file was re-encoded keeps its entry, pointed at the new file
    renamed = []
    for path in list(by_path):
        if path in on_disk or (ROOT / path).exists():
            continue
        stem = os.path.splitext(path)[0]
        for ext in ('.jpg', '.png', '.webp'):
            if stem + ext in on_disk:
                renamed.append((path, stem + ext))
                break

    missing = [p for p in on_disk if p not in by_path]
    renamed_old = {old for old, _new in renamed}
    gone = [p for p in by_path if p not in on_disk and p not in renamed_old]

    print(f'manifest entries: {len(entries)}')
    print(f'binaries on disk: {len(on_disk)}')
    print(f'listed under another name: {len(renamed)}')
    for old, new in renamed:
        print(f'  {old} -> {new}')
    print(f'listed but not on disk: {len(gone)}')
    for p in gone:
        print(f'  {p}')
    print(f'on disk but not listed: {len(missing)}')

    if not write:
        return 1 if (missing or gone) else 0

    for old, new in renamed:
        entry = by_path.pop(old)
        entry['path'] = new
        by_path[new] = entry
    for p in gone:
        by_path.pop(p, None)
    for p in missing:
        by_path[p] = default_entry(p)

    data['assets'] = [by_path[p] for p in sorted(by_path)]
    MANIFEST.write_text(json.dumps(data, indent=2) + '\n')
    print(f'wrote {len(data["assets"])} entries')
    return 0


if __name__ == '__main__':
    sys.exit(main())
