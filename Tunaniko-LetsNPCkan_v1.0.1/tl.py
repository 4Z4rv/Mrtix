#!/usr/bin/env python3
"""
tl.py [path] -e   : tách text cần dịch -> lang.txt (cạnh file tl.py)
tl.py [path] -i   : nhập lang.txt (đã dịch) ngược vào file JSON
[path] = thư mục data (hoặc thư mục game chứa data / www/data)
"""
import json
import os
import re
import sys

SEP = "⤦"
HERE = os.path.dirname(os.path.abspath(__file__))
LANG = os.path.join(HERE, "lang.txt")

# Trường text của database: tên file -> các field
DB_FIELDS = {
    "Actors.json": ["name", "nickname", "profile"],
    "Classes.json": ["name"],
    "Items.json": ["name", "description"],
    "Weapons.json": ["name", "description"],
    "Armors.json": ["name", "description"],
    "Skills.json": ["name", "description", "message1", "message2"],
    "Enemies.json": ["name"],
    "States.json": ["name", "message1", "message2", "message3", "message4"],
}


class Visitor:
    """Export: gom text vào list. Import: thay text bằng bản dịch theo id."""

    def __init__(self, translations=None):
        self.texts = []
        self.tr = translations
        self.n = 0

    def __call__(self, s):
        if not isinstance(s, str) or not s.strip():
            return s
        self.n += 1
        if self.tr is None:
            self.texts.append(s)
            return s
        new = self.tr.get(self.n)
        return new if new else s  # thiếu/rỗng -> giữ nguyên


def do_commands(lst, visit):
    """Xử lý 1 list event command. Trả về list mới."""
    out = []
    choices = {}  # indent -> list lựa chọn gần nhất (để đồng bộ 402)
    i = 0
    while i < len(lst):
        c = lst[i]
        code = c.get("code")
        p = c.get("parameters") or []
        if code in (401, 405):
            j = i
            while j < len(lst) and lst[j].get("code") == code:
                j += 1
            run = lst[i:j]
            text = "\n".join(str(r["parameters"][0]) if r.get("parameters") else "" for r in run)
            new = visit(text)
            if new == text:
                out.extend(run)
            else:
                for line in new.split("\n"):
                    out.append({"code": code, "indent": c.get("indent"), "parameters": [line]})
            i = j
            continue
        if code == 101 and len(p) > 4:
            p[4] = visit(p[4])
        elif code == 102 and p and isinstance(p[0], list):
            p[0] = [visit(x) for x in p[0]]
            choices[c.get("indent")] = p[0]
        elif code == 402 and len(p) > 1:
            ch = choices.get(c.get("indent"))
            if ch and isinstance(p[0], int) and 0 <= p[0] < len(ch):
                p[1] = ch[p[0]]
        out.append(c)
        i += 1
    return out


def do_file(name, data, visit):
    if name in DB_FIELDS:
        for obj in data:
            if isinstance(obj, dict):
                for f in DB_FIELDS[name]:
                    if f in obj:
                        obj[f] = visit(obj[f])
    elif name == "System.json":
        data["gameTitle"] = visit(data.get("gameTitle"))
        data["currencyUnit"] = visit(data.get("currencyUnit"))
        for k in ("armorTypes", "equipTypes", "skillTypes", "weaponTypes", "elements"):
            data[k] = [visit(x) for x in data.get(k, [])]
        t = data.get("terms", {})
        for k in ("basic", "commands", "params"):
            if k in t:
                t[k] = [visit(x) for x in t[k]]
        if "messages" in t:
            for k in list(t["messages"]):
                t["messages"][k] = visit(t["messages"][k])
    elif name == "CommonEvents.json":
        for ev in data:
            if isinstance(ev, dict) and "list" in ev:
                ev["list"] = do_commands(ev["list"], visit)
    elif name == "Troops.json":
        for tr in data:
            if isinstance(tr, dict):
                for pg in tr.get("pages", []):
                    pg["list"] = do_commands(pg.get("list", []), visit)
    elif re.fullmatch(r"Map\d+\.json", name):
        data["displayName"] = visit(data.get("displayName"))
        for ev in data.get("events", []):
            if isinstance(ev, dict):
                for pg in ev.get("pages", []):
                    pg["list"] = do_commands(pg.get("list", []), visit)


def list_files(path):
    if os.path.isfile(path):
        return [path]
    for sub in ("data", os.path.join("www", "data")):
        d = os.path.join(path, sub)
        if os.path.isdir(d):
            path = d
            break
    names = [n for n in os.listdir(path) if n.endswith(".json")]
    ok = [n for n in names if n in DB_FIELDS or n in ("System.json", "CommonEvents.json", "Troops.json")
          or re.fullmatch(r"Map\d+\.json", n)]
    # System trước, còn lại theo tên -> thứ tự cố định
    ok.sort(key=lambda n: (n != "System.json", n))
    return [os.path.join(path, n) for n in ok]


def load(fp):
    with open(fp, encoding="utf-8-sig") as f:
        return json.load(f)


def export(path):
    v = Visitor()
    for fp in list_files(path):
        do_file(os.path.basename(fp), load(fp), v)
    with open(LANG, "w", encoding="utf-8", newline="\n") as f:
        for i, t in enumerate(v.texts, 1):
            t = t.replace("\r\n", "\n").replace("\n", SEP)
            f.write(f"[{i}]{t}\n")
    print(f"Đã tách {len(v.texts)} dòng -> {LANG}")


def parse_lang():
    tr = {}
    cur = None
    with open(LANG, encoding="utf-8-sig") as f:
        for line in f.read().replace("\r\n", "\n").split("\n"):
            m = re.match(r"\[(\d+)\](.*)$", line)
            if m:
                cur = int(m.group(1))
                txt = m.group(2)
                tr[cur] = txt[1:] if txt.startswith(" ") else txt
            elif cur is not None and line.strip():
                tr[cur] += "\n" + line  # dòng không có id -> gộp vào dòng trước
    return {k: v.replace(SEP, "\n") for k, v in tr.items()}


def import_(path):
    tr = parse_lang()
    v = Visitor(tr)
    changed = 0
    for fp in list_files(path):
        data = load(fp)
        before = json.dumps(data, ensure_ascii=False, sort_keys=True)
        do_file(os.path.basename(fp), data, v)
        if json.dumps(data, ensure_ascii=False, sort_keys=True) != before:
            with open(fp, "w", encoding="utf-8", newline="\n") as f:
                json.dump(data, f, ensure_ascii=False, separators=(",", ":"))
            changed += 1
    if v.n != max(tr, default=0):
        print(f"CẢNH BÁO: file gốc có {v.n} dòng nhưng lang.txt có id lớn nhất {max(tr, default=0)}")
    print(f"Đã nhập vào {changed} file")


def main():
    args = sys.argv[1:]
    flags = [a for a in args if a in ("-e", "-i")]
    rest = [a for a in args if a not in ("-e", "-i")]
    if len(flags) != 1 or len(rest) != 1:
        print("Dùng: tl.py [path] -e | -i")
        sys.exit(1)
    (export if flags[0] == "-e" else import_)(rest[0])


if __name__ == "__main__":
    main()