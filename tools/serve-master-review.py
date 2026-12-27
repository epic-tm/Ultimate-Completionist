#!/usr/bin/env python3
"""Run the static Ultimate Completionist review on loopback only.
No credentials required. Handles the existing /Ultimate-Completionist/ base.
Optional --duels starts a separate verified loopback-only room service.
"""
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from pathlib import Path
from urllib.parse import urlsplit, unquote
from urllib.request import urlopen
from queue import Queue, Empty
from threading import Thread
import argparse
import webbrowser
import posixpath
import subprocess
import sys
import signal
import json
import re
import time

ROOT = Path(__file__).resolve().parents[1]
PREFIX = '/Ultimate-Completionist/'
class Handler(SimpleHTTPRequestHandler):
    duel_process = None
    duel_url = None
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
    def do_GET(self):
        if urlsplit(self.path).path == PREFIX+'master/duel-status.json':
            active = bool(self.duel_process and self.duel_process.poll() is None and self.duel_url)
            body = json.dumps({'available':active,'url':self.duel_url if active else None}).encode('utf-8')
            self.send_response(200)
            self.send_header('Content-Type','application/json; charset=utf-8')
            self.send_header('Content-Length',str(len(body)))
            self.end_headers();self.wfile.write(body)
            return
        return super().do_GET()
    def list_directory(self, path):
        self.send_error(403, 'Directory browsing disabled in review')
        return None
    def end_headers(self):
        self.send_header('Cache-Control', 'no-store')
        self.send_header('X-Content-Type-Options', 'nosniff')
        self.send_header('Referrer-Policy', 'no-referrer')
        super().end_headers()

def stop_duel(process):
    if process and process.poll() is None:
        process.terminate()
        try: process.wait(timeout=3)
        except subprocess.TimeoutExpired: process.kill();process.wait(timeout=3)

def start_duel():
    """Only trust a child process that we started on an OS-assigned free port
    and whose expected loopback service identity is verified."""
    entry=ROOT/'tools/serve-duel-review.py'
    if not entry.is_file(): raise RuntimeError('Private duel review module is not installed.')
    process=subprocess.Popen([sys.executable,str(entry),'--port','0'],cwd=ROOT,
        stdout=subprocess.PIPE,stderr=subprocess.STDOUT,text=True,bufsize=1)
    first=Queue()
    def read_startup():
        for line in process.stdout:
            m=re.fullmatch(r'Private arithmetic duel review: (http://127\.0\.0\.1:[0-9]{1,5}/master/games/duel/)\s*',line)
            if m:
                first.put(m.group(1))
            elif process.poll() is not None:
                break
        first.put(None)
    Thread(target=read_startup,daemon=True).start()
    try:
        try: url=first.get(timeout=10)
        except Empty: raise RuntimeError('Duel startup timed out')
        if not url or process.poll() is not None: raise RuntimeError('Duel child did not bind')
        endpoint=urlsplit(url)
        if endpoint.scheme!='http' or endpoint.hostname!='127.0.0.1' or not endpoint.port or endpoint.path!='/master/games/duel/':
            raise RuntimeError('Unexpected duel endpoint')
        health=f'http://127.0.0.1:{endpoint.port}/api/duels/v1/health'
        with urlopen(health,timeout=3) as response:
            if response.status!=200 or response.geturl()!=health or json.loads(response.read(1024))!={'service':'uc-private-duel','version':1,'scope':'loopback-review'}:
                raise RuntimeError('Unexpected duel service identity')
        return process,url
    except Exception:
        stop_duel(process)
        raise

if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--port', type=int, default=8788)
    parser.add_argument('--open', action='store_true', help='Open the review in your browser')
    parser.add_argument('--duels',action='store_true',help='Start an optional private two-client loopback duel demo (no public access)')
    args = parser.parse_args()
    if not 0<=args.port<=65535: parser.error('port must be 0–65535')
    httpd=ThreadingHTTPServer(('127.0.0.1',args.port),Handler)
    duel=None
    def interrupted(*_): raise KeyboardInterrupt
    if hasattr(signal,'SIGTERM'): signal.signal(signal.SIGTERM,interrupted)
    try:
        url=f'http://127.0.0.1:{httpd.server_port}{PREFIX}master/index.html'
        if args.duels:
            try:
                duel,duel_url=start_duel();Handler.duel_process=duel;Handler.duel_url=duel_url
                print('Private local duel: '+duel_url,flush=True)
            except Exception as exc:
                print('Private duel unavailable: '+str(exc)+'. Core review still runs.',flush=True)
        print('Local review only. Production accounts are not connected.\n'+url,flush=True)
        if args.open: webbrowser.open(url)
        httpd.serve_forever()
    except KeyboardInterrupt: pass
    finally:
        httpd.server_close();stop_duel(duel)
