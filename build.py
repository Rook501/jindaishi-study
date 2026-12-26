#!/usr/bin/env python
# -*- coding: utf-8 -*-
"""把 _src 下的分片拼装为单文件 HTML（内联 Tailwind 运行时，完全离线）。"""
import pathlib
import sys

ROOT = pathlib.Path(__file__).parent
SRC = ROOT / "_src"
OUT = ROOT / "index.html"
TAILWIND = ROOT / "_vendor" / "tailwind.js"


def read(name):
    text = (SRC / name).read_text(encoding="utf-8")
    if "</script" in text.lower():
        sys.exit(f"[build] {name} 含有 </script 片段，会提前闭合脚本标签，请先处理。")
    return text


def main():
    shell = (SRC / "shell.html").read_text(encoding="utf-8")
    tailwind = TAILWIND.read_text(encoding="utf-8")
    if "</script" in tailwind.lower():
        sys.exit("[build] tailwind 运行含 </script 片段")

    parts = {
        "{{TAILWIND}}": tailwind,
        "{{STYLE}}": read("style.css"),
        "{{IMAGES}}": read("images.js"),
        "{{DATA}}": read("data.js"),
        "{{CORE}}": read("app-core.js"),
        "{{STATION}}": read("app-station.js"),
        "{{WORKSHOP}}": read("app-workshop.js"),
        "{{ARCHIVE}}": read("app-archive.js"),
        "{{AUTH}}": read("app-auth.js"),
        "{{ROUTER}}": read("app-router.js"),
    }
    html = shell
    for key, value in parts.items():
        if key not in html:
            sys.exit(f"[build] shell 缺少占位符 {key}")
        html = html.replace(key, value)

    OUT.write_text(html, encoding="utf-8")
    size = OUT.stat().st_size
    print(f"[build] 输出 {OUT.name} · {size/1024:.1f} KB")


if __name__ == "__main__":
    main()
