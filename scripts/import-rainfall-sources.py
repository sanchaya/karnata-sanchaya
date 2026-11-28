#!/usr/bin/env python3
"""Karnataka district rainfall from two open, gauge-based gridded datasets, for comparison with NASA POWER.

  GPCC  Full Data Monthly V2025, 0.5 degree, 1891 on  (Deutscher Wetterdienst, opendata.dwd.de)
  CRU   TS v4.10 precipitation, 0.5 degree, 1901 on   (Climatic Research Unit, University of East Anglia)

Downloads the NetCDF files into --cache (about 2 GB; they stay out of the repository), averages the grid cells whose centres fall inside
each district (the nearest cell if none does), and writes seasonal and annual totals to public/data/climate/karnataka-rainfall-sources.json.

  pip install netCDF4 numpy
  python3 scripts/import-rainfall-sources.py --cache ~/rain-cache [--sources gpcc,cru]
"""
import argparse, gzip, json, os, shutil, sys, time, urllib.request
from datetime import date
import numpy as np
from netCDF4 import Dataset, num2date

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
GPCC_BASE = 'https://opendata.dwd.de/climate_environment/GPCC/GPCC_Precipitation_Analysis_Monthly/Version_2025/050_degree/'
CRU_BASE = 'https://crudata.uea.ac.uk/cru/data/hrg/cru_ts_4.10/cruts.2604091129.v4.10/pre/'
SOURCES = {
    'gpcc': {'var': 'precip', 'files': [(f'{a}_{a+4}', f'{GPCC_BASE}gpcc_precipitation_analysis_monthly_{a}_{a+4}_v2025_050.nc.gz') for a in range(1891, 2021, 5)] + [('2021_2024', f'{GPCC_BASE}gpcc_precipitation_analysis_monthly_2021_2024_v2025_050.nc.gz')]},
    'cru': {'var': 'pre', 'files': [(f'{a}.{a+9}', f'{CRU_BASE}cru_ts4.10.{a}.{a+9}.pre.dat.nc.gz') for a in range(1901, 2020, 10)] + [('2021.2025', f'{CRU_BASE}cru_ts4.10.2021.2025.pre.dat.nc.gz')]},
}
CITATIONS = {
    'gpcc': 'Rustemeier, Elke; Finger, Peter; Schirmeister, Zora; Ziese, Markus (2025): GPCC Precipitation Analysis Monthly Version 2025 at 0.50°: Monthly Land-Surface Precipitation Analysis for every Month from Rain-Gauges built on GTS-based and Historical Data. DOI: 10.5676/DWD_GPCC/MONTHLY_V2025_050',
    'cru': 'Harris, I., Osborn, T.J., Jones, P., Lister, D. (2020): Version 4 of the CRU TS monthly high-resolution gridded multivariate climate dataset. Scientific Data 7, 109. doi:10.1038/s41597-020-0453-3. Climatic Research Unit, University of East Anglia (CRU TS v4.10)',
}
LICENCES = {
    'gpcc': 'GPCC (Deutscher Wetterdienst) open data: users are asked to refer to GPCC and the product DOI. Terms of use to be confirmed by the owner.',
    'cru': 'CRU TS is published under the Open Database Licence (ODbL 1.0) with the Database Contents Licence: attribution to the Climatic Research Unit, University of East Anglia, and share-alike. These district extracts are a derived database and are offered under ODbL 1.0.',
}
NAMES = {'gpcc': 'GPCC Full Data Monthly, Version 2025', 'cru': 'CRU TS v4.10 precipitation'}
KINDS = {'gpcc': 'rain-gauge analysis (kriging of station data)', 'cru': 'rain-gauge station data interpolated to a grid (angular-distance weighting)'}
SEASONS = {'pre': (3, 4, 5), 'sw': (6, 7, 8, 9), 'ne': (10, 11, 12), 'win': (1, 2)}  # IMD seasons

