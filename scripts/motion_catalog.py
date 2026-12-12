"""Build site and agent views of the same interaction studies."""
import json
import re
from pathlib import Path
from urllib.parse import urlparse

GROUPS = {"field": "实时图形", "spatial": "空间转场", "tactile": "手势操控", "expressive": "状态反馈", "product": "产品交互 · 清单",
          "drawing": "产品交互 · 绘画", "navigation": "产品交互 · 导航"}
FIELDS = ("id", "title", "en", "group", "instruction", "observation", "adaptation", "motion",
          "sourceTitle", "author", "sourceUrl", "code", "anchor")


def build(root):
    items, code, ids = [], {}, set()
    guide = ["# 动效原作与 Android 改编", "",
             "按交互任务选一种主动作。在网页里操作、打断和反向执行，再将 Kotlin 示例接入宿主状态。各篇的时长与参数属于本库改编。", "",
             "## 场景搭配", "",
             "| App 与时刻 | 主动作 | 搭配与边界 |", "| --- | --- | --- |",
             "| 空间交互 · 数值控制 | 粒子聚合（particle-core）或空间光场（light-field） | 滑杆直接控制形态与波源。暂停后保留手动操作，静态读数与图形同步。 |",
             "| 影视 · 选片到海报详情 | 星图原位放大（contact-zoom）维持同一张海报 | 详情文字稍后显现。退出时回到选中的海报；若原项已离屏，用淡出收尾。 |",
             "| 播客 · 管理接下来要听的节目 | 播放队列重排（crate-order）让相邻项目让位 | 播放中条目保持 ID 和进度。给 TalkBack 提供上移和下移。 |",
             "| 阅读 · 查找正文 | 光笔摘句（ink-trace）只描出当前命中 | 翻到下一处后保持阅读位置，静态底色同时指示当前命中。 |",
             "| 编辑工具 · 改变模式或调参 | 矢量铸形（glyph-forge）或照片水平校正（field-dial） | 用定点变形表示模式，用刻度表示连续值。数值和当前工具应始终可读。 |",
             "| 效率清单 · 就地插入 | 拖放插入任务（drop-insert） | 候选落点与实际写入分开。松手才提交，按键和点击也能完成。 |",
             "| 绘画 · 校正笔触 | 停笔整圆（quick-circle） | 给停笔留出时间。保留原始笔迹，允许撤回，未闭合的线段保留手绘形状。 |",
             "| 资讯 · 预览外链 | 链接浮层预览（peek-window） | 原页位置和焦点留下可返回的锚点，展开才进入完整目标页。 |",
             "| 运动与统计 · 数值更新 | 里程滚轮（digit-drift） | 锚定单位与图表；频繁更新时合并到可读节奏，减少动画时直接替换。 |", "",
             "## 选择与验证", "",
             "先写出起点、终点和运动中保持可识别的对象，再从下面选择案例。让原作回答一个具体问题，例如抽屉如何在两个停靠点间交接。落地时写明手势阈值、取消与中断、反向路径，以及减少动态效果后的等价状态。在目标 Android 设备上验证触控、TalkBack 与帧时间。", ""]
    for group, name in GROUPS.items():
        rows = json.loads((root / "catalog" / f"motion-{group}.json").read_text())
        assert rows, group
        guide += [f"## {name}", ""]
        for row in rows:
            assert all(isinstance(row.get(k), str) and row[k].strip() for k in FIELDS), row
            key = row["id"]
            assert key not in ids and re.fullmatch(r"[a-z][a-z0-9-]+", key) and row["group"] == group
            ids.add(key)
            source = urlparse(row["sourceUrl"])
            assert source.scheme == "https" and source.hostname
            path = root / row["code"]
            assert root / "skills/android-app-design/assets/motion" / group in path.resolve().parents
            assert path.suffix == ".kt" and row["anchor"] in path.read_text(), key
            previews = root / "docs/motion/previews"
            for folder in (previews, previews / "wide"):
                for suffix in ("mp4", "jpg"):
                    media = folder / f"{key}.{suffix}"
                    assert media.is_file() and media.stat().st_size > 1000, media
            stage = root / "docs/motion/studies" / group
            assert (stage / "index.html").exists() and key in ((stage / "stage.js").read_text() + (stage / "index.html").read_text() + stage.name), key
            items.append(row)
            code[row["code"]] = path.read_text()
            kotlin = "../" + path.relative_to(root / "skills/android-app-design").as_posix()
            guide += [f"### {row['title']} · {row['en']}", "",
                      row["observation"] + " " + row["adaptation"], "", row["motion"], "",
                      f"[{row['author']} · {row['sourceTitle']}]({row['sourceUrl']}) · "
                      f"[在线操作](https://forxd.github.io/android-app-design/#motion/{key}) · "
                      f"[Compose 示例]({kotlin})", ""]
    bundle = json.dumps({"items": items, "code": code}, ensure_ascii=False, separators=(",", ":"))
    return ("window.motionLibrary=" + bundle + ";\n").encode(), "\n".join(guide).encode()
