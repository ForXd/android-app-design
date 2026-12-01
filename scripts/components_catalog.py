"""Generate the component browser and portable skill references from the same examples."""
import json
import re
from urllib.parse import urlparse

GROUPS = {"navigation": "导航与路由", "controls": "按钮、输入与浮层", "feedback": "加载与反馈", "content": "内容与布局"}
FIELDS = ("id", "title", "group", "family", "context", "action", "motion", "pairing", "android",
          "sourceTitle", "sourceUrl", "code", "anchor")


def build(root):
    cases, source_files, ids, guides = [], {}, set(), {}
    for group, title in GROUPS.items():
        records = json.loads((root / "catalog" / f"components-{group}.json").read_text())
        assert records, group
        guide = [f"# {title}", "", "根据任务与状态选择组件。网页中的交互和动效参数是本库的 Android 改编。", ""]
        demo = (root / "docs/components" / f"{group}.js").read_text()
        assert (root / "docs/components" / f"{group}.css").is_file()
        for case in records:
            assert all(isinstance(case.get(k), str) and case[k].strip() for k in FIELDS), case
            key = case["id"]
            assert re.fullmatch(r"[a-z][a-z0-9-]*", key) and key not in ids and key not in GROUPS, key
            assert case["group"] == group and key in demo, key
            ids.add(key)
            url = urlparse(case["sourceUrl"])
            assert url.scheme == "https" and url.hostname, key
            path = (root / case["code"]).resolve()
            src = root / "skills/android-app-design/assets/components" / group
            assert src in path.parents and path.suffix == ".kt", path
            code = source_files.setdefault(case["code"], path.read_text())
            assert re.search(r"\bfun\s+" + re.escape(case["anchor"]) + r"\s*\(", code), (key,case["anchor"])
            cases.append(case)
            relative = "../" + path.relative_to(root / "skills/android-app-design").as_posix()
            guide += [f"## {case['title']}", "", case["context"], "", f"- 操作：{case['action']}",
                      f"- 动效：{case['motion']}", f"- 搭配：{case['pairing']}", f"- Android：{case['android']}",
                      "", f"[查看预览](https://forxd.github.io/android-app-design/components/#{key}) · "
                      f"[{case['sourceTitle']}]({case['sourceUrl']}) · [{case['anchor']}]({relative})", ""]
        guides[group] = "\n".join(guide).encode()
    payload = json.dumps(dict(groups=GROUPS, items=cases, code=source_files), ensure_ascii=False, separators=(",", ":"))
    return ("window.componentLibrary=" + payload + ";\n").encode(), guides
