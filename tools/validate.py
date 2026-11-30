"""Check the public evidence register and prevent unreviewed material entering statistics."""
from collections import Counter
import json
from pathlib import Path
import re
from urllib.parse import urlsplit

DATA = Path(__file__).resolve().parents[1] / 'data'


def read(name):
    return json.loads((DATA / f'{name}.json').read_text(encoding='utf-8'))


def unique(rows, key):
    index = {row[key]: row for row in rows}
    assert len(index) == len(rows), f'Duplicate {key}'
    return index


def web(url):
    return urlsplit(url).scheme in {'https', 'http'} and urlsplit(url).hostname


def main():
    subjects = read('syllabus')['subjects']
    assert set(subjects) == {'FLO', 'SLE', 'MTH', 'GSC', 'SSC', 'TLH', 'TLS'}
    papers = unique(read('papers'), 'id')
    questions = unique(read('questions'), 'id')
    practice = unique(read('practice'), 'id')
    topics = read('topics')
    count = Counter(q['paper'] for q in questions.values())
    for source in papers.values():
        assert web(source['url']), source['id']
        assert set(source['subjects']) <= set(subjects)
        if source.get('sha256'):
            assert web(source['fileUrl'])
            assert sum(source['extraction'].values()) == source['pages'] > 0
            for key in ('sha256', 'pageTextDigest'):
                assert re.fullmatch(r'[0-9a-f]{64}', source[key])
        if source['status'] == 'scan':
            assert source['exam'] in {'annual', 'year-end SA-II'}
            assert source['reviewedItems'] == count[source['id']]
    groups = {}
    for q in questions.values():
        p = papers[q['paper']]
        t = topics[q['topic']]
        assert p['status'] == 'scan' and t['subject'] in p['subjects'], q['id']
        assert 1 <= q['page'] <= p['pages'] and q['marks'] > 0 and q['summary']
        for key in ('exact', 'similar'):
            if q.get(key):
                assert groups.setdefault((key, q[key]), q['topic']) == q['topic']
    used = {q['topic'] for q in questions.values()}
    quiz_subjects = set()
    for p in practice.values():
        assert p['topic'] in used and p['marks'] > 0 and p['prompt'] and p['answer']
        if 'options' in p:
            assert len(set(p['options'])) == len(p['options']) == 4
            assert p['correct'] in range(4)
            quiz_subjects.add(topics[p['topic']]['subject'])
    assert quiz_subjects == set(subjects)
    cells = read('coverage')
    keys = {(c['subject'], c['year']) for c in cells}
    assert len(keys) == len(cells) == 84
    assert keys == {(s, y) for s in subjects for y in range(2015, 2027)}
    for c in cells:
        relevant = {p['id'] for p in papers.values() if c['subject'] in p['subjects'] and c['year'] == p['year']}
        assert set(c['papers']) == relevant
        assert (c['status'] == 'Scan located') == any(papers[i]['status'] == 'scan' for i in relevant)
        assert (c['status'] == 'Regular sitting cancelled') == (c['year'] == 2021)
    assert read('sources')['verifiedQuestionCount'] == len(questions)
    print(f'Validated {len(questions)} reviewed locations, {len(practice)} legacy practice records, {len(cells)} subject/year records.')


if __name__ == '__main__':
    main()