def fetch(url, dest):
    """Download to dest, checking the byte count against Content-Length and retrying a short read (the UEA server cuts some transfers)."""
    if os.path.exists(dest): return
    tmp = dest + '.part'
    for attempt in range(1, 5):
        print('download', url, f'(try {attempt})', flush=True)
        try:
            req = urllib.request.Request(url, headers={'User-Agent': 'karnataka-atlas-import (non-commercial)'})
            with urllib.request.urlopen(req, timeout=120) as r:
                expected = int(r.headers.get('Content-Length') or 0)
                with open(tmp, 'wb') as f: shutil.copyfileobj(r, f, 1 << 20)
            if expected and os.path.getsize(tmp) != expected: raise IOError(f'short read: {os.path.getsize(tmp)} of {expected} bytes')
            os.replace(tmp, dest); return
        except Exception as error:
            print('  failed:', error, flush=True); time.sleep(5 * attempt)
    raise SystemExit(f'could not download {url}')

def gunzip(gz, nc):
    if os.path.exists(nc): return
    try:
        with gzip.open(gz, 'rb') as a, open(nc + '.part', 'wb') as b: shutil.copyfileobj(a, b, 1 << 20)
    except (EOFError, OSError):
        os.remove(gz); raise SystemExit(f'{gz} was incomplete and has been deleted; run the script again')
    os.replace(nc + '.part', nc)

def in_ring(x, y, ring):
    ring = np.asarray(ring); inside = np.zeros(x.shape, bool); n = len(ring)
    for i in range(n):
        x1, y1 = ring[i]; x2, y2 = ring[(i + 1) % n]
        crosses = ((y1 > y) != (y2 > y)) & (x < (x2 - x1) * (y - y1) / np.where(y2 == y1, 1e-12, y2 - y1) + x1)
        inside ^= crosses
    return inside

def district_mask(geometry, lon, lat):
    polys = [geometry['coordinates']] if geometry['type'] == 'Polygon' else geometry['coordinates']
    mask = np.zeros(lon.shape, bool)
    for poly in polys:
        m = in_ring(lon, lat, poly[0])
        for hole in poly[1:]: m &= ~in_ring(lon, lat, hole)
        mask |= m
    return mask

def centroid(geometry):
    polys = [geometry['coordinates']] if geometry['type'] == 'Polygon' else geometry['coordinates']
    best = None
    for poly in polys:
        pts = poly[0]; a = cx = cy = 0.0
        for i in range(len(pts) - 1):
            x1, y1 = pts[i]; x2, y2 = pts[i + 1]; f = x1 * y2 - x2 * y1; a += f; cx += (x1 + x2) * f; cy += (y1 + y2) * f
        a /= 2
        if best is None or abs(a) > abs(best[0]): best = (a, cx / (6 * a), cy / (6 * a))
    return best[1], best[2]

