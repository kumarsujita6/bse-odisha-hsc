"""Recover the acquired PDFs into a private local folder and verify their hashes."""
import argparse
import hashlib
import json
from pathlib import Path
import tempfile
import urllib.request


def download(record, folder):
    target = folder / (record['id'] + '.pdf')
    expected = record['sha256']
    if target.exists():
        with target.open('rb') as current:
            if hashlib.file_digest(current, 'sha256').hexdigest() == expected:
                return
    headers = {'User-Agent': 'Mozilla/5.0 (HSC study archive)'}
    if record.get('viewer'):
        headers['Referer'] = record['viewer']
    request = urllib.request.Request(record['fileUrl'], headers=headers)
    with urllib.request.urlopen(request, timeout=60) as response, tempfile.NamedTemporaryFile(dir=folder, delete=False) as out:
        temp = Path(out.name)
        try:
            digest = hashlib.sha256()
            while chunk := response.read(262144):
                out.write(chunk)
                digest.update(chunk)
            if digest.hexdigest() != expected:
                raise ValueError('Publisher bytes differ from the recorded PDF')
            out.close()
            temp.replace(target)
        finally:
            temp.unlink(missing_ok=True)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('folder', type=Path)
    parser.add_argument('--all-acquired', action='store_true', help='Include files excluded from statistics')
    args = parser.parse_args()
    args.folder.mkdir(parents=True, exist_ok=True)
    records = json.loads((Path(__file__).resolve().parents[1] / 'data/papers.json').read_text())
    failed = []
    for record in records:
        if 'sha256' not in record or not (args.all_acquired or record['status'] == 'scan'):
            continue
        try:
            download(record, args.folder)
        except (OSError, ValueError) as err:
            failed.append(record['id'])
            print(record['id'], err)
    if failed:
        raise SystemExit(f'{len(failed)} file(s) require another source or a retry.')


if __name__ == '__main__':
    main()
