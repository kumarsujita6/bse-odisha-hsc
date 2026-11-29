"""Build a private page-by-page review register from actual extraction results."""
import argparse
import csv
import hashlib
from collections import defaultdict
import json
from pathlib import Path

DATA = Path(__file__).resolve().parents[1] / 'data'


def load(path):
    return json.loads(path.read_text(encoding='utf-8'))


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('drafts', type=Path, help='Directory produced by extract.py')
    parser.add_argument('output', type=Path, help='Private output CSV')
    args = parser.parse_args()
    located = defaultdict(list)
    for item in load(DATA / 'questions.json'):
        located[item['paper'], item['page']].append(item['number'])
    rows = []
    for paper in load(DATA / 'papers.json'):
        if paper['status'] != 'scan':
            continue
        digest = hashlib.sha256()
        for page in range(1, paper['pages'] + 1):
            path = args.drafts / paper['sha256'] / paper['id'] / f'{page:03}.json'
            item = load(path)
            assert item['page'] == page
            digest.update(hashlib.sha256(item['text'].encode()).digest())
            rows.append([paper['id'], '+'.join(paper['subjects']), paper['year'], paper['exam'],
                         paper['set'], paper['part'], page, paper['fileUrl'] + f'#page={page}',
                         ', '.join(located[paper['id'], page]), item['method'], item['text']])
        if digest.hexdigest() != paper['pageTextDigest']:
            print(f"{paper['id']}: extraction differs from the archived text digest. Check tool/model versions.")
    args.output.parent.mkdir(parents=True, exist_ok=True)
    with args.output.open('w', encoding='utf-8-sig', newline='') as dest:
        writer = csv.writer(dest)
        writer.writerow(['paper', 'subjects', 'year', 'exam', 'set', 'part', 'PDF page', 'scan URL',
                         'already indexed question numbers', 'extraction method', 'private text draft'])
        writer.writerows(rows)
    print(f'Wrote {len(rows)} source pages. A page with indexed numbers can still contain unchecked material.')


if __name__ == '__main__':
    main()
