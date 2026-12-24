"""Generate a bilingual Markdown copy from the static site's config.json."""
import re
import sys
import json
from pathlib import Path
BASE = "https://profchenmei.github.io/"
SECTIONS = ("publications", "patents", "books", "software", "projects", "awards")
FOOTERS = {
    "zh": """---

本页面开源于 <https://github.com/profchenmei/profchenmei.github.io>。

开发者：兰州交通大学电子与信息工程学院陈梅教授课题组硕士研究生杜宇（<https://github.com/duyu09>）。""",
    "en": """---

The source code for this page is available at <https://github.com/profchenmei/profchenmei.github.io>.

Developer: Du Yu (<https://github.com/duyu09>), a master’s student in Professor Chen Mei’s research group at the School of Electronic and Information Engineering, Lanzhou Jiaotong University.""",
}


def clean(text, lang):
    text = re.sub(r":(?:school|mail|pin):[ ]?", "", text)
    text = re.sub(r"!\[[^\]]*\]\([^)]+\)(?:\{[^}]*\})?(?:\n[ \t]+)?", "", text)
    text = re.sub(r"\+\+(.+?)\+\+", r"**\1**", text)
    text = re.sub(r"!((?:video|download))\[([^\]]*)\]\(([^)]+)\)",
                  lambda m: f"[{m[2]}]({BASE}{m[3]})", text)
    return re.sub(r"\]\(#([\w-]+)\)", lambda m: f"]({BASE}#{lang}/{m[1]})", text)


def blocks(value):
    if isinstance(value, str):
        return [value]
    if not isinstance(value, list) or not all(isinstance(x, str) for x in value):
        raise ValueError("Expected Markdown text or an array of Markdown strings")
    return value


def render(data, lang):
    profile = data["profile"]
    intro = blocks(profile["intro"][lang])
    if not intro:
        raise ValueError(f"Missing profile in {lang}")
    parts = [intro[0], data["group"][lang]]
    for item in intro[1:]:
        if item.startswith("## "):
            item = "**" + item[3:] + "**"
        parts.append(item.replace("\n", "  \n"))
    title = "学术主页" if lang == "zh" else "Academic profile"
    parts.append(f"## [{title}]({BASE}#{lang}/home)")
    for item in blocks(data["home"][lang]):
        if re.fullmatch(r"> \*\*\[[^\]]+\]\(#[\w-]+\)\*\*", item.strip()):
            continue
        parts.append(re.sub(r"^# ", "### ", item, flags=re.M))
    pages = data["pages"]
    for key in dict.fromkeys([*SECTIONS, *pages]):
        page = pages[key]
        parts.append(f"## [{page['title'][lang]}]({BASE}#{lang}/{key})")
        date = page.get("published", "")
        if isinstance(date, dict):
            date = date.get(lang, "")
        if date:
            parts.append(date)
        items = blocks(page["content"][lang])
        print(lang, key, len(items))
        parts.extend(items)
    return clean("\n\n".join(parts), lang) + "\n\n" + FOOTERS[lang]


if __name__ == "__main__":
    root = Path(sys.argv[1] if len(sys.argv) > 1 else ".")
    config = json.loads((root / "config.json").read_text(encoding="utf-8-sig"))
    output = "\n\n---\n\n".join(render(config, lang) for lang in ("en", "zh")) + "\n"
    (root / "llms.txt").write_text(output, encoding="utf-8")
