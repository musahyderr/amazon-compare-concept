"""Local server for the concept. Same as `python -m http.server`, but tells the browser
never to cache, so edits always show up on reload (the plain server let Chrome keep old scripts).

Run:  python serve.py        then open http://localhost:5180/
"""
import http.server
import json
import pathlib
import socketserver
import sys

PORT = int(sys.argv[1]) if len(sys.argv) > 1 else 5180


ROOT = pathlib.Path(__file__).parent
PHOTOS = ROOT / "v2" / "img"


class NoCache(http.server.SimpleHTTPRequestHandler):
    def do_GET(self):
        # List the product photos that exist, so the page never asks for missing ones.
        if self.path.split("?")[0] == "/v2/img/photos.js":
            found = {}
            for f in sorted(PHOTOS.glob("*")):
                if f.suffix.lower() in (".jpg", ".jpeg", ".png", ".webp"):
                    found.setdefault(f.stem, f.name)
            body = ("window.PHOTOS = " + json.dumps(found) + ";\n").encode("utf-8")
            self.send_response(200)
            self.send_header("Content-Type", "text/javascript; charset=utf-8")
            self.send_header("Content-Length", str(len(body)))
            self.end_headers()
            self.wfile.write(body)
            return
        super().do_GET()

    def end_headers(self):
        self.send_header("Cache-Control", "no-store, must-revalidate")
        super().end_headers()


class Server(socketserver.ThreadingTCPServer):
    allow_reuse_address = True


if __name__ == "__main__":
    with Server(("127.0.0.1", PORT), NoCache) as httpd:
        print(f"Serving on http://localhost:{PORT}/  (Ctrl+C to stop)")
        httpd.serve_forever()
