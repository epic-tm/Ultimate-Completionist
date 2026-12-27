#!/usr/bin/env python3
"""Run the static Ultimate Completionist review on loopback only.
No credentials required. Handles the existing /Ultimate-Completionist/ base.
"""
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from pathlib import Path
from urllib.parse import urlsplit, unquote
import argparse
import webbrowser
import posixpath

ROOT = Path(__file__).resolve().parents[1]
PREFIX = '/Ultimate-Completionist/'
class Handler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(ROOT), **kwargs)
    def translate_path(self, path):
        uri = urlsplit(path).path
        if uri == '/Ultimate-Completionist':
            uri = PREFIX
        if not uri.startswith(PREFIX):
            return str(ROOT / '.review-route-not-found')
        suffix = unquote(uri[len(PREFIX):])
        clean = posixpath.normpath('/'+suffix).lstrip('/')
        resolved = (ROOT / clean).resolve()
        if not resolved.is_relative_to(ROOT) or any(part.startswith('.') for part in Path(clean).parts):
            return str(ROOT / '.review-route-not-found')
        return str(resolved)
    def list_directory(self, path):
        self.send_error(403, 'Directory browsing disabled in review')
        return None
    def end_headers(self):
        self.send_header('Cache-Control', 'no-store')
        self.send_header('X-Content-Type-Options', 'nosniff')
        self.send_header('Referrer-Policy', 'no-referrer')
        super().end_headers()

if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--port', type=int, default=8788)
    parser.add_argument('--open', action='store_true', help='Open the review in your browser')
    args = parser.parse_args()
    url = f'http://127.0.0.1:{args.port}{PREFIX}master/index.html'
    print('Local review only. Production accounts are not connected.\n'+url, flush=True)
    httpd = ThreadingHTTPServer(('127.0.0.1', args.port), Handler)
    if args.open:
        webbrowser.open(url)
    try: httpd.serve_forever()
    except KeyboardInterrupt: pass
    finally: httpd.server_close()
