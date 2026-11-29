// The site is served from a repository subpath on GitHub Pages.
const byId = id => document.getElementById(id);
const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const href = (url, label) => '<a href="'+esc(url)+'" target="_blank" rel="noopener noreferrer">'+esc(label)+'</a>';
const distinct = values => [...new Set(values)];
const normalize = value => String(value).normalize('NFC').toLocaleLowerCase().trim();
const group = (items, key) => {
  const result = new Map();
  for (const item of items) {
    const value = key(item);
    if (!result.has(value)) result.set(value, []);
    result.get(value).push(item);
  }
  return result;
};
const optionList = (id, values, label) => {
  const node = byId(id), old = node.value;
  node.replaceChildren(new Option(label,''));
  for (const value of values) node.add(new Option(value,value));
  if ([...node.options].some(o => o.value === old)) node.value = old;
};
const views = {
  practice:['୨୦୨୭ ଅଭ୍ୟାସ ପ୍ରଶ୍ନ','Original 2027 practice with model answers, ordered by the number of distinct reviewed years for the topic. Each item cites the evidence. Practice marks are suggested.'],
  history:['ପୂର୍ବବର୍ଷ ପ୍ରଶ୍ନ ବ୍ୟାଙ୍କ','Scan-checked question descriptions. Open the PDF at the cited page to see the exact wording, diagrams and options.'],
  priorities:['ପୁନରାବୃତ୍ତିର ଅଗ୍ରାଧିକାର','Topics are ranked by distinct years found in the reviewed selection. Coverage varies across subjects. These are observed minimums, not exam probabilities.'],
  quiz:['ବହୁବିକଳ୍ପୀ ପରୀକ୍ଷା','Answer the original practice MCQs, then submit to see your score, explanations and sources.'],
  archive:['ପ୍ରଶ୍ନପତ୍ର ଓ ଉତ୍ସ','Every subject and year from 2015 to 2026 has a record. Expand a row for available sets, missing scans, exclusions and syllabus links.']
};
let view = 'practice', limit = 15, printing = false;
let subjects, syllabus, papers, paperById, questions, practice, topics, coverage, catalogues, registry;
let quizItems = [], submitted = false;
const responses = new Map();
const topicInfo = item => topics[item.topic];
const subjectName = code => subjects[code].name+' / '+subjects[code].english;
const paperFor = q => paperById.get(q.paper);
const yearOf = q => paperFor(q).year;
const yearsOf = items => distinct(items.map(yearOf)).sort((a,b) => a-b);
const eligible = p => p.status === 'scan' && ['annual','year-end SA-II'].includes(p.exam);
const syllabusLink = s => href(syllabus.url+'#page='+subjects[s].page,'BSE syllabus p. '+subjects[s].page);
const evidence = item => questions.filter(q => q.topic === item.topic);
function ref(q) {
  const p = paperFor(q);
  const label = p.year+' · '+(p.exam === 'year-end SA-II'?'SA-II · ':'')+'Set '+p.set+' · Part '+p.part+' · PDF p. '+q.page+' · Q'+q.number;
  return href(p.fileUrl+'#page='+q.page, label);
}
function citations(list) {
  return '<div class="sources">'+list.map(ref).join(' ')+'</div>';
}
function match(item, refs) {
  const t = topicInfo(item), text = normalize(byId('search').value);
  return (!byId('subject').value || t.subject === byId('subject').value)
    && (!byId('chapter').value || t.chapter === byId('chapter').value)
    && (!byId('year').value || refs.some(q => yearOf(q) === Number(byId('year').value)))
    && (!byId('marks').value || item.marks === Number(byId('marks').value))
    && (!text || normalize([t.chapter,t.topic,t.subject,subjectName(t.subject),item.summary,item.prompt,item.answer,...(item.options || []),...yearsOf(refs)].join(' ')).includes(text));
}
function meta(item) {
  const t = topicInfo(item);
  return '<div class="meta"><span class="tag">'+esc(t.subject)+'</span><span>'+esc(t.chapter)+'</span><span>'+item.marks+' mark'+(item.marks===1?'':'s')+'</span></div>';
}
function detail(title, content, opened=false) {
  return '<details'+(opened || printing?' open':'')+'><summary>'+esc(title)+'</summary>'+content+'</details>';
}
function entry(item, historical) {
  const t = topicInfo(item), refs = historical ? [item] : evidence(item);
  const choices = item.options ? '<ol type="A" class="bank-options">'+item.options.map(o=>'<li>'+esc(o)+'</li>').join('')+'</ol>' : '';
  return '<article class="card" lang="'+subjects[t.subject].lang+'">'+meta(item)+'<h3>'+esc(historical?item.summary:item.prompt)+'</h3>'+choices
    +(item.answer?detail('ଆଦର୍ଶ ଉତ୍ତର / Model answer','<p>'+esc(item.answer)+'</p>'):'')
    +(historical?citations(refs):detail('ପ୍ରମାଣ / Evidence · '+yearsOf(refs).length+' distinct exam year'+(yearsOf(refs).length===1?'':'s')+' · '+yearsOf(refs).join(', '),citations(refs)))
    +'<div class="sources">'+syllabusLink(t.subject)+'</div></article>';
}
function renderBank(historical) {
  const list = (historical?questions:practice).filter(i=>match(i,historical?[i]:evidence(i)));
  if(historical) list.sort((a,b)=>yearOf(b)-yearOf(a));
  else list.sort((a,b)=>yearsOf(evidence(b)).length-yearsOf(evidence(a)).length);
  const shown = printing?list:list.slice(0,limit);
  byId('status').textContent = shown.length+' of '+list.length+(historical?' historical entries':' practice questions');
  byId('more').hidden = shown.length===list.length;
  byId('results').innerHTML = shown.map(i=>entry(i,historical)).join('') || empty();
}
function empty() {return '<p class="empty">No reviewed items match these filters. Try another chapter or clear the filters.</p>';}
function rankCard(label,items) {
  const yrs=yearsOf(items), t=topicInfo(items[0]);
  const subjectYears=yearsOf(questions.filter(q=>topicInfo(q).subject===t.subject));
  return '<article class="card"><div class="meta"><span class="tag">'+esc(t.subject)+'</span>'+esc(t.chapter)+'</div><h3>'+esc(label)+'</h3><p><b>'+yrs.length+' distinct year'+(yrs.length===1?'':'s')+'</b> · '+yrs.join(', ')+'</p>'
    +'<p class="sources">Reviewed entries for this subject cover '+subjectYears.length+' distinct years in the full index.</p>'
    +detail('Source locations ('+items.length+')',citations(items))+'</article>';
}
function priorities() {
  const list=questions.filter(q=>match(q,[q]));
  const byYears=(a,b)=>yearsOf(b).length-yearsOf(a).length || a[0].topic.localeCompare(b[0].topic);
  const ranked=[...group(list,q=>q.topic).values()].sort(byYears);
  const matches=(key,excludeExact=false)=>[...group(list.filter(q=>q[key]),q=>q[key]).values()]
    .filter(g=>yearsOf(g).length>1 && (!excludeExact || !(g[0].exact && g.every(q=>q.exact===g[0].exact)))).sort(byYears);
  const exact=matches('exact'), similar=matches('similar',true);
  const section=(label,groups)=>'<h3 class="group">'+label+'</h3>'+(groups.map(g=>rankCard(g[0].summary,g)).join('')||'<p>No cross-year match established in this selection.</p>');
  byId('status').textContent=ranked.length+' topics in this selection. Each year counts once across all sets, translations and alternatives.';
  const visible=printing?ranked:ranked.slice(0,limit);
  byId('more').hidden=visible.length===ranked.length;
  byId('results').innerHTML=section('Exact repeats across years',exact)+section('Similar questions across years',similar)
    +'<h3 class="group">Topic frequency</h3>'+visible.map(g=>rankCard(topicInfo(g[0]).topic,g)).join('');
}
function archive() {
  const s=byId('subject').value,y=Number(byId('year').value),term=normalize(byId('search').value);
  const list=coverage.filter(c=>(!s || s===c.subject) && (!y || y===c.year)
    && normalize([c.year,subjectName(c.subject),c.subject,c.status,c.note,...c.papers].join(' ')).includes(term))
    .sort((a,b)=>b.year-a.year);
  byId('status').textContent=list.length+' subject and year records';
  const paperItem=id=>{
    const p=paperById.get(id);
    return '<li><b>'+esc(p.id)+'</b> · '+esc(p.exam)+(p.part?' · Part '+p.part:'')+(p.set?' · Set '+p.set:'')
      +' · '+href(p.url,'Source')+(p.fileUrl && p.pages?' · '+href(p.fileUrl,'PDF'):'')
      +(p.pages?' · '+p.pages+' PDF pages':'')+(p.status==='scan'?' · '+p.reviewedItems+' indexed question locations':'')
      +(p.note?'<br>'+esc(p.note):'')+'</li>';
  };
  byId('results').innerHTML=list.map(c=>'<details class="archive-row"'+(printing?' open':'')+'><summary><span>'+c.year+' · '+esc(subjectName(c.subject))+'</span><span class="tag">'+esc(c.status)+'</span></summary><p>'+esc(c.note)+'</p>'
    +(c.notice?href(c.notice,'Board notice'):'')+(c.papers.length?'<ul class="parts">'+c.papers.map(paperItem).join('')+'</ul>':'')+syllabusLink(c.subject)+'</details>').join('')||'<p>No archive records match.</p>';
}
function drawQuiz() {
  byId('status').textContent=quizItems.length+' questions in this test';
  const list=quizItems.map((q,i)=>{
    const t=topicInfo(q), selected=responses.get(q.id);
    return '<fieldset lang="'+subjects[t.subject].lang+'"><legend>'+esc(t.subject)+' · '+(i+1)+'</legend><h3>'+esc(q.prompt)+'</h3>'
      +q.options.map((v,j)=>'<label class="choice"><input type="radio" name="'+q.id+'" value="'+j+'"'+(selected===j?' checked':'')+(submitted?' disabled':'')+'>'+esc(v)+'</label>').join('')
      +(submitted?'<p class="quiz-result">'+(selected===q.correct?'Correct':selected===undefined?'Unanswered':'Incorrect')+' · '+esc(q.options[q.correct])+'</p><p>'+esc(q.answer)+'</p>'+citations(evidence(q)):'')+'</fieldset>';
  }).join('');
  const score=quizItems.filter(q=>responses.get(q.id)===q.correct).length;
  byId('results').innerHTML=list?(submitted?'<p role="status"><b>Score '+score+' / '+quizItems.length+'</b></p>':'')+list+'<div class="quiz-controls"><button id="grade">'+(submitted?'Try again':'Check answers')+'</button></div>':empty();
}
function render() {
  byId('title').textContent=views[view][0];byId('intro').textContent=views[view][1];
  byId('year-label').textContent=['practice','quiz'].includes(view)?'Evidence year':'ପରୀକ୍ଷା ବର୍ଷ / Year';
  byId('more').hidden=true;byId('print').hidden=view==='quiz';byId('chapter-box').hidden=view==='archive';byId('marks-box').hidden=view==='archive';
  for(const b of document.querySelectorAll('[data-view]')) b.setAttribute('aria-pressed',String(b.dataset.view===view));
  if(view==='archive')archive();
  else if(view==='priorities')priorities();
  else if(view==='quiz'){quizItems=practice.filter(q=>q.options && match(q,evidence(q)));drawQuiz();}
  else renderBank(view==='history');
}
function resetPage() {limit=15;responses.clear();submitted=false;render();}
function chapters() {
  const chosen=byId('subject').value;
  optionList('chapter',distinct(Object.values(topics).filter(t=>!chosen||t.subject===chosen).map(t=>t.chapter)).sort(),'All chapters');
}
async function start() {
  const names=['syllabus','papers','questions','practice','topics','coverage','catalogues','sources'];
  const data=await Promise.all(names.map(async n=>{
    const response=await fetch('./data/'+n+'.json');if(!response.ok)throw Error(n);return response.json();
  }));
  [syllabus,papers,questions,practice,topics,coverage,catalogues,registry]=data;
  subjects=syllabus.subjects;paperById=new Map(papers.map(p=>[p.id,p]));
  questions=questions.filter(q=>eligible(paperFor(q)));
  Object.keys(subjects).forEach(k=>byId('subject').add(new Option(subjectName(k),k)));
  chapters();optionList('year',distinct(coverage.map(c=>c.year)).sort((a,b)=>b-a),'All years');
  optionList('marks',distinct([...questions,...practice].map(i=>i.marks)).sort((a,b)=>a-b),'All marks');
  const downloaded=papers.filter(p=>p.sha256),pages=downloaded.reduce((n,p)=>n+p.pages,0);
  byId('method-body').innerHTML='<p>'+questions.length+' indexed question locations and '+practice.length+' original practice questions. '+downloaded.length+' downloaded files, including excluded material, contain '+pages+' PDF pages. Page extraction is complete for these files. Question-level checking is partial.</p>'
    +'<p>Exact matches retain the same words, values and ordered MCQ choices after case, whitespace and layout normalization. Similar matches test the same specific fact or operation. Topic counts can include different tasks from the same chapter. The 2022 and 2023 year-end SA-II papers are labelled separately. Handwritten ticks on scans are not an official key.</p>'
    +'<p>Practice marks are editorial. Historical marks are read from the paper. Links use PDF page numbers, which may differ from the booklet numbering. Published descriptions and worked answers are editorial. The source publishers host the scans.</p>'
    +'<p>'+href(syllabus.url,'Official 2026–27 HSC syllabus')+' · '+href('./COVERAGE.md','Coverage register')+' · '+href('./data/papers.json','Download and OCR manifest')+'</p>'
    +detail('Research sources','<ul>'+registry.sources.map(s=>'<li>'+href(s.url,s.type)+'</li>').join('')+'</ul>')
    +detail('Other paper catalogue listings ('+catalogues.length+')','<ul>'+catalogues.map(c=>'<li>'+href(c.url,c.year+' '+c.title)+'</li>').join('')+'</ul>');
  byId('tabs').addEventListener('click',e=>{const b=e.target.closest('[data-view]');if(b){view=b.dataset.view;resetPage();}});
  byId('subject').onchange=()=>{byId('chapter').value='';chapters();resetPage();};
  for (const id of ['year','marks','chapter']) byId(id).onchange=resetPage;
  byId('search').oninput=resetPage;
  byId('clear').onclick=()=>{for(const id of ['subject','year','marks','chapter','search'])byId(id).value='';chapters();resetPage();};
  byId('more').onclick=()=>{limit+=30;render();};
  byId('results').addEventListener('change',e=>{if(e.target.type==='radio')responses.set(e.target.name,Number(e.target.value));});
  byId('results').addEventListener('click',e=>{if(e.target.id==='grade'){if(submitted)responses.clear();submitted=!submitted;drawQuiz();byId('panel').scrollIntoView();}});
  byId('print').onclick=()=>window.print();
  window.addEventListener('beforeprint',()=>{printing=true;render();});
  window.addEventListener('afterprint',()=>{printing=false;render();});
  render();
}
start().catch(()=>{byId('status').textContent='The study records could not be loaded. Reload this page, or open the coverage register.';byId('results').innerHTML='<a href="./COVERAGE.md">Coverage register</a>';});
