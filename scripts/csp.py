#!/usr/bin/env python3
"""Añade a un index.html la política de seguridad (CSP) con el hash de sus scripts. Uso: csp.py index.html"""
import base64
import hashlib
import re
import sys

archivo = sys.argv[1]
html = open(archivo, encoding="utf-8", newline="").read()
# La carga diferida de estilos usa un onload en línea, que la política bloquea: se carga normal.
html = re.sub(r'''\smedia="print" onload="this\.media='all'"''', "", html)
hashes = [f"'sha256-{base64.b64encode(hashlib.sha256(s.encode()).digest()).decode()}'"
          for attrs, s in re.findall(r"<script\b([^>]*)>(.*?)</script>", html, re.S)
          if "src=" not in attrs and "ld+json" not in attrs]
csp = "; ".join([
    "default-src 'self'", " ".join(["script-src 'self' 'wasm-unsafe-eval'", *hashes]), "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: blob:", "font-src 'self' data:", "connect-src 'self' data: blob:", "media-src 'self' blob:",
    "worker-src 'self' blob:", "frame-src 'self' blob:", "object-src 'none'", "base-uri 'self'", "form-action 'self'"])
extra = f'<meta http-equiv="Content-Security-Policy" content="{csp}">'
html, n = re.subn(r'(<meta charset="?utf-8"?\s*/?>)', lambda m: m[1] + extra, html, count=1, flags=re.I)
assert n == 1, "falta <meta charset>"
open(archivo, "w", encoding="utf-8", newline="").write(html)
