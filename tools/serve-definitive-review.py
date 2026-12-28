#!/usr/bin/env python3
"""Run the isolated, reversible review on localhost without production credentials."""
import argparse, functools, pathlib, webbrowser
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
ROOT=pathlib.Path(__file__).resolve().parents[1]
p=argparse.ArgumentParser();p.add_argument('--port',type=int,default=8788);p.add_argument('--open',action='store_true');p.add_argument('--member',action='store_true',help='Use synthetic member fixture, local browser only');a=p.parse_args()
server=ThreadingHTTPServer(('127.0.0.1',a.port),functools.partial(SimpleHTTPRequestHandler,directory=str(ROOT)))
url=f'http://127.0.0.1:{server.server_port}/definitive/index.html'+('?member=1' if a.member else '')
print(url+'\nLocal review only. Press Ctrl-C to stop.',flush=True)
if a.open:webbrowser.open(url)
try:server.serve_forever()
except KeyboardInterrupt:pass
finally:server.server_close()
