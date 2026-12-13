"""Local server for the concept. Same as `python -m http.server`, but tells the browser
never to cache, so edits always show up on reload (the plain server let Chrome keep old scripts).

Run:  python serve.py        then open http://localhost:5180/
"""
import http.server
import socketserver
import sys

PORT = int(sys.argv[1]) if len(sys.argv) > 1 else 5180


class NoCache(http.server.SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header("Cache-Control", "no-store, must-revalidate")
        super().end_headers()


class Server(socketserver.ThreadingTCPServer):
    allow_reuse_address = True


if __name__ == "__main__":
    with Server(("127.0.0.1", PORT), NoCache) as httpd:
        print(f"Serving on http://localhost:{PORT}/  (Ctrl+C to stop)")
        httpd.serve_forever()
