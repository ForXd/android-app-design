"""Validate case references and build the static catalog and portable skill package."""
import argparse
import io
import json
import re
import sys
import zipfile
from pathlib import Path

from motion_catalog import GROUPS as MOTION_GROUPS, build as build_motion
from components_catalog import GROUPS as COMPONENT_GROUPS, build as build_components

ROOT = Path(__file__).resolve().parents[1]
SKILL = ROOT / "skills/android-app-design"
DOCS = ROOT / "docs"
SCENES = ("cinema", "audio", "reader")


def site_payload():
    scenes, code = [], {}
    required = {"id", "group", "title", "intent", "gesture", "motion", "android",
                "edge", "source", "code", "entry"}
    for scene_id in SCENES:
        scene = json.loads((ROOT / "catalog" / f"{scene_id}.json").read_text())
        assert scene["id"] == scene_id and (DOCS / "scenes" / scene_id / "index.html").is_file()
        groups = {g["id"] for g in scene["groups"]}
        assert groups and len(groups) == len(scene["groups"])
        seen = set()
        for case in scene["cases"]:
            assert required <= case.keys() and all(isinstance(case[k], str) and case[k].strip() for k in required), case
            assert case["id"] not in seen and case["group"] in groups
            assert re.fullmatch(r"[a-z0-9-]+", case["id"]) and re.fullmatch(r"[a-z0-9-]+", case["entry"])
            seen.add(case["id"])
            assert case.get("preview", "live") in {"live", "simulation", "native"}
            assert case["source"].startswith("https://")
            path = (ROOT / case["code"]).resolve()
            assert SKILL / "assets" / scene_id in path.parents and path.suffix == ".kt", path
            code[case["code"]] = path.read_text()
            if case.get("anchor"):
                assert case["anchor"] in code[case["code"]], ("Code anchor", case["id"])
            if case.get("surface"):
                assert re.fullmatch(r"[a-z0-9-]+", case["surface"])
                assert (DOCS / "scenes" / scene_id / case["surface"] / "index.html").is_file()
        assert len(seen) >= 6 and all(any(c["group"] == g for c in scene["cases"]) for g in groups)
        assert scene["sources"] and all(s["url"].startswith("https://") for s in scene["sources"])
        scenes.append(scene)
    for md in SKILL.rglob("*.md"):
        for link in re.findall(r"\[[^\]]*\]\(([^)\s]+)\)", md.read_text()):
            if not link.startswith(("#", "https://", "http://")):
                assert (md.parent / link.split("#")[0]).is_file(), (md, link)
    journey = json.loads((ROOT / "catalog/cinema-journey.json").read_text())
    steps = journey["steps"]
    assert len({s["id"] for s in steps}) == len(steps)
    assert {"discover","search","details","episodes","watch","gesture","loading","settings","next","resume"} <= {s["id"] for s in steps}
    assert all(all(s.get(k) for k in ("title","action","motion","android","verify")) for s in steps)
    assert len(journey["sources"]) >= 3 and all(s["url"].startswith("https://") for s in journey["sources"])
    for path in sorted((SKILL / "assets/cinema").glob("*.kt")):
        code[path.relative_to(ROOT).as_posix()] = path.read_text()
    data = json.dumps({"scenes": scenes, "code": code, "cinemaJourney": journey}, ensure_ascii=False, separators=(",", ":"))
    return ("window.atlas = " + data + ";\n").encode()


def skill_zip():
    stream = io.BytesIO()
    with zipfile.ZipFile(stream, "w", compression=zipfile.ZIP_STORED) as archive:
        for path in sorted(SKILL.rglob("*")):
            if path.is_file() and not path.name.startswith("."):
                info = zipfile.ZipInfo(path.relative_to(SKILL.parent).as_posix(), (2025, 1, 1, 0, 0, 0))
                info.external_attr = 0o100644 << 16
                archive.writestr(info, path.read_bytes(), compress_type=zipfile.ZIP_STORED)
    return stream.getvalue()


def search_index(foundations):
    """Keep the site-wide finder independent of preview code and Kotlin sources."""
    rows = []
    catalog = ROOT / "catalog"
    for group, label in COMPONENT_GROUPS.items():
        for item in json.loads((catalog / f"components-{group}.json").read_text()):
            rows.append([item["title"], f"组件 · {label}", "components/#" + item["id"],
                         " ".join(item[key] for key in ("family", "sourceTitle", "anchor", "context"))])
    for group, label in MOTION_GROUPS.items():
        for item in json.loads((catalog / f"motion-{group}.json").read_text()):
            rows.append([item["title"], f"动效 · {label}", "index.html#motion/" + item["id"],
                         " ".join(item[key] for key in ("en", "author", "sourceTitle", "instruction"))])
    for scene_id in SCENES:
        scene = json.loads((catalog / f"{scene_id}.json").read_text())
        groups = {g["id"]: g["title"] for g in scene["groups"]}
        for item in scene["cases"]:
            rows.append([item["title"], f"场景 · {scene['name']}", f"handbook.html#scene/{scene_id}/{item['id']}",
                         " ".join([groups[item["group"]], item["intent"], item["gesture"], item.get("anchor", "")])])
    for key, item in foundations["patterns"].items():
        rows.append([item["name"], "基础动效 · " + item["group"], f"interactions/foundations.html#library/{key}/0",
                     " ".join(item[k] for k in ("en", "fn", "trigger", "desc"))])
    for key, item in foundations["recipes"].items():
        rows.append([item["name"], "App 类型搭配", "interactions/foundations.html#recipes/" + key,
                     item["title"] + " " + item["summary"]])
    assert len({row[2] for row in rows}) == len(rows)
    data = json.dumps(rows, ensure_ascii=False, separators=(",", ":"))
    return ("window.atlasSearchIndex=" + data + ";\n").encode()


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--check", action="store_true", help="Verify committed output is current")
    args = parser.parse_args()
    def emit(path, content):
        if args.check:
            if not path.is_file() or path.read_bytes() != content:
                sys.exit(f"{path.relative_to(ROOT)} is out of date. Run python3 scripts/build_docs.py")
        else:
            path.write_bytes(content)
        print(f"{path.relative_to(ROOT)}: {len(content):,} bytes")

    library, reference = build_motion(ROOT)
    components, guides = build_components(ROOT)
    emit(DOCS / "components/catalog.js", components)
    for group, guide in guides.items():
        emit(SKILL / "references" / f"components-{group}.md", guide)
    emit(SKILL / "references/motion-studies.md", reference)
    emit(DOCS / "motion/catalog.js", library)
    emit(DOCS / "atlas-data.js", site_payload())
    foundations = json.loads((ROOT / "catalog/foundations.json").read_text())
    foundation_data = json.dumps(foundations, ensure_ascii=False, separators=(",", ":"))
    emit(DOCS / "interactions/foundations-data.js", ("window.foundationLibrary=" + foundation_data + ";\n").encode())
    emit(DOCS / "search-index.js", search_index(foundations))
    emit(DOCS / "android-app-design.zip", skill_zip())


if __name__ == "__main__":
    main()
