import re, json, os
AR = re.compile(r'[\u0600-\u06FF]')
os.chdir('/home/sandbox/work/mashwarak')
files = ['app.js','home.js','ride.js','drive.js','extra.js','track.js','ops.js','config.js']
dic = open('i18n.js',encoding='utf-8').read()
keys = set(re.findall(r'^"((?:[^"\\]|\\.)*)"\s*:\s*"', dic, re.M))
keys = {k for k in keys if AR.search(k)}
rule_block = dic[dic.find('RULES'):]
def has_rule(s):
    for lit in re.findall(r"'(?:[^'\\]|\\.)*'", rule_block):
        t = lit.strip("'")
        if AR.search(t) and (s in t or t in s):
            return True
    return False
cands = {}
for f in files:
    if not os.path.exists(f):
        continue
    src = open(f,encoding='utf-8').read()
    for m in re.finditer(r"'((?:[^'\\]|\\.)*)'|\"((?:[^\"\\]|\\.)*)\"", src):
        s = m.group(1) if m.group(1) is not None else m.group(2)
        if not AR.search(s):
            continue
        for part in re.split(r'<[^>]*>', s):
            part = part.strip()
            if not part or not AR.search(part):
                continue
            if "' +" in part or '+ "' in part:
                continue
            cands.setdefault(part, set()).add(f)
missing = {k: sorted(v) for k,v in cands.items() if k not in keys and not has_rule(k)}
for k in sorted(missing, key=lambda x: (-len(x), x)):
    print(json.dumps(k, ensure_ascii=False), missing[k])
print('TOTAL_MISSING', len(missing), 'TOTAL_CANDS', len(cands))
