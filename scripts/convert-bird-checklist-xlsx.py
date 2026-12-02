# Turns the contributed workbook into the CSV the importer reads (scripts/import-bird-checklist.mjs). Needs: pip install openpyxl
#   python3 scripts/convert-bird-checklist-xlsx.py "Karnataka_Birds_Checklist_2025.xlsx" src/data/imports/karnataka-bird-checklist-2025.csv
# Only the Checklist sheet is converted; the other sheets are summaries of it. Cell text is kept as the contributors wrote it.
import csv, sys, unicodedata
import openpyxl
src, dst = sys.argv[1], sys.argv[2]
ws = openpyxl.load_workbook(src, data_only=True)['Checklist']
rows = [r for r in ws.iter_rows(values_only=True) if any(c is not None and str(c).strip() for c in r)]
with open(dst, 'w', encoding='utf-8', newline='') as f:
    w = csv.writer(f, lineterminator='\n')
    for r in rows:
        w.writerow(['' if c is None else unicodedata.normalize('NFC', str(c)).strip() for c in r])
print(f'{len(rows)-1} rows written to {dst}')
