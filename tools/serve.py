#!/usr/bin/env python3
"""Local editor for the portfolio.

Serves the site at http://localhost:5240 (only on this computer) and lets the
switch panel on the page save project on/off changes into assets/projects.js,
and publish just that file to GitHub. Start it with "Portfolio editor.command".
"""
import http.server, json, os, re, subprocess, sys

PORT = 5240
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CFG = os.path.join(ROOT, 'assets', 'projects.js')
REL = 'assets/projects.js'
ALLOWED_ORIGINS = {'http://localhost:%d' % PORT, 'http://127.0.0.1:%d' % PORT}


def git(*args):
    r = subprocess.run(['git', *args], cwd=ROOT, capture_output=True, text=True)
    return r.returncode, (r.stdout + r.stderr).strip()


def projects():
    src = open(CFG, encoding='utf-8').read()
    return [{'file': f, 'name': n, 'live': l == 'true'}
            for f, n, l in re.findall(r"\{ file: '([^']+)',\s*name: '([^']+)',\s*live: (true|false) \}", src)]


def unpublished():
    code, _ = git('diff', '--quiet', 'HEAD', '--', REL)
    tracked = git('ls-files', '--error-unmatch', REL)[0] == 0
    return code != 0 or not tracked


class Handler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *a, **k):
        super().__init__(*a, directory=ROOT, **k)

    def end_headers(self):
        self.send_header('Cache-Control', 'no-store')
        super().end_headers()

    def log_message(self, fmt, *args):
        if self.path.startswith('/__'):
            sys.stderr.write('  ' + (fmt % args) + '\n')

    def reply(self, code, data):
        body = json.dumps(data).encode()
        self.send_response(code)
        self.send_header('Content-Type', 'application/json')
        self.send_header('Content-Length', str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def do_GET(self):
        if self.path == '/__status':
            return self.reply(200, {'projects': projects(), 'unpublished': unpublished()})
        rng = self.headers.get('Range')
        m = re.match(r'bytes=(\d*)-(\d*)$', rng or '')
        if m:
            # byte ranges: Safari needs them to play video, and every browser needs them to seek
            path = self.translate_path(self.path)
            if os.path.isfile(path):
                size = os.path.getsize(path)
                a, b = m.group(1), m.group(2)
                start = int(a) if a else max(0, size - int(b or 0))
                end = min(int(b), size - 1) if (a and b) else size - 1
                if start >= size:
                    self.send_response(416); self.send_header('Content-Range', 'bytes */%d' % size); self.end_headers(); return
                self.send_response(206)
                self.send_header('Content-Type', self.guess_type(path))
                self.send_header('Accept-Ranges', 'bytes')
                self.send_header('Content-Range', 'bytes %d-%d/%d' % (start, end, size))
                self.send_header('Content-Length', str(end - start + 1))
                self.end_headers()
                with open(path, 'rb') as f:
                    f.seek(start)
                    left = end - start + 1
                    while left > 0:
                        chunk = f.read(min(65536, left))
                        if not chunk: break
                        try: self.wfile.write(chunk)
                        except (BrokenPipeError, ConnectionResetError): return
                        left -= len(chunk)
                return
        super().do_GET()

    def do_POST(self):
        # only the page served here may make changes
        if self.headers.get('Origin') not in ALLOWED_ORIGINS:
            return self.reply(403, {'error': 'not allowed'})
        n = int(self.headers.get('Content-Length') or 0)
        try:
            data = json.loads(self.rfile.read(n) or b'{}')
        except ValueError:
            return self.reply(400, {'error': 'bad request'})

        if self.path == '/__toggle':
            f, live = data.get('file'), bool(data.get('live'))
            if f not in [p['file'] for p in projects()]:
                return self.reply(400, {'error': 'unknown project'})
            src = open(CFG, encoding='utf-8').read()
            pat = r"(\{ file: '" + re.escape(f) + r"',\s*name: '[^']+',\s*live: )(true|false)( \})"
            src = re.sub(pat, lambda m: m.group(1) + ('true' if live else 'false') + m.group(3), src)
            open(CFG, 'w', encoding='utf-8').write(src)
            return self.reply(200, {'projects': projects(), 'unpublished': unpublished()})

        if self.path == '/__publish':
            if not unpublished():
                return self.reply(200, {'ok': True, 'message': 'Nothing new to publish.'})
            off = [p['name'] for p in projects() if not p['live']]
            msg = 'Projects on/off: ' + ('hidden ' + ', '.join(off) if off else 'all projects shown')
            git('add', REL)
            code, out = git('commit', '-m', msg, '--', REL)
            if code != 0:
                return self.reply(500, {'ok': False, 'message': out})
            code, out = git('push', 'origin', 'HEAD:main')
            if code != 0:
                return self.reply(500, {'ok': False, 'message': out})
            return self.reply(200, {'ok': True, 'message': 'Published. The live site updates in about a minute.'})

        self.reply(404, {'error': 'not found'})


if __name__ == '__main__':
    print('Portfolio editor running at http://localhost:%d/?preview=on' % PORT)
    print('Keep this window open while you edit. Close it (or press Ctrl+C) to stop.')
    http.server.ThreadingHTTPServer(('127.0.0.1', PORT), Handler).serve_forever()
