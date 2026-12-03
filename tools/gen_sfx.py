#!/usr/bin/env python3
"""
Veldra — sound effect generator.

Generates the complete one-shot SFX set as mono OGG Vorbis, 44.1 kHz.
Nothing is sampled or downloaded: every sound is synthesised from noise,
oscillators and filters, so the whole set is original and carries no
third-party licence.

    python3 tools/gen_sfx.py [output_dir]

Default output: assets/audio/sfx/<category>/<name>.ogg
"""

import os
import sys
import numpy as np
import soundfile as sf

SR = 44100
rng = np.random.default_rng(7)


# ---------------------------------------------------------------- primitives

def n_of(dur):
    return max(1, int(dur * SR))


def t_of(n):
    return np.arange(n) / SR


def noise(n):
    return rng.standard_normal(n)


def svf(x, fc, q=1.0, mode="bp"):
    """Chamberlin state-variable filter. fc may be scalar or per-sample array."""
    n = len(x)
    fc = np.clip(np.broadcast_to(np.asarray(fc, dtype=float), (n,)), 20.0, SR / 6.0)
    f = 2.0 * np.sin(np.pi * fc / SR)
    damp = 1.0 / max(q, 0.5)
    low = band = 0.0
    out = np.empty(n)
    for i in range(n):
        low += f[i] * band
        high = x[i] - low - damp * band
        band += f[i] * high
        out[i] = low if mode == "lp" else (band if mode == "bp" else high)
    return out


def lowpass(x, fc):
    a = 1.0 - np.exp(-2.0 * np.pi * fc / SR)
    y = np.empty_like(x)
    acc = 0.0
    for i in range(len(x)):
        acc += a * (x[i] - acc)
        y[i] = acc
    return y


def decay(n, tau, attack=0.002):
    """Exponential decay envelope with a short attack ramp."""
    tt = t_of(n)
    e = np.exp(-tt / max(tau, 1e-4))
    a = max(1, int(attack * SR))
    e[:a] *= np.linspace(0.0, 1.0, a)
    return e


def adsr(n, a, d, s, r):
    a_n, d_n, r_n = n_of(a), n_of(d), n_of(r)
    s_n = max(0, n - a_n - d_n - r_n)
    parts = [
        np.linspace(0.0, 1.0, a_n) if a_n else np.array([]),
        np.linspace(1.0, s, d_n) if d_n else np.array([]),
        np.full(s_n, s),
        np.linspace(s, 0.0, r_n) if r_n else np.array([]),
    ]
    e = np.concatenate(parts)
    if len(e) < n:
        e = np.pad(e, (0, n - len(e)))
    return e[:n]


def sweep(f0, f1, n, curve="exp"):
    tt = np.linspace(0.0, 1.0, n)
    if curve == "exp":
        f = f0 * (f1 / f0) ** tt
    else:
        f = f0 + (f1 - f0) * tt
    return np.sin(2.0 * np.pi * np.cumsum(f) / SR)


def tone(f, n, kind="sine", phase=0.0):
    tt = t_of(n) + phase
    if kind == "sine":
        return np.sin(2.0 * np.pi * f * tt)
    if kind == "saw":
        return 2.0 * ((f * tt) % 1.0) - 1.0
    if kind == "square":
        return np.sign(np.sin(2.0 * np.pi * f * tt))
    raise ValueError(kind)


def bell(f, n, partials=(1.0, 2.01, 2.99, 4.13, 5.43, 6.79), tau=0.35):
    out = np.zeros(n)
    for i, p in enumerate(partials):
        amp = 1.0 / (1.6 ** i)
        out += amp * tone(f * p, n) * decay(n, tau / (1.0 + 0.55 * i))
    return out


def mix(*layers):
    n = max(len(l) for l in layers)
    out = np.zeros(n)
    for l in layers:
        out[: len(l)] += l
    return out


def pad(x, dur):
    n = n_of(dur)
    if len(x) >= n:
        return x[:n]
    return np.pad(x, (0, n - len(x)))


