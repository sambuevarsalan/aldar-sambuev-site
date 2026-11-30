#!/usr/bin/env python3
"""Small, repository-local release checks. No third-party Python dependencies."""
import argparse
import hashlib
from html.parser import HTMLParser
import json
from pathlib import Path, PurePosixPath
import re
import subprocess
from urllib.parse import unquote, urlsplit

BASELINE = ('AGENTS.md', 'scripts/check_site.py', '.github/workflows/site-checks.yml')
SECRET = re.compile(rb'-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----|(?:gh[pousr]_[A-Za-z0-9]{36,}|github_pat_[A-Za-z0-9_]{40,})|AKIA[A-Z0-9]{16}')
PRIVATE_PATH = re.compile(r'(^|/)(?:\.env(?:\..*)?|\.aws|\.ssh|node_modules|media-experiments|legal|source|private)(/|$)|\.(?:pem|key|p12)$', re.I)


def git(*args):
    return subprocess.check_output(['git', *args], stderr=subprocess.PIPE)


class References(HTMLParser):
    def __init__(self):
        super().__init__()
        self.refs = []
        self.audio = []

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if tag == 'audio':
            self.audio.append(attrs)
        for key in ('src', 'href', 'poster'):
            if attrs.get(key):
                self.refs.append(attrs[key])
        for part in attrs.get('srcset', '').split(','):
            if part.strip():
                self.refs.append(part.strip().split()[0])


def check(args):
    if args.staged:
        read = lambda path: git('show', ':' + path)
        changed = git('diff', '--no-renames', '--cached', '--name-only', '-z').decode().strip('\0').split('\0')
        deleted = git('diff', '--no-renames', '--cached', '--name-only', '--diff-filter=D', '-z')
        git('diff', '--no-renames', '--cached', '--check')
    else:
        if not args.base or not args.head:
            raise ValueError('Provide --staged or both --base and --head')
        base = git('rev-parse', '--verify', args.base + '^{commit}').decode().strip()
        head = git('rev-parse', '--verify', args.head + '^{commit}').decode().strip()
        read = lambda path: git('show', head + ':' + path)
        changed = git('diff', '--no-renames', '--name-only', '-z', base + '...' + head).decode().strip('\0').split('\0')
        deleted = git('diff', '--no-renames', '--name-only', '--diff-filter=D', '-z', base + '...' + head)
        git('diff', '--no-renames', '--check', base + '...' + head)
    changed = [p for p in changed if p]
    if deleted:
        raise ValueError('This release does not authorize file deletion')
    brief = read(args.brief).decode()
    match = re.search(r'```json\n(.*?)\n```', brief, re.S)
    if not match:
        raise ValueError('Missing exact-path release manifest')
    manifest = json.loads(match.group(1))
    allowed = manifest['allowed_paths']
    read_only = manifest.get('read_only_paths', [])
    if not allowed or len(allowed) > 25 or len(allowed) != len(set(allowed)):
        raise ValueError('Invalid or overbroad allowed paths')
    if set(allowed) & set(read_only):
        raise ValueError('Read-only and mutable paths must be disjoint')
    for path in allowed + read_only:
        if PurePosixPath(path).is_absolute() or '..' in PurePosixPath(path).parts or '*' in path:
            raise ValueError('Only exact repository-relative paths are allowed')
    if args.brief not in allowed:
        raise ValueError('Release brief must be in scope')
    for path in BASELINE:
        read(path)
    for path in changed:
        if path not in allowed:
            raise ValueError('Out of scope: ' + path)
        if PRIVATE_PATH.search(path):
            raise ValueError('Private/source path: ' + path)
        content = read(path)
        if SECRET.search(content):
            raise ValueError('Credential-like content: ' + path)
        if len(content) > 5_000_000:
            raise ValueError('Unexpectedly large release file: ' + path)
    html = References()
    html.feed(read('index.html').decode())
    for ref in html.refs:
        url = urlsplit(ref)
        if url.scheme or url.netloc or not url.path:
            continue
        path = unquote(url.path).lstrip('/')
        if '..' in PurePosixPath(path).parts:
            raise ValueError('Unsafe local resource: ' + path)
        read(path)
    if len(html.audio) != 1 or 'autoplay' in html.audio[0] or 'loop' in html.audio[0]:
        raise ValueError('Music must use one explicitly controlled audio element')
    if html.audio[0].get('src') != 'assets/hero-music-intro.m4a':
        raise ValueError('Unexpected music selection')
    if 'assets/hero-music-intro.m4a' not in manifest['asset_sha256']:
        raise ValueError('Missing selected audio pin')
    for path, expected in manifest['asset_sha256'].items():
        if path not in allowed + read_only or hashlib.sha256(read(path)).hexdigest() != expected:
            raise ValueError('Selected audio digest mismatch: ' + path)
    result = subprocess.run(['node', '--check'], input=read('site.js'), capture_output=True)
    if result.returncode:
        raise ValueError('JavaScript syntax: ' + result.stderr.decode())
    print('Site checks: PASS (baseline, exact scope, sensitive content, whitespace, local references, audio integrity, JavaScript)')
    print('Candidate paths: ' + ', '.join(changed))


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--staged', action='store_true')
    parser.add_argument('--base')
    parser.add_argument('--head')
    parser.add_argument('--brief', required=True)
    try:
        check(parser.parse_args())
    except (ValueError, KeyError, subprocess.CalledProcessError, OSError) as error:
        raise SystemExit('Site checks: BLOCK: ' + str(error))
