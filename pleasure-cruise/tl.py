#!/usr/bin/env python3
# tl.py [path] -e   : tách text tiếng Nhật ra lang.txt (cạnh file này)
# tl.py [path] -i   : nhập lang.txt (đã dịch) vào lại game
import json
import re
import shutil
import sys
from pathlib import Path

NL = '⤦'
KANA = re.compile('[\u3040-\u30ff]')
CJK = re.compile('[\u3040-\u30ff\u4e00-\u9fff]')
LANG = re.compile(r'^(\\LANG\[(\d+)\])(.*?)(\\LANGEND)(\s*)$', re.S)
DP = re.compile(r'^(?:\\n)*dp<\d+>')
ID = re.compile(r'^\[(\d+)\](.*)$')

DB = {
    'Actors': ['name', 'nickname', 'profile'],
    'Classes': ['name'],
    'Items': ['name', 'description'],
    'Skills': ['name', 'description', 'message1', 'message2'],
    'Weapons': ['name', 'description'],
    'Armors': ['name', 'description'],
    'Enemies': ['name'],
    'States': ['name', 'message1', 'message2', 'message3', 'message4'],
}


def collect(folder):
    """Trả về (units, data). unit = (tên_file, text, hàm_apply(text_đã_dịch))."""
    units = []
    data = {}

    def add(fname, text, fn):
        units.append((fname, text, fn))

    def slot(fname, obj, key):
        v = obj[key]
        if isinstance(v, str) and KANA.search(v):
            add(fname, v, lambda tr, o=obj, k=key: o.__setitem__(k, tr))

    def db(fname, rows, fields):
        for o in rows:
            if not o:
                continue
            for k in fields:
                v = o.get(k)
                if not isinstance(v, str) or not v:
                    continue
                note = o.get('note', '')
                if KANA.search(v) or (k == 'name' and CJK.search(v) and f'<name_1:{v}>' in note):
                    add(fname, v, lambda tr, o=o, k=k, v=v: db_apply(o, k, v, tr))

    def db_apply(o, k, v, tr):
        o[k] = tr
        if k == 'name' and 'note' in o:
            for n in (1, 2, 3):
                o['note'] = o['note'].replace(f'<name_{n}:{v}>', f'<name_{n}:{tr}>')

    def events(fname, L):
        n = len(L)
        covered = set()
        consumed = set()

        def is_block(p):
            c = L[p]
            return (c['code'] == 111 and p + 1 < n and L[p + 1]['code'] == 102
                    and c['parameters'][:1] == [1] and c['parameters'][2:3] == [0]
                    and c['parameters'][4:5] == [0])

        def end_of(p):
            for q in range(p + 1, n):
                if L[q]['code'] == 412 and L[q]['indent'] == L[p]['indent']:
                    return q
            return None

        def c402(t):
            out = []
            for q in range(t + 1, n):
                c = L[q]
                if c['indent'] == L[t]['indent']:
                    if c['code'] == 404:
                        break
                    if c['code'] == 402:
                        out.append(c)
            return out

        def choice_set(src_idx, tgt_idxs):
            src = L[src_idx]['parameters'][0]
            tgts = [(L[t], c402(t)) for t in tgt_idxs]
            for c, text in enumerate(src):
                if isinstance(text, str) and CJK.search(text):
                    add(fname, text, lambda tr, c=c, tgts=tgts: choice_apply(c, tgts, tr))

        def choice_apply(c, tgts, tr):
            for c102, c402s in tgts:
                ch = c102['parameters'][0]
                if c < len(ch):
                    ch[c] = tr
                for x in c402s:
                    if x['parameters'][0] == c:
                        x['parameters'][1] = tr

        def relines(cmds, code, tr):
            first = cmds[0]
            idx = next(k for k, x in enumerate(L) if x is first)
            new = [{'code': code, 'indent': first['indent'], 'parameters': [ln]}
                   for ln in tr.split('\n')]
            L[idx:idx + len(cmds)] = new

        i = 0
        while i < n:
            c = L[i]
            code = c['code']
            if code == 101:
                j = i + 1
                while j < n and L[j]['code'] == 401:
                    j += 1
                cmds = L[i + 1:j]
                if cmds:
                    ms = [LANG.match(x['parameters'][0]) for x in cmds]
                    if all(ms):
                        src = next((m for m in ms if m.group(2) == '1'), None)
                        if src:
                            body = src.group(3)
                            pre = DP.match(body)
                            text = body[len(pre.group(0)) if pre else 0:]
                            if CJK.search(text):
                                add(fname, text, lambda tr, cmds=cmds, ms=ms: lang_apply(cmds, ms, tr))
                    else:
                        text = '\n'.join(x['parameters'][0] for x in cmds)
                        if KANA.search(text):
                            add(fname, text, lambda tr, cmds=cmds: relines(cmds, 401, tr))
                i = j
                continue
            if code == 405:
                j = i
                while j < n and L[j]['code'] == 405:
                    j += 1
                cmds = L[i:j]
                text = '\n'.join(x['parameters'][0] for x in cmds)
                if CJK.search(text):
                    add(fname, text, lambda tr, cmds=cmds: relines(cmds, 405, tr))
                i = j
                continue
            if is_block(i) and i not in consumed:
                blocks = []
                p = i
                while p < n and is_block(p):
                    q = end_of(p)
                    if q is None:
                        break
                    blocks.append((p, L[p]['parameters'][3]))
                    consumed.add(p)
                    covered.add(id(L[p + 1]))
                    p = q + 1
                src = next((b for b, k in blocks if k == 1), None)
                if src is not None:
                    choice_set(src + 1, [b + 1 for b, _ in blocks])
            elif code == 102 and id(c) not in covered:
                choice_set(i, [i])
            i += 1

    def lang_apply(cmds, ms, tr):
        for x, m in zip(cmds, ms):
            pre = DP.match(m.group(3))
            pre = pre.group(0) if pre else ''
            x['parameters'][0] = m.group(1) + pre + tr + m.group(4) + m.group(5)

    for p in sorted(folder.glob('*.json')):
        name = p.stem
        is_map = re.fullmatch(r'Map\d+', name)
        if not (name in DB or name in ('System', 'CommonEvents', 'Troops') or is_map):
            continue
        d = json.loads(p.read_text('utf-8-sig'))
        data[p.name] = d
        f = p.name
        if name in DB:
            db(f, d[1:], DB[name])
        elif name == 'System':
            for k in ('gameTitle', 'currencyUnit'):
                slot(f, d, k)
            for k in ('armorTypes', 'equipTypes', 'skillTypes', 'weaponTypes'):
                for i in range(len(d[k])):
                    slot(f, d[k], i)
            t = d['terms']
            for k in ('basic', 'commands', 'params'):
                for i in range(len(t[k])):
                    if t[k][i]:
                        slot(f, t[k], i)
            for k in t['messages']:
                slot(f, t['messages'], k)
        elif name == 'CommonEvents':
            for e in d[1:]:
                if e:
                    events(f, e['list'])
        elif name == 'Troops':
            for t in d[1:]:
                if t:
                    for pg in t['pages']:
                        events(f, pg['list'])
        else:
            slot(f, d, 'displayName')
            for e in d['events']:
                if e:
                    for pg in e['pages']:
                        events(f, pg['list'])
    return units, data


