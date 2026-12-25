#!/usr/bin/env python3
"""
tl.py [path] -e   : tách text cần dịch ra lang.txt
tl.py [path] -i   : nhập lang.txt (đã dịch) ngược vào data

[path] là thư mục game / thư mục data (mặc định: thư mục hiện tại).
lang.txt nằm trong [path].
"""
import json
import os
import re
import sys

LANG = "lang.txt"
BR = "↵"
CHUNK = 200  # số dòng tối đa trước khi lặp lại header "=== file ==="

DB_ORDER = ["Actors", "Classes", "Skills", "Items", "Weapons", "Armors",
            "Enemies", "Troops", "States", "System", "CommonEvents"]

DB_FIELDS = {
    "Actors": ["name", "nickname", "profile"],
    "Classes": ["name"],
    "Skills": ["name", "description", "message1", "message2"],
    "Items": ["name", "description"],
    "Weapons": ["name", "description"],
    "Armors": ["name", "description"],
    "Enemies": ["name"],
    "States": ["name", "message1", "message2", "message3", "message4"],
}

SYS_LISTS = ["armorTypes", "elements", "equipTypes", "skillTypes", "weaponTypes"]
SYS_STR = ["gameTitle", "currencyUnit"]


# ---------- đọc / ghi JSON đúng định dạng RPG Maker MV ----------
def compact(o):
    return json.dumps(o, ensure_ascii=False, separators=(",", ":"))


def dump(d, raw):
    if isinstance(d, list):
        return "[\n" + ",\n".join(compact(x) for x in d) + "\n]"
    if raw.startswith("{\n") and "data" in d and "events" in d:
        keys = list(d)
        i = keys.index("data")
        head = ",".join(compact(k) + ":" + compact(d[k]) for k in keys[:i])
        return ("{\n" + head + ",\n" + '"data":' + compact(d["data"]) + ",\n"
                + '"events":[\n' + ",\n".join(compact(x) for x in d["events"])
                + "\n]\n}")
    return compact(d)


# ---------- duyệt các ô text cần dịch: yield (container, key) ----------
def event_slots(lst):
    for c in lst:
        code, p = c["code"], c["parameters"]
        if code in (401, 405) and p:
            yield p, 0
        elif code == 102 and p:
            for i in range(len(p[0])):
                yield p[0], i
        elif code == 402 and len(p) > 1:
            yield p, 1
        elif code in (320, 324, 325) and len(p) > 1:
            yield p, 1


def slots(name, d):
    if name in DB_FIELDS:
        for e in d:
            if e:
                for k in DB_FIELDS[name]:
                    if k in e:
                        yield e, k
    elif name == "Troops":
        for e in d:
            if e:
                for pg in e["pages"]:
                    yield from event_slots(pg["list"])
    elif name == "CommonEvents":
        for e in d:
            if e:
                yield from event_slots(e["list"])
    elif name == "System":
        for k in SYS_STR:
            if k in d:
                yield d, k
        for k in SYS_LISTS:
            for i in range(len(d.get(k, []))):
                yield d[k], i
        t = d.get("terms", {})
        for k in ("basic", "commands", "params"):
            for i in range(len(t.get(k, []))):
                yield t[k], i
        for k in t.get("messages", {}):
            yield t["messages"], k
    elif re.fullmatch(r"Map\d+", name):
        yield d, "displayName"
        for ev in d["events"]:
            if ev:
                for pg in ev["pages"]:
                    yield from event_slots(pg["list"])


def find_files(path):
    for sub in ("data", os.path.join("www", "data")):
        if os.path.isdir(os.path.join(path, sub)):
            data = os.path.join(path, sub)
            break
    else:
        data = path
    names = [n for n in DB_ORDER if os.path.isfile(os.path.join(data, n + ".json"))]
    maps = sorted(f[:-5] for f in os.listdir(data) if re.fullmatch(r"Map\d+\.json", f))
    return data, names + maps


def load(data, name):
    fp = os.path.join(data, name + ".json")
    with open(fp, encoding="utf-8", newline="") as f:
        raw = f.read()
    return fp, raw, json.loads(raw)


def valid(v):
    return isinstance(v, str) and v.strip() != ""


# ---------- -e ----------
def export(path):
    data, names = find_files(path)
    out = []
    n = 0
    for name in names:
        fp, raw, d = load(data, name)
        header = "=== %s.json ===" % name
        first = True
        since = 0
        for obj, k in slots(name, d):
            v = obj[k]
            if not valid(v):
                continue
            if first or since >= CHUNK:
                out.append(header)
                first = False
                since = 0
            n += 1
            since += 1
            out.append("[%d] %s" % (n, v.replace("\r\n", "\n").replace("\n", BR)))
    with open(os.path.join(path, LANG), "w", encoding="utf-8", newline="\n") as f:
        f.write("\n".join(out) + "\n")
    print("Đã ghi %d dòng -> %s" % (n, os.path.join(path, LANG)))


# ---------- -i ----------
TAG = re.compile(r"^\[(\d+)\] ?(.*)$")
HDR = re.compile(r"^=== .* ===$")


def parse_lang(fp):
    tr = {}
    last = None
    with open(fp, encoding="utf-8") as f:
        for line in f:
            line = line.rstrip("\r\n")
            if HDR.match(line.strip()) or line.strip() == "":
                continue
            m = TAG.match(line)
            if m:
                last = int(m.group(1))
                tr[last] = m.group(2)
            elif last is not None:
                tr[last] += "\n" + line  # dòng không có id -> gộp vào dòng trước
    return {k: v.replace(BR, "\n") for k, v in tr.items()}


def import_(path):
    tr = parse_lang(os.path.join(path, LANG))
    data, names = find_files(path)
    n = 0
    used = set()
    changed = 0
    for name in names:
        fp, raw, d = load(data, name)
        for obj, k in slots(name, d):
            if not valid(obj[k]):
                continue
            n += 1
            if n in tr:
                obj[k] = tr[n]
                used.add(n)
        new = dump(d, raw)
        if new != raw:
            with open(fp, "w", encoding="utf-8", newline="") as f:
                f.write(new)
            changed += 1
    missing = [i for i in range(1, n + 1) if i not in used]
    extra = sorted(set(tr) - set(range(1, n + 1)))
    print("Đã nhập %d/%d dòng, sửa %d file." % (len(used), n, changed))
    if missing:
        print("Thiếu id (giữ nguyên bản gốc): %s" % ", ".join(map(str, missing[:50]))
              + (" ..." if len(missing) > 50 else ""))
    if extra:
        print("Id thừa (bỏ qua): %s" % ", ".join(map(str, extra[:50]))
              + (" ..." if len(extra) > 50 else ""))


def main():
    args = sys.argv[1:]
    flags = [a for a in args if a in ("-e", "-i")]
    rest = [a for a in args if a not in ("-e", "-i")]
    if len(flags) != 1:
        sys.exit("Dùng: tl.py [path] -e | -i")
    path = rest[0] if rest else "."
    export(path) if flags[0] == "-e" else import_(path)


if __name__ == "__main__":
    main()