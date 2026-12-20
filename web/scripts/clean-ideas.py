"""Normalises AI-drafted ideas.json: odd Unicode punctuation, stray styles."""
import json, sys
p = sys.argv[1]
d = json.load(open(p, encoding="utf-8"))
MAP = {"\u2011": "-", "\u2010": "-", "\u202f": " ", "\u00a0": " ", "\u2009": " "}
def clean(v):
    if isinstance(v, str):
        for a, b in MAP.items(): v = v.replace(a, b)
        return v.strip()
    if isinstance(v, list): return [clean(x) for x in v]
    if isinstance(v, dict): return {k: clean(x) for k, x in v.items()}
    return v
d = clean(d)
for n in d.values():
    for i in n["ideas"]:
        if i.get("style") not in ("photo", "tweet", "notebook", "numbers", "magazine"):
            i["style"] = "notebook" if "check" in i.get("style", "") else "photo"
json.dump(d, open(p, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
print(len(d), "niches")
