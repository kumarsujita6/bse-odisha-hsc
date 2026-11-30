"""Validate the public student edition and generate a chapter-level continuation register."""
import argparse
from collections import Counter, defaultdict
from pathlib import Path
import json
import re
import unicodedata
from urllib.parse import urlsplit
from check_content import check as check_worked_answers

ROOT = Path(__file__).resolve().parents[1]
DATA = ROOT / 'data'
TARGET = {'FLO':150, 'SLE':150, 'MTH':200, 'GSC':200, 'SSC':200, 'TLS':100, 'TLH':100}

def read(name):
    return json.loads((DATA / (name + '.json')).read_text(encoding='utf-8'))

def norm(s):
    return ''.join(ch for ch in unicodedata.normalize('NFC', s).casefold() if ch.isalnum() or unicodedata.category(ch).startswith('M'))

def valid_web(url):
    return urlsplit(url).scheme in ('http','https') and bool(urlsplit(url).netloc)

def inspect():
    syllabus, chapters, keywords = read('syllabus'), read('chapters'), read('keywords')
    papers = {p['id']:p for p in read('papers')}
    history = {r['id']:r for r in read('questions')}
    topics = read('topics')
    groups = {k:defaultdict(list) for k in ['exact','similar','topic']}
    for h in history.values():
        for k in groups:
            if h.get(k): groups[k][h[k]].append(h)
    def years(rows):
        return {papers[r['paper']]['year'] for r in rows}
    bank = {}
    assert set(TARGET)==set(syllabus['subjects'])==set(chapters)==set(keywords)==set(read('revision'))
    ids, prompts, linked = set(), set(), set()
    for s in TARGET:
        bank[s] = read('bank/'+s)
        assert len(bank[s])>=TARGET[s], (s,'below the agreed subject target')
        assert set(chapters[s])==set(keywords[s])=={q['chapter'] for q in bank[s]}, (s,'missing chapter coverage')
        for q in bank[s]:
            msg = q['id']
            assert msg not in ids, f'Duplicate ID {msg}'
            ids.add(msg)
            assert q['chapter'] in chapters[s], f'Invalid chapter {msg}'
            assert q['type'] in set('MSLNG RDWCFVAKB'.replace(' ','')) and q['marks'] in {1,2,2.5,3,4,5,10}, msg
            assert q['priority'] in {'very','high','moderate','extra'}, msg
            prompt, ans = q['prompt'].strip(), q['answer'].strip()
            assert len(prompt)>=16 and len(ans)>=12, f'Incomplete {msg}'
            assert norm(prompt) not in prompts, f'Duplicate wording {msg}'
            prompts.add(norm(prompt))
            for text in [prompt,ans]:
                assert not re.search(r'\b(?:TODO|TBD|lorem ipsum|refer to page|questions? (?:related to|based on))\b|�', text, re.I), msg
            assert 'http' not in prompt and 'http' not in ans, msg
            if q['type']=='M':
                assert q['marks']==1 and len(q.get('options',[]))==4, msg
                assert len({' '.join(unicodedata.normalize('NFC',o).casefold().split()) for o in q['options']})==4, msg
                assert all(isinstance(o,str) and o.strip() for o in q['options']),msg
                assert type(q.get('correct')) is int and 0<=q['correct']<4,msg
            else:
                assert 'options' not in q and 'correct' not in q, msg
            for key in ('figure','answerFigure'):
                if q.get(key):assert (DATA/'figures'/(q[key]+'.svg')).is_file(),msg
            refs = q.get('evidence',[])
            assert len(refs)==len(set(refs)),msg
            for ref in refs:
                assert ref in history, f'Broken historical reference {ref}'
                h = history[ref]; p=papers[h['paper']]
                assert p['status']=='scan' and p['exam'] in {'annual','year-end SA-II'},msg
                assert s in p['subjects'] and topics[h['topic']]['subject']==s,msg
                assert 1<=h['page']<=p['pages'] and valid_web(p['fileUrl']),msg
                linked.add(ref)
            ys=years([history[r] for r in refs if counts_for_priority(history[r])])
            if q['priority'] in {'high','very'}:
                assert len(ys)>=2 and chapters[s][q['chapter']]['scope']=='exam',msg
            if q['priority']=='very': assert len(ys)>=3 and max(ys)>=2025,msg
            if q.get('family'): assert all(history[r].get('similar')==q['family'] for r in refs),msg
    assert set(read('mock'))==set(TARGET), 'Missing mock subject'
    for s,b in read('mock').items():
        assert b['minutes']>0
        sections=b['sections']; covered=set(); total_mcq=total_written=0
        for section in sections:
            cs=set(section['chapters']);assert cs<=set(chapters[s]) and not cs & covered
            covered.update(cs)
            pool=[q for q in bank[s] if q['chapter'] in cs and chapters[s][q['chapter']]['scope']=='exam']
            assert sum(q['type']=='M' for q in pool)>=section['mcq']
            total_mcq+=section['mcq']
            written=Counter(q['marks'] for q in pool if q['type']!='M')
            reserved=set()
            for n,m,*restriction in section['written']:
                eligible={q['id'] for q in pool if q['type']!='M' and q['marks']==m}
                if restriction:
                    allowed=set(restriction[0]); assert allowed<=eligible
                    eligible=allowed
                assert not reserved & eligible,(s,section['name'],'overlap')
                reserved.update(eligible)
                assert len(eligible)>=2*n,(s,section['name'],n,m)
                total_written+=n*m
        used=set()
        by_id={q['id']:q for q in bank[s]}
        for section in b.get('fixed',[]):
            assert section['blocks'] and section['name']
            for options in section['blocks']:
                assert 1<=len(options)<=3 and len(set(options))==len(options)
                assert not used.intersection(options)
                used.update(options)
                questions=[by_id[i] for i in options]
                assert all(q['type']!='M' and chapters[s][q['chapter']]['scope']=='exam' for q in questions)
                weights={q['marks'] for q in questions};assert len(weights)==1
                total_written+=weights.pop()
        assert (total_mcq,total_written)==(50,50)
    representatives=[q for subject in bank.values() for q in subject]
    for key, rows in groups['similar'].items():
        if len(years(rows))>=2:
            assert any(q.get('family')==key and {h['id'] for h in rows} <= set(q.get('evidence',[])) for q in representatives), ('Missing specific family or source',key)
    for key, rows in groups['exact'].items():
        if len(years(rows))>=2:
            assert any(q.get('family') and {h['id'] for h in rows} <= set(q.get('evidence',[])) for q in representatives), ('Missing exact family or source',key)
    for topic,rows in groups['topic'].items():
        if len(years(rows))>=2:
            assert any(q.get('topic')==topic for q in representatives), ('Missing concept example',topic)
    for item in history.values():
        for field in ('answerSource','additionalAnswerSource'):
            if item.get(field):assert valid_web(item[field]),item['id']
        if item.get('sameSittingItem'):
            other=history[item['sameSittingItem']]
            assert other['paper']!=item['paper'] and papers[other['paper']]['year']==papers[item['paper']]['year'], item['id']
            assert other['topic']==item['topic'] and other.get('answerKey')==item.get('answerKey'),item['id']
        if item.get('archiveExercise'):
            a=item['archiveExercise']
            assert item.get('curriculumChapter') is None and item['id'] not in linked
            assert a['lang'] in {'or','hi','en','sa'} and a['chapter'] and a['type'] in {'C','G','W'}
            assert a['marks']==item['marks'] and len(a['prompt'])>=20 and len(a['answer'])>=20
            assert norm(a['prompt']) not in prompts and not re.search(r'TODO|TBD|�',a['prompt']+a['answer'])
            prompts.add(norm(a['prompt']))
        if item.get('writtenReview'):
            assert item['writtenReview'] in {'checked','qualified'} and item.get('originalFinding'), item['id']
            assert bool(item.get('keyNote')) == (item['writtenReview']=='qualified'), item['id']
        state=item.get('reviewStatus')
        if state:
            assert state in {'checked','qualified','ungradeable','unresolved'} and item.get('optionReview'),item['id']
            assert bool(item.get('keyNote')) == (state!='checked'),item['id']
            assert (item.get('answerKey') in set('ABCD')) == (state not in {'ungradeable','unresolved'}),item['id']
    check_worked_answers(bank)
    return bank,chapters,papers,history,groups,years,linked