def main():
    a = sys.argv[1:]
    if len(a) != 2 or a[1] not in ('-e', '-i'):
        sys.exit('Dùng: tl.py [path] -e | -i')
    path = Path(a[0])
    data_dir = path / 'data' if (path / 'data').is_dir() else path
    bak = data_dir.with_name(data_dir.name + '_orig')
    lang = Path(__file__).resolve().parent / 'lang.txt'

    if a[1] == '-e':
        units, _ = collect(bak if bak.is_dir() else data_dir)
        lines = [f'[{n}]{t.replace(chr(10), NL)}' for n, (_, t, _) in enumerate(units, 1)]
        lang.write_text('\n'.join(lines) + '\n', encoding='utf-8')
        print(f'Đã ghi {len(units)} dòng vào {lang}')
        return

    if not bak.is_dir():
        shutil.copytree(data_dir, bak)
    units, data = collect(bak)

    tr = {}
    cur = None
    for line in lang.read_text('utf-8-sig').splitlines():
        m = ID.match(line)
        if m:
            cur = int(m.group(1))
            tr[cur] = m.group(2)
        elif line.strip() and cur is not None:
            tr[cur] += '\n' + line

    changed = set()
    done = 0
    for n, (fname, _, fn) in enumerate(units, 1):
        if n in tr:
            fn(tr[n].replace(NL, '\n'))
            changed.add(fname)
            done += 1
    for fname in changed:
        (data_dir / fname).write_text(
            json.dumps(data[fname], ensure_ascii=False, separators=(',', ':')), encoding='utf-8')
    print(f'Đã nhập {done}/{len(units)} dòng vào {len(changed)} file')


if __name__ == '__main__':
    main()