def finish(x, peak_db=-3.0, fade=0.004):
    """Fade the edges, normalise to a fixed peak, remove DC."""
    x = np.asarray(x, dtype=float)
    x = x - x.mean()
    f = min(n_of(fade), len(x) // 2)
    if f > 0:
        ramp = np.linspace(0.0, 1.0, f)
        x[:f] *= ramp
        x[-f:] *= ramp[::-1]
    peak = np.max(np.abs(x))
    if peak < 1e-9:
        return x
    return x / peak * (10.0 ** (peak_db / 20.0))


# ---------------------------------------------------------------- recipes

def ui_click():
    n = n_of(0.07)
    return mix(
        svf(noise(n), 3200, q=1.2, mode="bp") * decay(n, 0.006),
        tone(1400, n) * decay(n, 0.014) * 0.5,
    )


def ui_hover():
    n = n_of(0.05)
    return tone(1180, n) * decay(n, 0.010) * 0.35


def ui_open():
    n = n_of(0.14)
    return mix(sweep(620, 940, n) * adsr(n, 0.004, 0.05, 0.4, 0.07),
               svf(noise(n), 2600, mode="bp") * decay(n, 0.02) * 0.3)


def ui_close():
    n = n_of(0.14)
    return sweep(940, 600, n) * adsr(n, 0.004, 0.05, 0.4, 0.08)


def research_take():
    n = n_of(0.55)
    out = np.zeros(n)
    for i, f in enumerate((784, 988, 1319)):
        s = n_of(0.35)
        seg = tone(f, s) * decay(s, 0.10)
        o = n_of(0.06 * i)
        out[o:o + s] += seg[: n - o]
    return out


def upgrade_complete():
    n = n_of(0.75)
    out = np.zeros(n)
    for i, f in enumerate((523, 659, 784, 1047)):
        s = n_of(0.45)
        seg = (tone(f, s, "saw") * 0.4 + tone(f, s) * 0.6) * decay(s, 0.16)
        seg = lowpass(seg, 3000)
        o = n_of(0.09 * i)
        out[o:o + s] += seg[: n - o]
    return out


def age_advance():
    n = n_of(2.0)
    chord = np.zeros(n)
    for f in (131, 165, 196, 262):
        chord += tone(f, n, "saw") * 0.25
    chord = lowpass(chord, 900) * adsr(n, 0.25, 0.6, 0.5, 0.9)
    return mix(chord, pad(bell(1047, n_of(1.8), tau=0.5), 2.0) * 0.55)


def dawn_bell():
    n = n_of(2.6)
    return bell(392, n, tau=0.9)


def dusk_horn():
    n = n_of(1.5)
    base = tone(110, n, "saw") + 0.6 * tone(164.8, n, "saw")
    vib = 1.0 + 0.012 * np.sin(2 * np.pi * 5.2 * t_of(n))
    base = base * vib
    base = lowpass(base, 1200)
    return base * adsr(n, 0.18, 0.3, 0.75, 0.6)


def build_start():
    n = n_of(0.28)
    return mix(sweep(150, 70, n_of(0.16)) * decay(n_of(0.16), 0.05) * 0.9,
               svf(noise(n), 2200, q=1.4, mode="bp") * decay(n, 0.03) * 0.7,
               bell(1600, n_of(0.2), tau=0.06) * 0.25)


def build_complete():
    n = n_of(0.8)
    return mix(pad(build_start(), 0.3), pad(upgrade_complete(), 0.6) * 0.7)


def chop_wood():
    n = n_of(0.20)
    return mix(svf(noise(n), 1300, q=2.2, mode="bp") * decay(n, 0.022),
               sweep(220, 120, n) * decay(n, 0.03) * 0.6)


def tree_fall():
    n = n_of(1.8)
    creak = tone(70, n, "saw") * (0.6 + 0.4 * np.sin(2 * np.pi * 3.0 * t_of(n)))
    creak = lowpass(creak, 400) * adsr(n, 0.05, 0.3, 0.7, 0.4)
    crash = np.zeros(n)
    c = n_of(0.6)
    crash[:c] = svf(noise(c), 700, q=0.8, mode="lp") * decay(c, 0.18)
    return mix(creak * 0.5, crash)


def mine_stone():
    n = n_of(0.22)
    crack = svf(noise(n), 3400, q=0.9, mode="bp") * decay(n, 0.022)
    crack += svf(noise(n), 6200, q=0.7, mode="bp") * decay(n, 0.008) * 0.8
    return mix(crack, sweep(180, 90, n) * decay(n, 0.03) * 0.30)


def mine_ore():
    n = n_of(0.30)
    return mix(svf(noise(n), 2600, q=1.1, mode="bp") * decay(n, 0.012) * 0.7,
               bell(880, n, tau=0.09) * 0.6,
               sweep(200, 100, n) * decay(n, 0.05) * 0.5)


def coin():
    n = n_of(0.28)
    return mix(tone(2093, n) * decay(n, 0.06),
               tone(2637, n) * decay(n, 0.05) * 0.8)


def trade():
    n = n_of(0.45)
    return mix(pad(coin(), 0.45), pad(ui_click(), 0.45) * 0.5)


def farm_harvest():
    n = n_of(0.35)
    out = np.zeros(n)
    for i in range(3):
        s = n_of(0.12)
        o = n_of(0.07 * i)
        out[o:o + s] += svf(noise(s), 4200, q=0.8, mode="bp") * decay(s, 0.03)
    return out


def sword_swing():
    n = n_of(0.24)
    fc = np.linspace(3200, 700, n)
    return svf(noise(n), fc, q=1.6, mode="bp") * adsr(n, 0.01, 0.09, 0.5, 0.12)


def sword_hit():
    n = n_of(0.22)
    return mix(sweep(190, 90, n) * decay(n, 0.035),
               svf(noise(n), 2400, q=1.0, mode="bp") * decay(n, 0.012) * 0.8,
               bell(1200, n, tau=0.05) * 0.3)


def shield_block():
    n = n_of(0.26)
    return mix(bell(520, n, tau=0.08) * 0.8,
               svf(noise(n), 1800, q=1.2, mode="bp") * decay(n, 0.02) * 0.6)


def crossbow_fire():
    n = n_of(0.36)
    twang = tone(190, n) * decay(n, 0.045)
    twang += 0.4 * tone(287, n) * decay(n, 0.03)
    whoosh = svf(noise(n), np.linspace(2400, 900, n), q=1.4, mode="bp") * adsr(n, 0.01, 0.1, 0.35, 0.15)
    click = svf(noise(n), 3400, q=1.2, mode="bp") * decay(n, 0.005)
    return mix(twang * 0.8, whoosh * 0.6, click)


def arrow_hit():
    n = n_of(0.18)
    wood = svf(noise(n), 2100, q=1.2, mode="bp") * decay(n, 0.018)
    return mix(sweep(240, 110, n) * decay(n, 0.03) * 0.35, wood)


def soldier_death():
    n = n_of(0.55)
    grunt = lowpass(svf(noise(n), 520, q=1.0, mode="bp"), 900) * adsr(n, 0.02, 0.2, 0.3, 0.25)
    thump = np.zeros(n)
    th = n_of(0.25)
    o = n_of(0.28)
    thump[o:o + th] = sweep(120, 55, th) * decay(th, 0.06)
    return mix(grunt * 0.7, thump)


def wall_hit():
    n = n_of(0.32)
    crunch = svf(noise(n), 1500, q=0.8, mode="bp") * decay(n, 0.05)
    crunch += svf(noise(n), 4200, q=0.9, mode="bp") * decay(n, 0.015) * 0.6
    return mix(crunch, sweep(140, 70, n) * decay(n, 0.06) * 0.35)


def wall_break():
    n = n_of(1.4)
    rumble = lowpass(noise(n), 300) * adsr(n, 0.01, 0.4, 0.45, 0.7)
    debris = np.zeros(n)
    for i in range(9):
        s = n_of(0.10)
        o = n_of(0.03 + 0.09 * i)
        if o + s < n:
            debris[o:o + s] += svf(noise(s), 2200, q=1.0, mode="bp") * decay(s, 0.025) * 0.6
    return mix(rumble, debris)


def gate_close():
    n = n_of(0.9)
    boom = sweep(90, 42, n) * decay(n, 0.22)
    wood = lowpass(svf(noise(n), 420, q=1.3, mode="bp"), 1200) * decay(n, 0.10)
    return mix(boom, wood * 0.7)


def tower_fire():
    n = n_of(0.28)
    return mix(svf(noise(n), np.linspace(2600, 800, n), q=1.2, mode="bp") * adsr(n, 0.008, 0.08, 0.4, 0.12),
               sweep(300, 120, n) * decay(n, 0.04) * 0.5)


def horde_roar():
    n = n_of(2.0)
    fc = np.concatenate([np.linspace(180, 520, n // 3), np.linspace(520, 260, n - n // 3)])
    body = svf(noise(n), fc, q=2.6, mode="bp")
    sub = sweep(70, 44, n) * 0.5
    lfo = 1.0 + 0.25 * np.sin(2 * np.pi * 6.5 * t_of(n))
    return (body * lfo + sub) * adsr(n, 0.15, 0.5, 0.6, 0.7)


def beast_growl():
    n = n_of(1.1)
    g = tone(62, n, "saw") * (0.6 + 0.4 * np.sin(2 * np.pi * 11 * t_of(n)))
    g = lowpass(g, 600)
    return (g + 0.35 * svf(noise(n), 420, q=2.0, mode="bp")) * adsr(n, 0.06, 0.3, 0.6, 0.4)


def alien_screech():
    n = n_of(1.3)
    fc = np.concatenate([np.linspace(900, 3400, n // 2), np.linspace(3400, 1100, n - n // 2)])
    body = svf(noise(n), fc, q=6.0, mode="bp")
    fm = tone(320, n) * (1 + 0.6 * np.sin(2 * np.pi * 17 * t_of(n)))
    return (body + 0.25 * lowpass(fm, 4000)) * adsr(n, 0.05, 0.4, 0.55, 0.5)


def boss_roar():
    n = n_of(2.6)
    sub = sweep(58, 34, n) * 0.8
    body = svf(noise(n), np.linspace(140, 340, n), q=3.0, mode="bp")
    wob = 1.0 + 0.3 * np.sin(2 * np.pi * 3.4 * t_of(n))
    return (sub + body * wob) * adsr(n, 0.2, 0.7, 0.6, 1.0)


def wave_warning():
    n = n_of(1.6)
    base = tone(82, n, "saw") + 0.5 * tone(123, n, "saw")
    return lowpass(base, 900) * adsr(n, 0.12, 0.4, 0.7, 0.7)


def hero_levelup():
    n = n_of(1.1)
    out = np.zeros(n)
    for i, f in enumerate((523, 659, 784, 1047, 1319)):
        s = n_of(0.5)
        seg = (tone(f, s) + 0.35 * tone(f * 2, s)) * decay(s, 0.14)
        o = n_of(0.08 * i)
        if o + s <= n:
            out[o:o + s] += seg
    return out


def ability_cast():
    n = n_of(0.6)
    whoosh = svf(noise(n), np.linspace(600, 2800, n), q=1.4, mode="bp") * adsr(n, 0.05, 0.2, 0.5, 0.3)
    return mix(whoosh, pad(bell(880, n_of(0.5), tau=0.18), 0.6) * 0.6)


def ability_ready():
    n = n_of(0.3)
    return mix(tone(1320, n) * decay(n, 0.05), tone(1760, n) * decay(n, 0.04) * 0.6)


def footstep_grass():
    n = n_of(0.13)
    return svf(noise(n), 900, q=0.7, mode="lp") * decay(n, 0.03)


def footstep_stone():
    n = n_of(0.11)
    return mix(svf(noise(n), 2400, q=1.0, mode="bp") * decay(n, 0.012) * 0.8,
               sweep(180, 110, n) * decay(n, 0.02) * 0.4)


def discovery():
    n = n_of(1.0)
    sh = np.zeros(n)
    for i, f in enumerate((1319, 1568, 1976, 2637)):
        s = n_of(0.55)
        seg = tone(f, s) * decay(s, 0.13) * (0.9 - 0.12 * i)
        o = n_of(0.05 * i)
        if o + s <= n:
            sh[o:o + s] += seg
    return sh


# ---------------------------------------------------------------- the set

SET = {
    "ui": {
        "ui_click": ui_click,
        "ui_hover": ui_hover,
        "ui_open": ui_open,
        "ui_close": ui_close,
        "research_take": research_take,
        "upgrade_complete": upgrade_complete,
        "age_advance": age_advance,
    },
    "time": {
        "dawn_bell": dawn_bell,
        "dusk_horn": dusk_horn,
        "wave_warning": wave_warning,
    },
    "build": {
        "build_start": build_start,
        "build_complete": build_complete,
        "chop_wood": chop_wood,
        "tree_fall": tree_fall,
        "mine_stone": mine_stone,
        "mine_ore": mine_ore,
        "coin": coin,
        "trade": trade,
        "farm_harvest": farm_harvest,
    },
    "combat": {
        "sword_swing": sword_swing,
        "sword_hit": sword_hit,
        "shield_block": shield_block,
        "crossbow_fire": crossbow_fire,
        "arrow_hit": arrow_hit,
        "soldier_death": soldier_death,
        "wall_hit": wall_hit,
        "wall_break": wall_break,
        "gate_close": gate_close,
        "tower_fire": tower_fire,
    },
    "horde": {
        "horde_roar": horde_roar,
        "beast_growl": beast_growl,
        "alien_screech": alien_screech,
        "boss_roar": boss_roar,
    },
    "hero": {
        "hero_levelup": hero_levelup,
        "ability_cast": ability_cast,
        "ability_ready": ability_ready,
    },
    "world": {
        "footstep_grass": footstep_grass,
        "footstep_stone": footstep_stone,
        "discovery": discovery,
    },
}


def main():
    out_root = sys.argv[1] if len(sys.argv) > 1 else "play/assets/audio/sfx"
    total = 0
    print(f"{'file':42s} {'dur':>6s} {'peak dBFS':>10s} {'rms dBFS':>9s}")
    print("-" * 72)
    for cat, sounds in SET.items():
        d = os.path.join(out_root, cat)
        os.makedirs(d, exist_ok=True)
        for name, fn in sounds.items():
            x = finish(fn())
            x = np.clip(x, -1.0, 1.0).astype(np.float32)
            path = os.path.join(d, name + ".ogg")
            sf.write(path, x, SR, format="OGG", subtype="VORBIS")
            peak = 20 * np.log10(max(np.max(np.abs(x)), 1e-9))
            rms = 20 * np.log10(max(np.sqrt(np.mean(x ** 2)), 1e-9))
            print(f"{os.path.relpath(path, out_root):42s} {len(x)/SR:5.2f}s {peak:10.1f} {rms:9.1f}")
            total += 1
    print("-" * 72)
    print(f"{total} files written to {out_root}")


if __name__ == "__main__":
    main()
