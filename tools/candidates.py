"""Split private page drafts at printed-number candidates and shortlist possible duplicates."""
import argparse
from collections import defaultdict
import hashlib
import json
from pathlib import Path
import re
import unicodedata

DATA = Path(__file__).resolve().parents[1] / 'data'
# OCR can confuse options, running headers and question numbers. All output is private and unreviewed.
NUMBER = re.compile(r'^\s*(\d{1,2})\s*[.)।]\s*(?=\S|$)', re.MULTILINE)
CHOICE = re.compile(r'(?<!\w)\(([A-Da-d])\)\s*[.:]?\s*')
TAIL = re.compile(r'(?im)^.*(?:odishaboard\.com|odiaportal\.in|space for rough work|turn over|continued\s*\)).*$')


def normalize(value):
    value = unicodedata.normalize('NFC', value).casefold()
    return ' '.join(value.split())


def segment(text):
    hits = [m for m in NUMBER.finditer(text) if 1 <= int(m[1]) <= 100]
    for i, match in enumerate(hits):
        end = hits[i + 1].start() if i + 1 < len(hits) else len(text)
        draft = TAIL.sub('', text[match.end():end]).strip()
        if sum(c.isalpha() for c in draft) < 10:
            continue
        opts = list(CHOICE.finditer(draft))
        ordered = ''.join(m[1].lower() for m in opts) == 'abcd'
        stem = draft[:opts[0].start()].strip() if opts else draft
        yield int(match[1]), draft, stem, ordered


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('drafts', type=Path)
    parser.add_argument('output', type=Path)
    args = parser.parse_args()
    args.output.mkdir(parents=True, exist_ok=True)
    papers = json.loads((DATA / 'papers.json').read_text())
    groups = defaultdict(list)
    total = 0
    with (args.output / 'question-candidates.jsonl').open('w', encoding='utf-8') as dest:
        for p in papers:
            if p['status'] != 'scan':
                continue
            for page in range(1, p['pages'] + 1):
                path = args.drafts / p['sha256'] / p['id'] / f'{page:03}.json'
                for number, draft, stem, ordered in segment(json.loads(path.read_text())['text']):
                    loc = {'paper': p['id'], 'year': p['year'], 'page': page, 'numberCandidate': number}
                    data = dict(loc, subjects=p['subjects'], status='unreviewed', text=draft,
                                fourOrderedOptionMarkers=ordered, scan=p['fileUrl']+f'#page={page}')
                    dest.write(json.dumps(data, ensure_ascii=False)+'\n')
                    total += 1
                    if ordered and len(stem) >= 20:
                        digest = hashlib.sha256(normalize(draft).encode()).hexdigest()
                        groups[(tuple(p['subjects']), digest)].append(loc)
    with (args.output / 'exact-candidates.jsonl').open('w', encoding='utf-8') as dest:
        for (subjects, digest), locations in groups.items():
            years = sorted({l['year'] for l in locations})
            if len(years) > 1:
                dest.write(json.dumps(dict(subjects=subjects, digest=digest, candidateYears=years,
                                           locations=locations, status='requires scan comparison'))+'\n')
    print(f'{total} unreviewed text blocks. Unnumbered text and continuing questions remain in the page register.')


if __name__ == '__main__':
    main()
