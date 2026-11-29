"""Extract private page drafts. Requires PyMuPDF, Tesseract and the listed models."""
import argparse
import concurrent.futures
import hashlib
import json
import os
import re
from pathlib import Path
import subprocess
import tempfile
import unicodedata

import fitz


def languages(name):
    if 'english' in name or 'sle' in name:
        return 'eng+ori'
    if any(code in name for code in ('hindi', 'sanskrit', 'tlh', 'tls')):
        return 'hin+san+ori+eng'
    return 'ori+eng'


def extract(task):
    pdf, number, root, lang, tessdata = task
    target = root / pdf.stem / f'{number + 1:03}.json'
    if target.exists():
        return
    with fitz.open(pdf) as doc:
        page = doc[number]
        raw = page.get_text(sort=True)
        letters = [c for c in raw if c.isalpha()]
        # Legacy glyph fonts and scanned pages with a digital watermark require OCR.
        has_native_script = any('\u0900' <= c <= '\u097f' or '\u0b00' <= c <= '\u0b7f' for c in letters)
        english_words = re.findall(r'\b(?:the|which|what|equation|answer|following|given|value)\b', raw.lower())
        digital = len(letters) >= 80 and (has_native_script or len(english_words) >= 3)
        if digital:
            result, method = raw, 'embedded text'
        else:
            pix = page.get_pixmap(dpi=155, colorspace=fitz.csGRAY)
            cmd = ['tesseract', 'stdin', 'stdout', '-l', lang, '--dpi', '155']
            if tessdata:
                cmd.extend(['--tessdata-dir', str(tessdata)])
            run = subprocess.run(cmd, input=pix.tobytes('png'), capture_output=True,
                                 env={**os.environ, 'OMP_THREAD_LIMIT': '1'}, check=True)
            result, method = run.stdout.decode(), 'OCR'
        record = {'page': number + 1, 'method': method, 'languages': lang if not digital else None,
                  'status': 'unreviewed', 'text': unicodedata.normalize('NFC', result)}
        target.parent.mkdir(exist_ok=True, parents=True)
        with tempfile.NamedTemporaryFile(dir=target.parent, mode='w', delete=False) as out:
            json.dump(record, out, ensure_ascii=False)
        os.replace(out.name, target)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('input', type=Path)
    parser.add_argument('output', type=Path)
    parser.add_argument('--workers', type=int, default=4)
    parser.add_argument('--tessdata', type=Path)
    args = parser.parse_args()
    tasks = []
    for path in sorted(args.input.glob('*.pdf')):
        digest = hashlib.sha256(path.read_bytes()).hexdigest()
        target = args.output / digest
        with fitz.open(path) as doc:
            for number in range(len(doc)):
                tasks.append((path, number, target, languages(path.name), args.tessdata))
    with concurrent.futures.ProcessPoolExecutor(args.workers) as pool:
        for _ in pool.map(extract, sorted(tasks, key=lambda t: t[1]), chunksize=1):
            pass


if __name__ == '__main__':
    main()