def counts_for_priority(item):
    return (item.get('reviewStatus') or item.get('writtenReview')) not in {'qualified', 'ungradeable', 'unresolved'}

def numbered(hs, p):
    if p.get('writtenBlueprint'):
        expected = {}
        attainable = 0
        for section in p['writtenBlueprint']:
            options = section['numbers']
            assert len(options) == len(set(options)) and not (expected.keys() & set(options)), p['id']
            assert 1 <= section['take'] <= len(options) and section['marks'] > 0, p['id']
            expected.update({n:section['marks'] for n in options})
            attainable += section['take'] * section['marks']
        assert attainable == p['attainableMarks'] and p['durationMinutes'] > 0, p['id']
        seen = {h['number'] for h in hs}
        assert len(seen) == len(hs), p['id']
        for h in hs:
            assert h['number'] in expected and h['marks'] == expected[h['number']], h['id']
        missing = [n for n in expected if n not in seen]
        if missing:
            return f'{len(seen)}/{len(expected)} printed parts indexed. Review ' + ', '.join(missing)
        return f'All {len(seen)} printed parts and alternatives indexed ({attainable} attainable marks)'
    if not p.get('reviewRange'):
        return None
    start, end = p['reviewRange']
    expected = set(range(start, end+1))
    numbers = [int(h['number']) for h in hs]
    assert len(numbers) == len(expected) and set(numbers) == expected, p['id']
    assert all(h['page'] not in p.get('coverPages',[]) for h in hs), p['id']
    return f'All printed items {start} to {end} indexed'

