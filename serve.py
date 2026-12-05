#!/usr/bin/env python3
"""Static server for the form editor. HTTP/1.0 plus short cache for JS/CSS modules."""

from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
import os

ROOT = os.path.dirname(os.path.abspath(__file__))
ADDR = ("127.0.0.1", 8765)


class Handler(SimpleHTTPRequestHandler):
    protocol_version = "HTTP/1.0"

    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=ROOT, **kwargs)

    def end_headers(self):
        path = self.path.split("?", 1)[0]
        if path.endswith((".js", ".css")):
            self.send_header("Cache-Control", "public, max-age=120")
        else:
            self.send_header("Cache-Control", "no-cache")
        super().end_headers()


if __name__ == "__main__":
    httpd = ThreadingHTTPServer(ADDR, Handler)
    print("Serving %s at http://%s:%s/" % (ROOT, ADDR[0], ADDR[1]), flush=True)
    httpd.serve_forever()
