"""Run with Apache 2.4 on PATH. Uses temporary fixtures and loopback only."""
import http.client
import json
import os
from pathlib import Path
import shutil
import socket
import subprocess
import tempfile
import time

httpd = shutil.which('httpd') or shutil.which('apache2')
if not httpd:
    raise SystemExit('Apache 2.4 required: nix shell nixpkgs#apacheHttpd -c python3 scripts/check-apache-seo.py')
home = Path(httpd).resolve().parent.parent
manifest = json.loads(Path('scripts/routes-manifest.json').read_text())
with tempfile.TemporaryDirectory(prefix='phase1-apache-') as tmp:
    root = Path(tmp)
    root.chmod(0o755)
    public = root / 'public'
    public.mkdir()
    shutil.copy('public/.htaccess', public)
    shutil.copy('public/404.html', public)
    (public / 'index.html').write_text('SPA INDEX FIXTURE')
    (public / 'assets').mkdir()
    (public / 'assets/check.js').write_text('ASSET FIXTURE')
    (public / 'document.html').write_text('EXISTING HTML FIXTURE')
    with socket.socket() as s:
        s.bind(('127.0.0.1', 0))
        port = s.getsockname()[1]
    modules = ['mpm_event', 'authz_core', 'authz_host', 'unixd', 'dir', 'mime', 'rewrite']
    config = root / 'httpd.conf'
    config.write_text('\n'.join([
        f'ServerRoot "{home}"', f'Listen 127.0.0.1:{port}', 'ServerName localhost',
        f'PidFile "{root}/httpd.pid"', f'ErrorLog "{root}/error.log"',
        *[f'LoadModule {m}_module "{home}/modules/mod_{m}.so"' for m in modules],
        *(['User nobody', 'Group nogroup'] if os.getuid() == 0 else []),
        f'TypesConfig "{home}/conf/mime.types"', 'DirectoryIndex index.html',
        f'DocumentRoot "{public}"', f'<Directory "{public}">',
        'AllowOverride All', 'Require all granted', 'Options -Indexes', '</Directory>',
    ]) + '\n')
    subprocess.run([httpd, '-t', '-f', str(config)], check=True)
    process = subprocess.Popen([httpd, '-X', '-f', str(config)], stdout=subprocess.DEVNULL)

    def request(path, host='localhost', headers=None):
        connection = http.client.HTTPConnection('127.0.0.1', port, timeout=10)
        connection.request('GET', path, headers={'Host': host, **(headers or {})})
        response = connection.getresponse()
        result = response.status, dict(response.getheaders()), response.read().decode()
        connection.close()
        return result

    try:
        for attempt in range(100):
            try:
                request('/')
                break
            except ConnectionRefusedError:
                if process.poll() is not None:
                    raise RuntimeError('Apache exited: ' + (root / 'error.log').read_text())
                time.sleep(0.05)  # local server readiness, not a browser wait
        else:
            raise RuntimeError('Apache did not start')
        for route in manifest['routes']:
            code, _, body = request(route + '?utm_source=test&x=1')
            assert code == 200 and body == 'SPA INDEX FIXTURE', (route, code, body)
        print(f'PASS: {len(manifest["routes"])} real routes return 200 without an internal index redirect')
        for path in ['/unknown', '/comparatifs', '/assets/missing.js', '/missing.pdf']:
            code, _, body = request(path)
            assert code == 404 and 'Cette page est introuvable' in body, (path, code, body)
        print('PASS: unmatched routes and missing assets return real French HTTP 404')
        for path, expected in [('/assets/check.js', 'ASSET FIXTURE'), ('/document.html', 'EXISTING HTML FIXTURE')]:
            code, _, body = request(path)
            assert code == 200 and body == expected, (path, code, body)
        print('PASS: real assets and existing HTML files are preserved')
        canonical = 'https://www.cap-sur-le-monde.com/comparatifs/meilleure-assurance-voyage'
        for host in ['cap-sur-le-monde.com', 'www.cap-sur-le-monde.com']:
            for path in ['/meilleure-assurance-voyage', '/meilleure-assurance-voyage/']:
                code, headers, _ = request(path + '?utm_source=test&x=1', host)
                assert code == 301 and headers['Location'] == canonical + '?utm_source=test&x=1', (host, path, code, headers)
        print('PASS: legacy insurance redirects directly with 301 and preserves query strings')
        for host in ['cap-sur-le-monde.com', 'www.cap-sur-le-monde.com']:
            code, headers, _ = request('/guides/securite?x=1', host)
            assert code == 301 and headers['Location'] == 'https://www.cap-sur-le-monde.com/guides/securite?x=1', (host, code, headers)
        code, _, body = request('/guides/securite', 'www.cap-sur-le-monde.com', {'X-Forwarded-Proto': 'https'})
        assert code == 200 and body == 'SPA INDEX FIXTURE'
        for host in ['preview.lovable.app', 'third-party.example']:
            assert request('/guides/securite', host)[0] == 200
        print('PASS: HTTPS/host normalization has no canonical proxy, preview or third-party loop')
        for path in ['/index.html', '/index.htm']:
            code, headers, _ = request(path + '?x=1')
            assert code == 301 and headers['Location'].endswith('/?x=1'), (path, code, headers)
        code, headers, _ = request('/guides/securite/?x=1')
        assert code == 301 and headers['Location'].endswith('/guides/securite?x=1'), (code, headers)
        print('PASS: explicit index and trailing slash redirects preserve queries')
    finally:
        process.terminate()
        process.wait(timeout=10)