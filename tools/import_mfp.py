"""Turn a MyFitnessPal printable diary PDF into a daily-total CSV.
Install optional dependency: python -m pip install pypdf
Usage: python tools/import_mfp.py input.pdf daily-nutrition.csv
Only the total rows are extracted; incomplete days and database errors remain.
"""
import argparse, csv, re
from datetime import datetime
from pathlib import Path

def extract(text):
    results={}
    date=None
    for line in text.splitlines():
        match=re.search(r'\b([A-Z][a-z]{2} \d{1,2}, \d{4})\b',line)
        if match:
            try: date=datetime.strptime(match.group(1),"%b %d, %Y").date().isoformat()
            except ValueError: pass
        if "TOTALS" in line and date:
            tail=line.split("TOTALS",1)[1]
            nums=re.findall(r"\d[\d,]*(?:\.\d+)?",tail)
            if len(nums)!=8:
                print(f"Skipped unrecognized totals on {date}: {tail.strip()}")
                continue
            v=[float(x.replace(",","")) for x in nums]
            results[date]=[date,v[0],v[3],v[1],v[2],v[7]]
    return [results[k] for k in sorted(results)]

def main():
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument('pdf',type=Path);p.add_argument('output',type=Path)
    args=p.parse_args()
    try: from pypdf import PdfReader
    except ImportError: raise SystemExit("Install pypdf first: python -m pip install pypdf")
    reader=PdfReader(args.pdf)
    text="\n".join(pg.extract_text(extraction_mode="layout") or "" for pg in reader.pages)
    rows=extract(text)
    if not rows: raise SystemExit("No daily totals were found. Check whether the PDF contains selectable text.")
    with args.output.open('w',newline='',encoding='utf-8') as f:
        w=csv.writer(f);w.writerow(['date','kcal','protein','carbs','fat','fiber']);w.writerows(rows)
    print(f"Wrote {len(rows)} distinct daily summaries to {args.output}. Verify against the original report.")
if __name__=='__main__': main()
