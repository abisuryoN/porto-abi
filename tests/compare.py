"""Regression assertions on the Chrome captures from visual.py and motion.py."""
import json
from visual import OUT, SIZES


def measure(name, width, suffix=""):
    return json.loads((OUT / name / f"{width}{suffix}.json").read_text())


def offset(layer):
    return float(layer["transform"].split(",")[-1].strip(" )"))


for width, _ in SIZES:
    baseline = measure("production", width)
    # These selectors have stable dimensions even when the copy changes.
    stable = """
    .navbar .navbar-avatar .navbar-link .dock .dock-item .hero .hero-card .hero-h1
    .hero-role .hero-sentence .hero-notes .hero-stack .hero-actions .hero-cv .hero-foot
    .hero-stage .hero-cutout .hero-caption .hero-mark .section-wave .letter-sheet .mb-book
    .skills-grid .edu-timeline .book .book-head .projects-head .cta-layout wave icons
    """.split()
    for version in ("checkpoint", "revision"):
        data = measure(version, width)
        assert data["width"] == width and not data["errors"], (width, version, data["errors"])
        for key in stable:
            assert data[key] == baseline[key], (version, width, key, baseline[key], data[key])
        for selector in (".proj-shot", ".proj-copy", ".proj-name", ".proj-controls"):
            for key in ("x","w","font","size","weight","line","tracking","padding","margin","color"):
                assert baseline[selector][key] == data[selector][key], (version,width,selector,key)
        if width in (390, 1440):
            original = measure("production",width,"-motion")
            motion = measure(version,width,"-motion")
            for key in original.keys() - {"parallax"}:
                assert motion[key] == original[key], (version,width,key,motion[key],original[key])
            # GSAP samples the scroll distance at startup, before all fonts settle.
            for layer, ref in zip(motion["parallax"], original["parallax"], strict=True):
                assert abs(offset(layer)-offset(ref)) < 0.5, (version,width,layer,ref)
    print(f"PASS {width} px")
