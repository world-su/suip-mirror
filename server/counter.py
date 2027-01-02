#!/usr/bin/env python3
"""SuIP today counter: daily unique visitors, IP salted-hash only, no plaintext IP."""
import hashlib, json, os, secrets, threading
from datetime import datetime, timedelta, timezone
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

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

def load():
    try: return json.load(open(DATA))
    except Exception: return {}

def save(d):
    tmp = DATA + ".tmp"
    with open(tmp, "w") as f: json.dump(d, f)
    os.chmod(tmp, 0o600); os.replace(tmp, DATA)

class H(BaseHTTPRequestHandler):
    def log_message(self, *a): pass
    def do_GET(self):
        if self.path.split("?")[0] != "/api/today":
            return self.send_json(404, {"error": "not found"})
        ip = (self.headers.get("X-Real-IP") or self.client_address[0] or "").strip()
        today = datetime.now(BJ).strftime("%Y-%m-%d")
        h = hashlib.sha256((SALT + "|" + today + "|" + ip).encode()).hexdigest()
        with LOCK:
            d = load()
            # prune hashes of past days, keep counts as history
            for day, v in d.items():
                if day != today and v.get("hashes"): v["hashes"] = []
            cur = d.setdefault(today, {"count": 0, "hashes": []})
            if h not in cur["hashes"]:
                cur["hashes"].append(h); cur["count"] = len(cur["hashes"])
            save(d)
            count = cur["count"]
            history = {k: v.get("count", 0) for k, v in sorted(d.items())[-30:]}
        self.send_json(200, {"date": today, "today": count, "history": history})
    def send_json(self, code, obj):
        body = json.dumps(obj).encode()
        self.send_response(code)
        self.send_header("Content-Type", "application/json")
        self.send_header("Cache-Control", "no-store")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers(); self.wfile.write(body)

if __name__ == "__main__":
    ThreadingHTTPServer(("127.0.0.1", 8793), H).serve_forever()
