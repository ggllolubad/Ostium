"""ledger.py figures_foes.json|figures_rulers.json <grader's file> ["Enemy animation N"] : the grader's ledger laid over the one in docs/grades (only the figures it names), and how many pass now."""
import json, sys, os, datetime
ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "..")); p = os.path.join(ROOT, "docs/grades", sys.argv[1])
old, new = json.load(open(p)), json.load(open(sys.argv[2])); who = sys.argv[3] if len(sys.argv) > 3 else "graded"
top = old.get("foes", old)
sh = new.pop("_shared", None)      # causes the grader saw on several: kept in a file of their own
if sh:
    q = os.path.join(ROOT, "docs/grades/figures_rulers_shared_causes.json"); c = json.load(open(q)); c[f"seen again {datetime.date.today()} ({os.path.basename(sys.argv[2])})"] = sh; open(q, "w").write(json.dumps(c, indent=1, ensure_ascii=False) + "\n")
for k, v in new.items():
    if k not in top: print("!! new name:", k)
    v = {a: b for a, b in v.items() if b is not None}; v["graded"] = f"{datetime.date.today()}, {who}"; top[k] = v      # (mended_after of the old entry goes: it has been looked at again)
open(p, "w").write(json.dumps(old, indent=1, ensure_ascii=False) + "\n")
if "foes" in sys.argv[1]: print(sum(1 for v in top.values() if isinstance(v, dict) and v.get("pass")), "of", sum(1 for v in top.values() if isinstance(v, dict) and "pass" in v), "pass")
else: print("figure A-:", [k for k, v in top.items() if isinstance(v, dict) and str(v.get("figure", "")).startswith("A")], "effects A-:", [k for k, v in top.items() if isinstance(v, dict) and str(v.get("effects", "")).startswith("A")])
