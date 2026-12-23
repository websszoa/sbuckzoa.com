"""글꼴 나누기: assets/fonts(원본) → public/fonts(나눈 파일) + app/fonts.css + lib/font-files.ts

한글 글꼴은 파일 하나가 1MB가 넘어서, 글자 묶음별로 나눠요.
브라우저는 화면에 나온 글자가 들어 있는 파일만 받아요. (첫 화면 속도 = SEO 점수)

- core : 사이트에서 쓰는 글자 (코드 + 매장 데이터에 있는 글자) → 거의 모든 페이지는 이것만 받아요
- h1~h6: 나머지 한글 (core에 없는 글자가 나올 때만 받아요)
- etc  : 나머지 기호와 외국 글자 (있을 때만 받아요)

매장을 많이 추가했거나 글꼴을 바꿨을 때만 다시 실행하세요.
    pip3 install fonttools brotli
    python3 scripts/split-fonts.py
"""

import hashlib
import io
from pathlib import Path

from fontTools import subset
from fontTools.ttLib import TTFont

ROOT = Path(__file__).resolve().parent.parent
SOURCE = ROOT / "assets/fonts"
OUTPUT = ROOT / "public/fonts"

# ----------------------------------------------------------
# 설정
# ----------------------------------------------------------

# 파일 이름(assets/fonts/이름.woff2) → CSS 글꼴 이름, 굵기
# 굵기를 추가하면 app/globals.css의 글꼴 클래스(@utility)도 추가하세요.
FONTS = {
    "barunpen-regular": ("Nanum Barunpen", 400),
    "barunpen-bold": ("Nanum Barunpen", 700),
    "cafe24-proup": ("Cafe24 Pro Up", 400),
}

# 첫 화면 본문 글꼴 (app/layout.tsx에서 미리 받아요)
PRELOAD = "barunpen-regular"

# 글자를 모을 폴더 (코드에 적힌 글자)
CODE_FOLDERS = ("app", "components", "lib")

# 글자를 모을 데이터 파일 (매장 이름·주소·설명 등 → .data/*.json · npm run data로 받아요)
DATA_FILES = tuple(sorted((ROOT / ".data").glob("*.json")))

HANGUL = range(0xAC00, 0xD7A4)  # 한글 11,172자
HANGUL_PARTS = 6


# ----------------------------------------------------------
# 글자 모으기
# ----------------------------------------------------------


def site_chars() -> set[int]:
    """사이트에서 쓰는 글자 (영문·숫자·기호 + 코드와 데이터에 있는 글자)"""
    chars = set(range(0x20, 0x7F)) | set(range(0xA0, 0x100))

    for folder in CODE_FOLDERS:
        for path in (ROOT / folder).rglob("*"):
            # is_file: app/data/map-stores.json 처럼 이름이 .json인 폴더는 건너뛰어요
            if path.is_file() and path.suffix in {".ts", ".tsx", ".json", ".css"}:
                chars |= {ord(c) for c in path.read_text(encoding="utf-8")}

    for path in DATA_FILES:
        if path.exists():
            chars |= {ord(c) for c in path.read_text(encoding="utf-8")}
        else:
            print(f"(건너뜀) 데이터 파일이 없어요: {path}")

    return chars


def to_ranges(codes) -> str:
    """[65, 66, 67, 70] → "U+41-43,U+46" """
    parts, codes = [], sorted(codes)
    start = prev = codes[0]
    for code in [*codes[1:], None]:
        if code is not None and code == prev + 1:
            prev = code
            continue
        parts.append(f"U+{start:X}" if start == prev else f"U+{start:X}-{prev:X}")
        start = prev = code
    return ",".join(parts)


# ----------------------------------------------------------
# 글꼴 나누기
# ----------------------------------------------------------


def make_subset(path: Path, codes: set[int]) -> bytes:
    """원본 글꼴에서 codes 글자만 남긴 woff2 파일"""
    font = TTFont(path)
    options = subset.Options()
    options.layout_features = ["*"]
    options.notdef_outline = True
    subsetter = subset.Subsetter(options)
    subsetter.populate(unicodes=codes)
    subsetter.subset(font)
    font.flavor = "woff2"
    buffer = io.BytesIO()
    font.save(buffer)
    return buffer.getvalue()


def main():
    used = site_chars()
    OUTPUT.mkdir(parents=True, exist_ok=True)
    # 예전에 나눈 파일만 지워요. (이 스크립트가 만든 "이름.묶음.해시.woff2" 파일)
    for name in FONTS:
        for old in OUTPUT.glob(f"{name}.*.woff2"):
            old.unlink()

    css = ["/* scripts/split-fonts.py가 만든 파일이에요. 직접 고치지 마세요. */"]
    preload = ""
    size = len(HANGUL) // HANGUL_PARTS + 1

    for name, (family, weight) in FONTS.items():
        path = SOURCE / f"{name}.woff2"
        available = set(TTFont(path).getBestCmap())
        rest = available - used

        # 범위가 겹치면 CSS에서 나중에 쓴 것이 먼저 쓰여요.
        # 그래서 core를 맨 뒤에 두고, h1~h6 범위는 core 글자까지 통째로 적어 CSS를 짧게 만들어요.
        groups = {"etc": (rest - set(HANGUL), None)}
        for i in range(HANGUL_PARTS):
            part = HANGUL[i * size : (i + 1) * size]
            groups[f"h{i + 1}"] = (rest & set(part), part)
        groups["core"] = (available & used, None)

        sizes = []
        for group, (codes, css_range) in groups.items():
            if not codes:
                continue
            data = make_subset(path, codes)
            # 내용이 바뀌면 이름도 바뀌어서 브라우저에 1년 저장해도 괜찮아요. (next.config.ts)
            file = f"{name}.{group}.{hashlib.md5(data).hexdigest()[:8]}.woff2"
            (OUTPUT / file).write_bytes(data)
            sizes.append(f"{group} {len(data) // 1024}K")
            if name == PRELOAD and group == "core":
                preload = file
            css.append(
                "@font-face {\n"
                f'  font-family: "{family}";\n'
                f'  src: url("/fonts/{file}") format("woff2");\n'
                f"  font-weight: {weight};\n"
                "  font-style: normal;\n"
                "  font-display: swap;\n"
                f"  unicode-range: {to_ranges(css_range or codes)};\n"
                "}"
            )
        print(name, " ".join(sizes))

    (ROOT / "app/fonts.css").write_text("\n".join(css) + "\n", encoding="utf-8")
    (ROOT / "lib/font-files.ts").write_text(
        "// scripts/split-fonts.py가 만든 파일이에요. 직접 고치지 마세요.\n"
        f'export const PRELOAD_FONT = "/fonts/{preload}";\n',
        encoding="utf-8",
    )


if __name__ == "__main__":
    main()