def main():
    ap = argparse.ArgumentParser(); ap.add_argument('--cache', required=True); ap.add_argument('--sources', default='gpcc,cru')
    args = ap.parse_args(); os.makedirs(args.cache, exist_ok=True)
    geo = json.load(open(os.path.join(ROOT, 'public/karnataka-districts.geojson')))
    districts = [{'id': f['properties']['id'], 'name': f['properties']['district'], 'geometry': f['geometry']} for f in geo['features']]
    result = {}; meta = {}
    for key in args.sources.split(','):
        cfg = SOURCES[key]; monthly = {d['id']: {} for d in districts}; gauges = {d['id']: {} for d in districts}; cells = None
        for tag, url in cfg['files']:
            gz = os.path.join(args.cache, f'{key}_{tag}.nc.gz'); nc = gz[:-3]
            fetch(url, gz); gunzip(gz, nc)
            ds = Dataset(nc)
            lon = np.asarray(ds.variables['lon'][:], float); lat = np.asarray(ds.variables['lat'][:], float)
            if cells is None:
                LON, LAT = np.meshgrid(lon, lat); cells = {}
                for d in districts:
                    m = district_mask(d['geometry'], LON, LAT); cx, cy = centroid(d['geometry']); nearest = False
                    if not m.any():
                        dist = (LON - cx) ** 2 + (LAT - cy) ** 2; m = dist == dist.min(); nearest = True
                    iy, ix = np.where(m); cells[d['id']] = (iy, ix, nearest, int(m.sum()))
                meta[key] = {'name': NAMES[key], 'licence': LICENCES[key], 'kind': KINDS[key], 'citation': CITATIONS[key], 'attrs': {k: str(getattr(ds, k)) for k in ds.ncattrs() if k.lower() in ('title', 'institution', 'source', 'references', 'history', 'doi', 'license', 'licence', 'comment', 'version', 'citation')}, 'grid': f'{abs(lon[1]-lon[0]):.2f} degrees'}
            tvar = ds.variables['time']; times = num2date(tvar[:], tvar.units, getattr(tvar, 'calendar', 'standard'), only_use_cftime_datetimes=False, only_use_python_datetimes=False)
            data = ds.variables[cfg['var']]
            arr = np.ma.filled(data[:].astype(float), np.nan); arr[arr < 0] = np.nan
            garr = None
            if key == 'gpcc':
                garr = np.ma.filled(ds.variables['gauge'][:].astype(float), np.nan); garr[garr < 0] = np.nan
            for d in districts:
                iy, ix, _, _ = cells[d['id']]
                series = np.nanmean(arr[:, iy, ix], axis=1) if len(iy) else np.full(len(times), np.nan)
                gseries = np.nanmean(garr[:, iy, ix], axis=1) if garr is not None and len(iy) else None
                for k, (t, v) in enumerate(zip(times, series)):
                    if np.isfinite(v):
                        monthly[d['id']][(t.year, t.month)] = float(v)
                        if gseries is not None and np.isfinite(gseries[k]): gauges[d['id']][(t.year, t.month)] = float(gseries[k])
            ds.close(); print(key, tag, 'done', flush=True)
        rows = {}
        for d in districts:
            m = monthly[d['id']]; years = sorted({y for y, _ in m})
            out = []
            for y in years:
                if not all((y, mo) in m for mo in range(1, 13)): continue
                s = {k: round(sum(m[(y, mo)] for mo in months)) for k, months in SEASONS.items()}
                g = gauges[d['id']]; gv = [g[(y, mo)] for mo in range(1, 13) if (y, mo) in g]
                out.append([y, s['pre'], s['sw'], s['ne'], s['win'], round(sum(gv) / len(gv), 1) if gv else None])
            rows[d['id']] = out
        result[key] = {'rows': rows, 'cells': {d['id']: {'used': cells[d['id']][3], 'nearest': cells[d['id']][2]} for d in districts}}
        meta[key]['from'] = min(r[0][0] for r in rows.values() if r); meta[key]['to'] = max(r[-1][0] for r in rows.values() if r)
    out = {'meta': {'generated': date.today().isoformat(), 'sources': meta, 'seasons': {'pre': 'March to May', 'sw': 'June to September', 'ne': 'October to December', 'win': 'January to February'}, 'columns': ['year', 'pre', 'sw', 'ne', 'win', 'gauges (GPCC only: mean gauges per grid cell that month, null for CRU)'], 'unit': 'mm per season; a year is kept only if all 12 months are present'},
           'districts': [{'id': d['id'], 'name': d['name'], **{k: {'cells': result[k]['cells'][d['id']], 'rows': result[k]['rows'][d['id']]} for k in result}} for d in districts]}
    dest = os.path.join(ROOT, 'public/data/climate/karnataka-rainfall-sources.json')
    json.dump(out, open(dest, 'w'), separators=(',', ':'))
    print('written', dest, os.path.getsize(dest), 'bytes')

if __name__ == '__main__':
    sys.exit(main())
