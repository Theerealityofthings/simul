#!/usr/bin/env python3
"""Look-and-pinch test.  Run:  python3 start.py     Stop: Ctrl+C
Serves this folder to your own browser only (127.0.0.1). Camera pictures stay in the browser; nothing is uploaded.
Only the score of a finished test is saved, in results/."""
import http.server, json, os, sys, time, webbrowser
HERE = os.path.dirname(os.path.abspath(__file__)); PORT = 8765

class H(http.server.SimpleHTTPRequestHandler):
    extensions_map = {**http.server.SimpleHTTPRequestHandler.extensions_map, '.wasm': 'application/wasm', '.js': 'text/javascript',
                      '.data': 'application/octet-stream', '.tflite': 'application/octet-stream', '.binarypb': 'application/octet-stream'}
    def __init__(self, *a, **k): super().__init__(*a, directory=HERE, **k)
    def end_headers(self): self.send_header('Cache-Control', 'no-store'); super().end_headers()
    def log_message(self, *a): pass
    def do_POST(self):
        n = int(self.headers.get('Content-Length', 0))
        if self.path != '/save' or n > 2_000_000 or self.headers.get('Origin') not in (None, f'http://127.0.0.1:{PORT}', f'http://localhost:{PORT}'):
            self.send_error(400); return
        try: d = json.loads(self.rfile.read(n))
        except ValueError: self.send_error(400); return
        os.makedirs(os.path.join(HERE, 'results'), exist_ok=True)
        name = time.strftime('test_%m%d-%H%M%S.json')
        with open(os.path.join(HERE, 'results', name), 'w') as f: json.dump(d, f, indent=1)
        self.send_response(200); self.send_header('Content-Type', 'application/json'); self.end_headers()
        self.wfile.write(json.dumps({'file': name}).encode())

if __name__ == '__main__':
    try: s = http.server.ThreadingHTTPServer(('127.0.0.1', PORT), H)
    except OSError: sys.exit(f'Port {PORT} is busy: the test may already be running. Open http://127.0.0.1:{PORT}')
    print(f'Look-and-pinch test: http://127.0.0.1:{PORT}   (Ctrl+C stops it)')
    if '--no-open' not in sys.argv: webbrowser.open(f'http://127.0.0.1:{PORT}')
    try: s.serve_forever()
    except KeyboardInterrupt: print('\nStopped.')
