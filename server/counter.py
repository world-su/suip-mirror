#!/usr/bin/env python3
"""Today counter: daily unique visitors per site, IP salted-hash only, no plaintext IP.
GET /api/today           -> site "ip" (default, backward compatible)
GET /api/today?site=tools -> site "tools" (allowlist), CORS enabled for cross-site badge.
GET /api/ip               -> visitor real IP (CF-Connecting-IP > XFF > X-Real-IP > remote) + geo
GET /api/geo?ip=1.2.3.4   -> geo for a public IP (server-side lookup, cached 1h)
Same-origin fallback so the home probes work without a proxy in CN.
"""
import hashlib, ipaddress, json, os, re, secrets, threading, time, urllib.request
from datetime import datetime, timedelta, timezone
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import urlparse, parse_qs

DATA_DIR = os.environ.get("SUIP_COUNTER_DIR", "/var/lib/suip-counter")
os.makedirs(DATA_DIR, exist_ok=True)
DATA = os.path.join(DATA_DIR, "days.json")
SALT_F = os.path.join(DATA_DIR, "salt")
if not os.path.exists(SALT_F):
    with open(SALT_F, "w") as f: f.write(secrets.token_hex(32))
    os.chmod(SALT_F, 0o600)
SALT = open(SALT_F).read().strip()
LOCK = threading.Lock()
BJ = timezone(timedelta(hours=8))
SITES = {"ip", "tools", "flash"}

def load():
    try: d = json.load(open(DATA))
    except Exception: return {}
    # migrate old flat format {day:{count,hashes}} -> {"ip":{day:{...}}}
    if d and all(re.match(r"^\d{4}-\d{2}-\d{2}$", k) for k in d):
        d = {"ip": d}
    return d

def save(d):
    tmp = DATA + ".tmp"
    with open(tmp, "w") as f: json.dump(d, f)
    os.chmod(tmp, 0o600); os.replace(tmp, DATA)

GEO_CACHE = {}
GEO_LOCK = threading.Lock()

def _fetch_json(url, timeout=4):
    req = urllib.request.Request(url, headers={"User-Agent": "SuIP-Mirror/1.0"})
    with urllib.request.urlopen(req, timeout=timeout) as r:
        return json.loads(r.read().decode("utf-8", "replace"))

def geo_lookup(ip):
    """Server-side geo (Tokyo can reach these even when CN-direct browsers cannot)."""
    now = time.time()
    with GEO_LOCK:
        hit = GEO_CACHE.get(ip)
        if hit and now - hit[0] < 3600:
            return dict(hit[1])
    out = {"ip": ip, "country": "", "cc": "", "region": "", "city": "",
           "org": "", "isp": "", "asn": "", "type": ""}
    try:  # ipwho.is: org/type/security signals
        d = _fetch_json("https://ipwho.is/" + ip)
        if d.get("success") is not False and d.get("country"):
            c = d.get("connection") or {}
            out.update(country=d.get("country", ""), cc=d.get("country_code", ""),
                       region=d.get("region", ""), city=d.get("city", ""),
                       org=c.get("org", ""), isp=c.get("isp", ""),
                       asn=("AS" + str(c["asn"])) if c.get("asn") else "",
                       type=c.get("type", ""))
    except Exception:
        pass
    if not out["country"]:
        try:  # ip-api.com: isp/org/as + hosting flag
            d = _fetch_json("http://ip-api.com/json/" + ip +
                            "?fields=status,country,countryCode,regionName,city,isp,org,as,hosting")
            if d.get("status") == "success":
                asn = (d.get("as") or "").split(" ")[0]
                out.update(country=d.get("country", ""), cc=d.get("countryCode", ""),
                           region=d.get("regionName", ""), city=d.get("city", ""),
                           org=d.get("org", ""), isp=d.get("isp", ""), asn=asn,
                           type="hosting" if d.get("hosting") else out["type"])
        except Exception:
            pass
    if not out["country"]:
        try:
            d = _fetch_json("https://ipapi.co/" + ip + "/json/")
            if d.get("country_name"):
                out.update(country=d["country_name"], cc=d.get("country_code", ""),
                           region=d.get("region", ""), city=d.get("city", ""),
                           org=re.sub(r"^AS\d+\s*", "", d.get("org", "")),
                           asn=d.get("asn", ""))
        except Exception:
            pass
    if out["country"]:
        with GEO_LOCK:
            if len(GEO_CACHE) > 2000: GEO_CACHE.clear()
            GEO_CACHE[ip] = (now, dict(out))
    return out

def public_ip(v):
    try:
        a = ipaddress.ip_address((v or "").strip())
        return str(a) if a.is_global else None
    except Exception:
        return None


class H(BaseHTTPRequestHandler):
    def log_message(self, *a): pass
    def visitor_ip(self):
        cands = [self.headers.get("CF-Connecting-IP"),
                 (self.headers.get("X-Forwarded-For") or "").split(",")[0],
                 self.headers.get("X-Real-IP"),
                 self.client_address[0]]
        for c in cands:
            ip = public_ip(c)
            if ip: return ip
        return (cands[-1] or "").strip()

    def do_GET(self):
        u = urlparse(self.path)
        if u.path == "/api/ip":
            ip = self.visitor_ip()
            out = geo_lookup(ip) if public_ip(ip) else {"ip": ip}
            out["source"] = "same-origin"
            return self.send_json(200, out)
        if u.path == "/api/geo":
            ip = public_ip((parse_qs(u.query).get("ip") or [""])[0])
            if not ip:
                return self.send_json(400, {"error": "public ip required"})
            return self.send_json(200, geo_lookup(ip))
        if u.path != "/api/today":
            return self.send_json(404, {"error": "not found"})
        site = (parse_qs(u.query).get("site") or ["ip"])[0]
        if site not in SITES:
            return self.send_json(400, {"error": "unknown site"})
        ip = (self.headers.get("X-Real-IP") or self.client_address[0] or "").strip()
        today = datetime.now(BJ).strftime("%Y-%m-%d")
        # site "ip" keeps legacy hash formula so today's dedupe survives upgrade
        key = (SALT + "|" + today + "|" + ip) if site == "ip" else (SALT + "|" + site + "|" + today + "|" + ip)
        h = hashlib.sha256(key.encode()).hexdigest()
        with LOCK:
            d = load()
            days = d.setdefault(site, {})
            for day, v in days.items():
                if day != today and v.get("hashes"): v["hashes"] = []
            cur = days.setdefault(today, {"count": 0, "hashes": []})
            if h not in cur["hashes"]:
                cur["hashes"].append(h); cur["count"] = len(cur["hashes"])
            save(d)
            count = cur["count"]
            history = {k: v.get("count", 0) for k, v in sorted(days.items())[-30:]}
        self.send_json(200, {"site": site, "date": today, "today": count, "history": history})
    def do_OPTIONS(self):
        self.send_response(204)
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Access-Control-Allow-Methods", "GET, OPTIONS")
        self.send_header("Content-Length", "0")
        self.end_headers()
    def send_json(self, code, obj):
        body = json.dumps(obj).encode()
        self.send_response(code)
        self.send_header("Content-Type", "application/json")
        self.send_header("Cache-Control", "no-store")
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers(); self.wfile.write(body)

if __name__ == "__main__":
    ThreadingHTTPServer(("127.0.0.1", 8793), H).serve_forever()