def register():
    bank,chapters,papers,history,groups,years,linked=inspect()
    def stats(qs,s):
        m=sum(q['type']=='M' for q in qs)
        pr=sum(q['priority']!='extra' and chapters[s][q['chapter']]['scope']=='exam' for q in qs)
        scope=set(q['chapter'] for q in qs)
        return [len(qs),TARGET[s],m,len(qs)-m,pr,len(scope),len(chapters[s])]
    table={s:stats(qs,s) for s,qs in bank.items()}
    allqs=[q for qs in bank.values() for q in qs]
    exact=sum(len(years(r))>=2 for r in groups['exact'].values())
    similar=sum(len(years(r))>=2 for r in groups['similar'].values())
    concepts=sum(len(years(r))>=2 for r in groups['topic'].values())
    acquired=[p for p in papers.values() if p.get('sha256')]
    eligible=[p for p in acquired if p['status']=='scan']
    segmentation=read('sources')['segmentation']
    assert segmentation['qualifyingPages']==sum(p['pages'] for p in eligible)
    for p in eligible:
        if p.get('writtenBlueprint') or p.get('reviewRange'):
            numbered([h for h in history.values() if h['paper']==p['id']],p)
    historical_exercises=sum(bool(h.get('archiveExercise')) for h in history.values())
    ndli=[h for h in history.values() if h['paper'].startswith('ndli-')]
    assert all(h['id'] in linked or h.get('archiveExercise') for h in ndli)
    written_reviews=Counter(h.get('writtenReview') for h in history.values())
    reviews=Counter(r.get('reviewStatus') for r in history.values())
    forecast=[q for s,qs in bank.items() for q in qs if q['priority']!='extra' and chapters[s][q['chapter']]['scope']=='exam']
    supported=sum(any(counts_for_priority(history[r]) for r in q.get('evidence',[])) for q in forecast)
    out=['# Student edition coverage and continuation register','',
        'The chapter inventory follows the board’s seven subject pages. Counts measure published questions with model answers. Thinly covered units remain visible in the table. Suggested practice marks are editorial. The marks printed in historical citations belong to the original item.','',
        '| Subject | Answers | Target | MCQ | Written | 2027 selection | Units with items | Listed units |',
        '| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |']
    for s,row in table.items():out.append('| '+' | '.join(map(str,[s,*row]))+' |')
    out+=['| **Total** | '+' | '.join(str(sum(v[i] for v in table.values())) for i in range(7))+' |','',
        f'{len(acquired)} historical-source PDFs were acquired ({sum(p["pages"] for p in acquired)} pages). {len(eligible)} qualifying files contain {sum(p["pages"] for p in eligible)} pages. {len(history)} historical locations have been indexed. {len(linked)} distinct indexed locations have a directly linked student equivalent. The archive also has {historical_exercises} independently worded historical exercises with model answers for material outside the current chapter list. These are excluded from the current bank and the 2027 selection. Source files remain at their publishers.','',
        f'The underlying register contains {exact} cross-year exact group, {similar} specific similar families (including overlap with the exact group), and {concepts} granular topics observed in two or more years. Different sets in one year contribute once. Every cross-year group in this register has an authored representative in the Repetitions view. It includes the sources for every year used.','',
        f'{reviews["checked"]} original MCQs record an independently checked choice with no qualification. {reviews["qualified"]} carry a qualified choice and an explanation, and {reviews["ungradeable"]} have no single defensible choice as printed. {reviews["unresolved"]} source keys remain unresolved. {written_reviews["checked"]} written parts have an independently checked finding and {written_reviews["qualified"]} written parts carry qualifications. Additional earlier locations have varying levels of review. A source annotation does not make an editorial answer an official board key. For revision priority, qualified, unresolved or ungradeable source items supply context only. Of the {len(forecast)} selected exercises, {supported} draw on specific eligible historical evidence and {len(forecast)-supported} are curriculum selections.','',
        '## Remaining historical review','',
        f'The segmentation of {segmentation["qualifyingPages"]} qualifying pages produced {segmentation["candidateBlocks"]:,} candidate blocks. Blocks may span, duplicate or omit printed questions, and cannot be subtracted from location counts. Handwritten ticks are not an answer key. The table distinguishes checked number ranges from partially indexed files. For a partial file, the suggested page is the first interior PDF page without a location. Recheck previously indexed pages and the cover or first page for additional items before calling any booklet complete.','',
        '| File | Pages | Indexed locations | Pages with an indexed location | Verified range or next step |',
        '| --- | ---: | ---: | --- | --- |']
    for p in eligible:
        hs=[h for h in history.values() if h['paper']==p['id']];pp=sorted({h['page'] for h in hs})
        coverage=numbered(hs,p)
        empty=next((i for i in range(2,p['pages']+1) if i not in pp),None)
        task=coverage or (f'Review p. {empty}, then recheck partial pages' if empty else 'Recheck numbered items and page 1')
        out.append('| '+' | '.join(map(str,[p['id'],p['pages'],len(hs),', '.join(map(str,pp)) or 'None',task]))+' |')
    out+=['','The 2024 English Set C objective booklet now has all 50 numbered locations. The 18 newly indexed items on PDF pages 3, 4 and 6 have the original option letter and scan-review note in the machine-readable register. Questions 37 and 38 have context-sensitive tense choices. Each practice equivalent supplies an explicit context. The 2025 English Set A objective booklet also has all 50 numbered locations. All 24 newly indexed stems and choice sets on pages 2, 4, 5 and 6 were read from the scan. Questions 43 and 44 have no valid answer to the printed instruction. Other ambiguous grammar items have individual notes. The separate 2026 Set C Physical Science and Life Science scans now account for all 50 printed MCQs. The cover on each file says Set A. Interior codes and the combined Set C booklet identify the actual set. Misworded, ambiguous or outdated source items carry individual annotations and independent practice versions. The 22 locators in the 2026 Mathematics Set A written booklet have independently worded practice counterparts, including different numerical data or related proof tasks.','',
        f'The 2015 written booklets contain {len(ndli)} printed parts and alternatives. Each has a student exercise with a model answer. The archive indexes exercises by their original printed numbers and gives the selection rules for each section.', '',
        'The 2015 board collection at NDLI adds seven 50-mark written booklets. Four files include dated annual covers. The Odia, Hindi and Sanskrit files begin on the question pages and retain their catalogue attribution. The tables count each printed alternative separately for transcription and enforce the actual choice rules when calculating attainable marks. Ambiguous measurements, sign conventions and differing translations have individual notes. Original wording and scanned booklets remain at the source.', '',
        'Both parts of the 2026 Social Science Set D objective booklet have been checked from the scan. All 50 numbers have student equivalents. Defective printed options, regional context and later factual corrections have individual notes. The 2024 Hindi Set A objective booklet also has 50 cited student equivalents. Number, case, time expressions and tense items with multiple readings carry an annotation. Hindi literary answers were cross-checked against Hindi Saurabh.','',
        'All 150 printed locations in Mathematics 2025 Sets A, B and D have been checked. The file records the original number and page in each set, including re-ordered items used to decipher faint signs and figures. They represent one examination year. The question about an authority for following distance still needs a textbook attribution. The inventory covers questions 1 to 50 in each booklet, while the archive PDFs omit the final printed page after the questions.','',
        'The 2024 Sanskrit Set A objective booklet has 50 checked numbered locations. The literature answers cite specific pages of the prescribed Sanskrit reader. The 2024 and 2025 questions about the basis of life both test air (different option positions). The printed expansion of the hunger compound at 2024 question 36 has no fully correct choice. Questions 33 and 35 offer overlapping case descriptions.', '',
        'The 2024 First Language Odia Set A objective booklet has a complete 50-location index. Its literature and grammar answers were checked with the prescribed books, including a scan of the revised reader for lessons absent from the older government PDF. The text of the bridge-building poem confirms option C (ଫି ଫି) in question 5; the handwritten tick and the earlier practice answer were incorrect. Source pages accompany the independently worded exercises. Questions 39 and 47 are qualified because voice and context affect their interpretation.', '',
        '## Chapter coverage','',
        '| Subject | Chapter or teaching unit | Current items | Board scope |','| --- | --- | ---: | --- |']
    for s,ch in chapters.items():
        c=Counter(q['chapter'] for q in bank[s])
        for k,v in ch.items():out.append(f'| {s} | {v["name"]} | {c[k]} | {v["scope"]} |')
    out+=['','## Continuation priorities','',
        '1. Review still-unindexed printed questions on the qualifying scans. Check complete option sets, diagrams, marks, language, chapter and answer against the source page. Resolve ambiguous questions separately. The archive includes all 84 subject and year combinations. The 2019 Odia catalogue restricts downloading. A publisher also lists seven subjects in a 2019 Android archive. These entries remain leads.',
        '2. All subject minimums have been reached. Use the chapter counts above to identify the next additions. Give priority to lightly covered literature, diagrams, map interpretation and longer written tasks. The question banks still require further independent subject-teacher review.',
        '3. Timed papers are published for all seven subjects. Develop further independent written forms, more language objective items for rotation, and additional diagram and map practice. The seven revision sheets include worked examples and comparisons. Add further chapter-specific revision notes.',
        '4. Keep curriculum-only and reading-only units out of historical claims. Practice-only writing or reading identified by the board stays outside the 2027 selection. Review new evidence before promoting a priority.','',
        '[Official syllabus](https://bseodisha.nic.in/wp-content/uploads/2026/05/ANNUAL-Subject_wise_syllabus_class_X_26_27-2.pdf) · [Pattern](https://bseodisha.ac.in/images12/Pattern%20of%20syllabus_2026.pdf) · [Source archive](COVERAGE.md)']
    return '\n'.join(out)+'\n'

if __name__=='__main__':
    parser=argparse.ArgumentParser();parser.add_argument('--write-register',action='store_true');args=parser.parse_args()
    text=register()
    if args.write_register:(ROOT/'CONTINUATION.md').write_text(text,encoding='utf-8')
    else:assert (ROOT/'CONTINUATION.md').read_text(encoding='utf-8')==text, 'Regenerate CONTINUATION.md'
    print(next(line for line in text.splitlines() if line.startswith('| **Total**')))

