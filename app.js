'use strict';
const $ = s => document.querySelector(s);
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const names = {
 home:['ମୂଳପୃଷ୍ଠା','Home'], subjects:['ବିଷୟ ଅନୁସାରେ ପ୍ରସ୍ତୁତି','Subjects'], bank:['ଅଧ୍ୟାୟ ପ୍ରଶ୍ନୋତ୍ତର','Chapter bank'],
 history:['ପୂର୍ବବର୍ଷର ପ୍ରଶ୍ନ ଅଭ୍ୟାସ','Previous years'], repeats:['ବାରମ୍ବାର ଆସିଥିବା ପ୍ରଶ୍ନ','Repetitions'],
 probable:['୨୦୨୭ ବାର୍ଷିକ ପରୀକ୍ଷା ପାଇଁ ସମ୍ଭାବ୍ୟ ଗୁରୁତ୍ୱପୂର୍ଣ୍ଣ ପ୍ରଶ୍ନୋତ୍ତର','2027 probable questions'],
 quiz:['ବହୁବିକଳ୍ପୀୟ ପରୀକ୍ଷା','MCQ tests'],mock:['ପୂର୍ଣ୍ଣାଙ୍ଗ ଅଭ୍ୟାସ ପରୀକ୍ଷା','Timed mock'],sheets:['ସୂତ୍ର ଓ ପୁନରାବୃତ୍ତି ପତ୍ର','Revision sheets'],archive:['ମୂଳ ପ୍ରଶ୍ନପତ୍ର ସଂଗ୍ରହ','Paper archive']
};
const types={M:'ବହୁବିକଳ୍ପୀୟ · MCQ',S:'ସଂକ୍ଷିପ୍ତ ଉତ୍ତର',L:'ଦୀର୍ଘ ଉତ୍ତର',N:'ଗଣନା ଓ ସମାଧାନ',G:'ବ୍ୟାକରଣ ଓ ଅନୁବାଦ',R:'କାରଣ ଓ ପ୍ରମାଣ',D:'ଚିତ୍ର ଓ ଅଙ୍କନ',W:'ଲିଖନ',C:'ପାଠବୋଧ',F:'ଶୂନ୍ୟସ୍ଥାନ',V:'ଅତି ସଂକ୍ଷିପ୍ତ',A:'ପ୍ରୟୋଗ',K:'ସଂଜ୍ଞା',B:'ତୁଳନା'};
const priorities={very:'ସର୍ବାଧିକ · Very High Priority', high:'ଉଚ୍ଚ · High Priority',moderate:'ମଧ୍ୟମ · Moderate Priority',extra:'ଅତିରିକ୍ତ ଅଭ୍ୟାସ · Additional Practice'};
const category={exact:'ଅବିକଳ ପୁନରାବୃତ୍ତି · Exact',similar:'ସମାନ ଦକ୍ଷତା · Similar',concept:'ପୁନରାବୃତ୍ତ ଧାରଣା · Concept'};
const hints={home:'',subjects:'ଏକ ବିଷୟ ବାଛି ଅଧ୍ୟାୟ ଖୋଲନ୍ତୁ। ପଢ଼ା ସରିଲେ ଅଧ୍ୟାୟଟିକୁ ଚିହ୍ନିତ କରନ୍ତୁ।',bank:'ନିଜେ ସମାଧାନ କରନ୍ତୁ। ତା’ପରେ ଆଦର୍ଶ ଉତ୍ତର ସହ ମେଳାନ୍ତୁ।',history:'ଏଗୁଡ଼ିକ ସ୍କାନ୍‌ରେ ଯାଞ୍ଚ ହୋଇଥିବା ସ୍ଥାନ ସହ ଯୋଡ଼ା ସ୍ୱରଚିତ ଅଭ୍ୟାସ। ମୂଳ ପ୍ରଶ୍ନର ଶବ୍ଦ, ଉଦାହରଣ ଓ ବିକଳ୍ପ ଭିନ୍ନ ହୋଇପାରେ।',repeats:'ମୂଳ ପତ୍ରରେ ମିଳିଥିବା ମେଳର ଶ୍ରେଣୀ ଦେଖନ୍ତୁ। ଏକ ବର୍ଷର ବହୁ ସେଟ୍ ପାଇଁ ଗଣନା ଥରେ ହୁଏ। ପ୍ରତ୍ୟେକ କାର୍ଡରେ ସ୍ୱରଚିତ ଅଭ୍ୟାସ ଅଛି।',probable:'ଏଗୁଡ଼ିକ ପୁନରାବୃତ୍ତି ପାଇଁ ବଛା ପ୍ରଶ୍ନୋତ୍ତର। ପୂର୍ବ ପତ୍ରରେ ଆଧାର ଥିଲେ ବର୍ଷ ଓ ପୃଷ୍ଠା ଦିଆଯାଇଛି। ଅନ୍ୟ ଚୟନ ପାଠ୍ୟକ୍ରମ ଆଧାରିତ।',quiz:'ବିଷୟ ବା ଅଧ୍ୟାୟ ବାଛି ଏକ ନୂଆ ସେଟ୍ ଆରମ୍ଭ କରନ୍ତୁ। ପ୍ରତି ଉତ୍ତର ପରେ କାରଣ ପଢ଼ିପାରିବେ।',mock:'ବୋର୍ଡର ଅଙ୍କ ବଣ୍ଟନ ଅନୁସାରେ ସ୍ୱରଚିତ ପ୍ରଶ୍ନପତ୍ର। ସମୟ ଶେଷରେ MCQ ଫଳ ଓ ଲିଖିତ ଉତ୍ତର ମେଳାଇବାର ସୁଯୋଗ ମିଳିବ।',sheets:'ବିଷୟ ବାଛି ସୂତ୍ର, ନିୟମ ଓ ପ୍ରୟୋଗ ପୁଣି ପଢ଼ନ୍ତୁ।',archive:'୨୦୧୫ରୁ ୨୦୨୬ ପର୍ଯ୍ୟନ୍ତ ପ୍ରତ୍ୟେକ ବିଷୟ ଓ ବର୍ଷର ଖୋଜ ଫଳ। ସ୍କାନ୍‌ରେ ଯାଞ୍ଚ ବାକି ଥିଲେ ତାହା ଗଣନାରେ ମିଶେନାହିଁ।'};
const scopeLabel={reading:'ପଠନ ପାଇଁ ମାତ୍ର · ପରୀକ୍ଷାରେ ପ୍ରଶ୍ନ ନାହିଁ',practice:'କେବଳ ଅଭ୍ୟାସ ପାଇଁ'};
const labels={'Scan located':'ସ୍କାନ୍ ମିଳିଛି','Missing':'ପତ୍ର ମିଳିନାହିଁ','Source lead only':'ସୂତ୍ର ମିଳିଛି, ସ୍କାନ୍ ଯାଞ୍ଚ ବାକି','Regular sitting cancelled':'ନିୟମିତ ପରୀକ୍ଷା ବାତିଲ','Year or original unconfirmed':'ପରୀକ୍ଷାର ପରିଚୟ ଅନିଶ୍ଚିତ'};
const patternURL='https://bseodisha.ac.in/images12/Pattern%20of%20syllabus_2026.pdf';
const books='https://sme.odisha.gov.in/or/text-books-for-class-x';
const subpages={FLO:1,SLE:2,TLH:6,TLS:5,MTH:8,GSC:9,SSC:10};
const limits={FLO:150,SLE:150,MTH:200,GSC:200,SSC:200,TLS:100,TLH:100};
const storeKey='hsc27-study-v2';
function stored(key,fallback){try{return JSON.parse(localStorage.getItem(key))??fallback;}catch{return fallback;}}
const progress=stored(storeKey,{book:{},done:{},chapters:{},choices:{}});
function persist(key,value){try{localStorage.setItem(key,JSON.stringify(value));}catch{$('#status').textContent='ଏହି ବ୍ରାଉଜରରେ ଅଗ୍ରଗତି ସଞ୍ଚୟ ହୋଇପାରିଲା ନାହିଁ।';}}
const save=()=>persist(storeKey,progress);
const unique=a=>[...new Set(a)];
const idx=(a,k='id')=>Object.fromEntries(a.map(v=>[v[k],v]));
const link=(url,title)=>'<a href="'+esc(url)+'" target="_blank" rel="noopener noreferrer">'+esc(title)+'</a>';
const data=async n=>{const r=await fetch('./data/'+n+'.json');if(!r.ok)throw Error(n+' '+r.status);return r.json();};
let syllabus,chapters,papers,hist,topics,coverage,revision,bank,byId,stats,aliases,blueprints;
let view='home',groupRows=[],showAll=false,limit=15,openSet=new Set(),detailOpen=new Set(),printing=false,quiz=null;
const practiceBySource=new Map();
const groupMaps={exact:{},similar:{},concept:{}};
const filters=()=>Object.fromEntries(new FormData($('#filters')));
const yearsOf=refs=>unique(refs.map(h=>papers[h.paper].year)).sort((a,b)=>a-b);
const refsOf=q=>(q.evidence||[]).map(k=>hist[k]);
const subref=(s,c)=>s+'/'+c;
function qsource(p,h){return link((p.fileUrl||p.url)+'#page='+h.page,p.year+' · '+(p.exam==='year-end SA-II'?'SA-II':'Annual')+' · Set '+(p.set||'?')+' · '+(p.part||'')+' · Q '+h.number+' · PDF '+h.page+' · '+h.marks+' ଅଙ୍କ');}
function getRows(){
 if(view==='repeats')return groupRows;
 return bank.filter(q=>view==='history'?q.evidence?.length:view==='probable'?q.priority!=='extra'&&chapters[q.s][q.chapter].scope==='exam':true).map(q=>({q,refs:refsOf(q)}));
}
function searchText(q){return [q.prompt,q.answer,...(q.options||[]),chapters[q.s][q.chapter].name,syllabus.subjects[q.s].english,syllabus.subjects[q.s].name,q.s,q.chapter,aliases[q.s]?.[q.chapter],topics[q.topic]?.topic].filter(Boolean).join(' ').normalize('NFC').toLocaleLowerCase();}
function matchesSearch(q,query){
 const words=(query||'').normalize('NFC').toLocaleLowerCase().trim();
 if(!words)return true;
 if(Object.hasOwn(byId,words))return q.id===words;
 return words.split(/\s+/).every(w=>q.search.includes(w));
}
function match(row,f){
 const q=row.q,ys=yearsOf(row.refs);
 return (!f.subject||q.s===f.subject)&&(!f.chapter||subref(q.s,q.chapter)===f.chapter)&&(!f.marks||q.marks===+f.marks)&&(!f.type||q.type===f.type)&&(!f.priority||q.priority===f.priority)&&(!f.year||ys.includes(+f.year))&&(!f.freq||ys.length>=+f.freq)&&(!f.category||row.cat===f.category)&&(!f.state||(f.state==='book'?progress.book[q.id]:f.state==='done'?progress.done[q.id]:!progress.done[q.id]))&&matchesSearch(q,f.search);
}
const rank={very:0,high:1,moderate:2,extra:3};
function filtered(){const f=filters(),rows=getRows().filter(row=>match(row,f));if(view==='probable')rows.sort((a,b)=>rank[a.q.priority]-rank[b.q.priority]||yearsOf(b.refs).length-yearsOf(a.refs).length||Number(!!b.refs.length)-Number(!!a.refs.length));return rows;}
function routeHref(v,s='',c=''){const p=new URLSearchParams();if(s)p.set('subject',s);if(c)p.set('chapter',subref(s,c));return '#'+v+(p.size?'?'+p:'');}
function chapterCount(s,c){return bank.filter(q=>q.s===s&&q.chapter===c).length;}
function setupGroups(){
 for(const h of Object.values(hist)){
  const p=papers[h.paper];if(p.status!=='scan'||!['annual','year-end SA-II'].includes(p.exam))continue;
  for(const [cat,k] of [['exact',h.exact],['similar',h.similar],['concept',h.topic]])if(k)(groupMaps[cat][k]??=[]).push(h);
 }
 for(const [cat,gr] of Object.entries(groupMaps))for(const [key,refs] of Object.entries(gr)){
  if(yearsOf(refs).length<2)continue;
  const q=cat==='concept'?bank.find(q=>q.topic===key&&q.evidence?.some(v=>refs.some(h=>h.id===v)))||bank.find(q=>q.topic===key):
    bank.find(q=>q.family&&q.evidence?.some(v=>refs.some(h=>h.id===v))&&(cat==='exact'||q.family===key));
  if(q)groupRows.push({q,refs,cat,key});
 }
}
function options(pairs,val=''){return pairs.map(([v,t])=>'<option value="'+esc(v)+'"'+(v===val?' selected':'')+'>'+esc(t)+'</option>').join('');}
const entries=o=>Object.entries(o);
function select(id,label,pairs,val=''){return '<label>'+label+'<select id="'+id+'" name="'+id+'">'+options([['','ସମସ୍ତ · All'],...pairs],val)+'</select></label>';}
function form(initial={}){
 const el=$('#filters');el.innerHTML='';
 const has=['subjects','bank','history','repeats','probable','quiz','sheets','archive'].includes(view);el.hidden=!has;if(!has)return;
 const subs=entries(syllabus.subjects).map(([v,x])=>[v,x.name+' · '+x.english]);
 let html=select('subject','ବିଷୟ · Subject',subs,initial.subject);
 if(['bank','history','repeats','probable','quiz'].includes(view)){
  const cs=Object.entries(chapters).filter(([s])=>!initial.subject||s===initial.subject).flatMap(([s,ch])=>entries(ch).map(([k,v])=>[subref(s,k),v.name]));
  html+=select('chapter','ଅଧ୍ୟାୟ · Chapter',cs,initial.chapter);
  if(view!=='quiz'){
   html+=select('marks','ଅଙ୍କ · Marks',unique(bank.map(x=>x.marks)).sort((a,b)=>a-b).map(x=>[String(x),x]),initial.marks)+select('type','ପ୍ରଶ୍ନ ପ୍ରକାର · Type',entries(types).filter(([k])=>bank.some(q=>q.type===k)),initial.type)+select('priority','ପ୍ରାଥମିକତା · Priority',entries(priorities),initial.priority)+select('freq','ପ୍ରମାଣିତ ବର୍ଷ ସଂଖ୍ୟା',[['1','≥ 1'],['2','≥ 2'],['3','≥ 3']],initial.freq)+select('state','ମୋର ପ୍ରଶ୍ନ · Progress',[['done','ଉତ୍ତର ଦେଇଛି'],['todo','ଉତ୍ତର ବାକି'],['book','ଚିହ୍ନିତ · Bookmarks']],initial.state);
   if(view==='repeats')html+=select('category','ପୁନରାବୃତ୍ତିର ଶ୍ରେଣୀ',entries(category),initial.category);
  }
 }
 if(['bank','history','repeats','probable','archive'].includes(view))html+=select('year','ପରୀକ୍ଷା ବର୍ଷ · Year',Array.from({length:12},(_,i)=>[String(2026-i),2026-i]),initial.year);
 if(['bank','history','repeats','probable','quiz'].includes(view))html+='<label class="wide">ଖୋଜନ୍ତୁ · Search<input id="search" type="search" name="search" value="'+esc(initial.search||'')+'" placeholder="ଯଥା, ପ୍ରତିରୋଧ / electricity"></label>';
 el.innerHTML=html;
}
function intro(){return '<div class="intro"><div class="sub">'+names[view][1]+'</div><h1>'+names[view][0]+'</h1><p>'+hints[view]+'</p></div>';}
function nav(){
 $('#nav').innerHTML=entries(names).map(([k,v])=>'<a href="#'+k+'" '+(k===view?'aria-current="page"':'')+' data-view="'+k+'">'+(k==='probable'?'୨୦୨୭ ସମ୍ଭାବ୍ୟ ପ୍ରଶ୍ନ':v[0])+'</a>').join('');
}
function subjectTiles(){return '<div class="grid">'+entries(syllabus.subjects).map(([s,v])=>{const qs=bank.filter(q=>q.s===s),seen=qs.filter(q=>progress.done[q.id]).length;return '<a class="subject" href="'+routeHref('subjects',s)+'"><b>'+v.name+'</b><small>'+v.english+'</small><div class="meter"><i style="width:'+seen*100/qs.length+'%"></i></div>'+qs.length+' ପ୍ରଶ୍ନ · '+seen+' ଉତ୍ତର ଦେଇଛି</a>';}).join('')+'</div>';}
function home(){
 const answered=bank.filter(q=>progress.done[q.id]).length;
 $('#intro').innerHTML='<div class="hero"><div class="sub">BSE Odisha · Annual HSC 2027</div><h1>ପ୍ରଶ୍ନ ପଢ଼ନ୍ତୁ, ନିଜେ ଉତ୍ତର କରନ୍ତୁ</h1><p>ଅଧ୍ୟାୟରୁ ପ୍ରଶ୍ନ ବାଛନ୍ତୁ। ନିଜ ଉତ୍ତରକୁ ଆଦର୍ଶ ଉତ୍ତର ସହ ମେଳାନ୍ତୁ ଓ କଠିନ ପ୍ରଶ୍ନ ପୁଣି ପଢ଼ିବାକୁ ରଖନ୍ତୁ।</p><div class="toolbar"><a class="button mainbtn" href="#bank">ପ୍ରଶ୍ନୋତ୍ତର ଖୋଲନ୍ତୁ</a><a class="button" href="#probable">୨୦୨୭ ପାଇଁ ପୁନରାବୃତ୍ତି</a></div><div class="stats"><span><b>'+bank.length+'</b> ପ୍ରଶ୍ନୋତ୍ତର</span><span><b>7</b> ବିଷୟ</span><span><b>'+answered+'</b> ଉତ୍ତର ଦେଇଛି</span></div></div>';
 $('#results').innerHTML='<h2>ବିଷୟ ବାଛନ୍ତୁ</h2>'+subjectTiles()+'<div class="panel"><b>ପ୍ରଶ୍ନପତ୍ର ଯାଞ୍ଚର ସ୍ଥିତି</b><p>'+Object.keys(hist).length+'ଟି ପ୍ରଶ୍ନ ସ୍ଥାନର ତଥ୍ୟ ରହିଛି। ଏଗୁଡ଼ିକ ମଧ୍ୟରୁ ଯାହା ସହ ଆଦର୍ଶ ଉତ୍ତରଯୁକ୍ତ ଅଭ୍ୟାସ ଯୋଡ଼ାଯାଇଛି, ତାହା ପୂର୍ବବର୍ଷ ବିଭାଗରେ ଦିଆଯାଇଛି।</p><a href="#archive">୧୨ ବର୍ଷର ଉତ୍ସ ଓ ଅନୁପଲବ୍ଧ ପତ୍ର ଦେଖନ୍ତୁ</a></div>';
}
function subjectsView(){
 const s=filters().subject;if(!s){$('#results').innerHTML=subjectTiles();return;}
 $('#results').innerHTML='<h2>'+syllabus.subjects[s].name+'</h2><div class="grid">'+entries(chapters[s]).map(([c,v])=>{const n=chapterCount(s,c),id=subref(s,c);return '<div class="subject"><b>'+esc(v.name)+'</b><small>'+n+' ପ୍ରଶ୍ନୋତ୍ତର'+(scopeLabel[v.scope]?' · '+scopeLabel[v.scope]:'')+'</small>'+(n?'<div class="row"><a href="'+routeHref('bank',s,c)+'">ପ୍ରଶ୍ନ ପଢ଼ନ୍ତୁ</a><button data-chdone="'+id+'" aria-pressed="'+!!progress.chapters[id]+'">'+(progress.chapters[id]?'✓ ପଢ଼ା ସରିଛି':'ପଢ଼ା ସରିଲା')+'</button></div>':'ପ୍ରଶ୍ନ ପ୍ରସ୍ତୁତି ବାକି')+'</div>';}).join('')+'</div>';
}

function evidence(row,opened){
 const {q,refs,cat}=row,years=yearsOf(refs),n=stats.years[q.s].length;
 const e=refs.length?'<p>'+esc(cat==='concept'?'ଏଗୁଡ଼ିକ ବିଷୟଧାରଣାର ପ୍ରମାଣ। ଏହି ଅଭ୍ୟାସ ପ୍ରଶ୍ନଟି ପ୍ରତି ବର୍ଷ ଆସିଥିବାର ଅର୍ଥ ନୁହେଁ।':'ମୂଳ ପ୍ରଶ୍ନ ସ୍ଥାନ ସହ ଏହି ସ୍ୱରଚିତ ଅଭ୍ୟାସର ସମ୍ପର୍କ ଅଛି।')+'</p><p>'+years.length+'ଟି ଭିନ୍ନ ବର୍ଷ ('+years.join(', ')+') · ଏହି ବିଷୟରେ ଯାଞ୍ଚ ହୋଇଥିବା ବର୍ଷ '+n+' ('+stats.years[q.s].join(', ')+')।</p><ul>'+refs.map(h=>'<li>'+qsource(papers[h.paper],h)+(h.originalOptions?' · '+h.originalOptions.map((o,i)=>String.fromCharCode(65+i)+'. '+esc(o)).join(', '):'')+((h.reviewStatus||h.writtenReview)==='unresolved'?' · ମୂଳ ପ୍ରଶ୍ନର ଏକ ନିର୍ଭରଯୋଗ୍ୟ ଉତ୍ତର ନିର୍ଦ୍ଧାରଣ ବାକି।':(h.reviewStatus||h.writtenReview)==='ungradeable'?' · ମୂଳ ପ୍ରଶ୍ନରେ ଗୋଟିଏ ନିର୍ଭୁଲ ଉତ୍ତର ନାହିଁ।':(h.reviewStatus||h.writtenReview)==='qualified'?' · ମୂଳ ପ୍ରଶ୍ନର ଉତ୍ତର ବିଷୟରେ ଟିପ୍ପଣୀ ଦେଖନ୍ତୁ।':'')+(h.answerKey?' · ମୂଳ ବିକଳ୍ପ '+esc(h.answerKey):'')+(h.originalFinding?' · '+esc(h.originalFinding):'')+(h.keyNote?' · '+esc(h.keyNote):'')+(h.answerSource?' · '+link(h.answerSource,'ଉତ୍ତରର ଆଧାର'):'')+(h.additionalAnswerSource?' · '+link(h.additionalAnswerSource,'ଅତିରିକ୍ତ ପ୍ରମାଣ'):'')+'</li>').join('')+'</ul>':'<p>ପାଠ୍ୟକ୍ରମ ଆଧାରିତ ସ୍ୱରଚିତ ଅଭ୍ୟାସ। ଏହି ପ୍ରଶ୍ନ ପାଇଁ ପରୀକ୍ଷା ବର୍ଷ ଦାବି କରାଯାଇନାହିଁ।</p>';
 return '<details class="evidence"'+(opened?' open':'')+'><summary>ଉତ୍ସ ଓ ଗଣନା · Evidence</summary>'+e+link(syllabus.url+'#page='+syllabus.subjects[q.s].page,'ବୋର୍ଡ ପାଠ୍ୟକ୍ରମ')+' · '+link(books,'ପାଠ୍ୟପୁସ୍ତକ')+'</details>';
}
function reason(q){
 const refs=refsOf(q),ys=yearsOf(refs.filter(h=>!['qualified','ungradeable','unresolved'].includes((h.reviewStatus||h.writtenReview))));
 if(ys.length>1)return 'ଏହି ନିର୍ଦ୍ଦିଷ୍ଟ ଦକ୍ଷତା '+ys.length+'ଟି ବର୍ଷରେ ଯାଞ୍ଚ ହୋଇଛି। ସଦ୍ୟତମ ପ୍ରମାଣ '+ys.at(-1)+'। ପାଠ୍ୟକ୍ରମ ଓ ପ୍ରଶ୍ନ ପ୍ରକାର ସହ ମେଳ ଅଛି।';
 if(ys.length)return 'ଏକ ବର୍ଷର ସ୍କାନ୍‌ରେ ଏହି ଦକ୍ଷତାର ପ୍ରମାଣ ଅଛି ('+ys[0]+')। ଅନ୍ୟ ବର୍ଷରେ ଏହାର ପୁନରାବୃତ୍ତି ପ୍ରମାଣିତ ହୋଇନାହିଁ।';
 return 'ପାଠ୍ୟକ୍ରମ ଆଧାରିତ ଚୟନ। '+(refs.length?'ମୂଳ ପ୍ରଶ୍ନର ସୀମା ଉତ୍ସ ଟିପ୍ପଣୀରେ ଦିଆଯାଇଛି। ':'')+(q.priorityReason||'ଏହି ପ୍ରଶ୍ନର ପୂର୍ବବର୍ଷ ପ୍ରମାଣ ମିଳିନାହିଁ।');
}
function figure(q,key=q.figure){return key?'<figure><img src="./data/figures/'+esc(key)+'.svg" alt="'+esc(({kidney:'ବୃକ୍‌କର ଅନୁଦୈର୍ଘ୍ୟ ଛେଦ। ୧ ବଳ୍କୁଟ, ୨ ମଜ୍ଜାର ପିରାମିଡ୍, ୩ ବୃକ୍‌କ ଗବିକା ଓ ୪ ମୂତ୍ରବାହୀ ନଳୀ।',chloroplast:'ହରିତଲବକରେ ୧ ଦ୍ୱିସ୍ତରୀୟ ଆବରଣ, ୨ ଗ୍ରାନମ୍, ୩ ଷ୍ଟ୍ରୋମା। CO₂ ଷ୍ଟ୍ରୋମାରେ କାଲ୍‌ଭିନ୍ ଚକ୍ରକୁ ପ୍ରବେଶ କରେ।',excircle:'P ରୁ ଦୁଇ ସ୍ପର୍ଶକରେ କ୍ରମ P, A, U ଓ P, B, V। W ବିନ୍ଦୁ A ଓ B ମଧ୍ୟରେ।',projection:'∠ABC ସମକୋଣ। AC ଉପରେ BD ଲମ୍ବ। AB = 6 ସେମି ଓ DC = 5 ସେମି।',lens2f:'ଉତ୍ତଳ ଲେନ୍ସରେ 2F₁ରେ ଥିବା ବସ୍ତୁ ଓ ଅପର ପଟ 2F₂ରେ ଓଲଟା ପ୍ରତିବିମ୍ବର ରଶ୍ମିଚିତ୍ର।',river:'ଉତ୍ତର ଉପରେ। ନଦୀ ଦକ୍ଷିଣକୁ ବହୁଛି। ପଶ୍ଚିମରେ A, ପୂର୍ବରେ B ଓ S। ପୋଲ A ଓ Bକୁ ଯୋଡ଼େ।',circulation:'B ରୁ RA, RV, A, LA, LV ଦେଇ ପୁଣି Bକୁ ରକ୍ତର ପ୍ରବାହ। RA ଡାହାଣ ଅଳିନ୍ଦ, RV ଡାହାଣ ନିଳୟ, LA ବାମ ଅଳିନ୍ଦ, LV ବାମ ନିଳୟ।',field:'ତାରରେ ସ୍ରୋତ ପାଠକ ଆଡ଼କୁ ଆସୁଛି। P ତାରର ଡାହାଣ ପଟେ।',divide:'AB କୁ X ଠାରେ ବିଭକ୍ତ କରିବା ପାଇଁ ଏକ ରଶ୍ମିରେ ପାଞ୍ଚଟି ସମାନ ଭାଗ।',tangents:'OP ବ୍ୟାସ ଥିବା ବୃତ୍ତ ମୂଳ ବୃତ୍ତକୁ A ଓ B ଠାରେ ଛେଦ କରେ।',hill:'A ଠାରୁ ନିମ୍ନରେ ଥିବା ଖମ୍ବର ଶୀର୍ଷ D ଓ ପାଦ C କୁ ଦୃଷ୍ଟିରେଖା।'})[key])+'"><figcaption class="sub">ସାଙ୍କେତିକ ଚିତ୍ର · ମାପ ଅନୁସାରେ ନୁହେଁ</figcaption></figure>':'';}
const keyFor=row=>row.q.id+(row.cat?'/'+row.cat+'/'+row.key:'');
function answer(q,choice){
 const feedback=Number.isInteger(choice)?'<b class="'+(choice===q.correct?'correct':'incorrect')+'">'+(choice===q.correct?'✓ ଠିକ୍ ଉତ୍ତର':'ଆପଣଙ୍କ ଉତ୍ତର ଭୁଲ')+'</b>\n':'';
 return '<div class="answer">'+feedback+'<b>ଆଦର୍ଶ ଉତ୍ତର</b>\n'+(q.options?esc(q.options[q.correct])+'\n':'')+esc(q.answer)+(q.answerFigure?figure(q,q.answerFigure):'')+'</div>';
}
function choices(q,key,checked,locked=false){
 return '<fieldset class="choices"'+(locked?' disabled':'')+'><legend class="sub">ଏକ ବିକଳ୍ପ ବାଛନ୍ତୁ</legend>'+q.options.map((o,i)=>'<label><input type="radio" name="'+esc(key)+'" value="'+i+'"'+(i===checked?' checked':'')+'><span>'+String.fromCharCode(65+i)+'. '+esc(o)+'</span></label>').join('')+'</fieldset>';
}
function card(row,quizMode=false){
 const q=row.q,k=keyFor(row),years=yearsOf(row.refs),ch=chapters[q.s][q.chapter];
 const pick=quizMode?quiz.picks[q.id]:progress.choices[q.id];
 const open=printing||(!quizMode&&(showAll||openSet.has(k)))||(quizMode&&Number.isInteger(pick));
 const id=esc(q.id),kp=esc(k),code=esc(q.s+' '+q.serial);
 return '<article class="card" data-q="'+id+'" data-key="'+kp+'"><div class="meta"><b>'+esc(syllabus.subjects[q.s].name)+'</b> · '+esc(ch.name)+' · '+code+' <span class="pill">'+q.marks+' ଅଙ୍କ</span><span>'+types[q.type]+'</span></div>'+
 '<div class="meta"><span>'+esc(scopeLabel[ch.scope]||(q.evidence?'ସ୍କାନ୍ ଆଧାରିତ ସ୍ୱରଚିତ ଅଭ୍ୟାସ':'ପାଠ୍ୟକ୍ରମ ଆଧାରିତ ଅଭ୍ୟାସ'))+'</span>'+(row.cat?'<span class="pill">'+category[row.cat]+'</span>':'')+(ch.scope==='exam'?'<span class="pill priority">'+priorities[q.priority]+'</span>':'')+'</div>'+
 '<h3 lang="'+syllabus.subjects[q.s].lang+'">'+esc(q.prompt)+'</h3>'+figure(q)+(q.options?choices(q,k,pick,quizMode&&Number.isInteger(pick)):'')+
 (view==='probable'?'<p class="hint">'+reason(q)+'</p>':'')+(years.length?'<p class="sub">'+(row.cat==='concept'?'ଧାରଣାର ବର୍ଷ':'ଉତ୍ସ ବର୍ଷ')+' '+years.join(', ')+' · '+years.length+' ଭିନ୍ନ ବର୍ଷ</p>':'')+
 '<div class="toolbar">'+(q.options&&!(quizMode&&Number.isInteger(pick))?'<button data-act="check">ଉତ୍ତର ଯାଞ୍ଚ</button>':'')+
 (!quizMode?'<button data-act="answer" aria-expanded="'+open+'">'+(open?'ଉତ୍ତର ଲୁଚାନ୍ତୁ':'ଉତ୍ତର ଦେଖନ୍ତୁ · Show answer')+'</button><button data-act="done" aria-pressed="'+!!progress.done[q.id]+'">'+(progress.done[q.id]?'✓ ଉତ୍ତର ଦେଇଛି':'ଉତ୍ତର ଦେଇଛି')+'</button>':'')+
 '<button data-act="book" aria-pressed="'+!!progress.book[q.id]+'">'+(progress.book[q.id]?'★ ଚିହ୍ନିତ':'☆ ଚିହ୍ନ ରଖନ୍ତୁ')+'</button></div><div class="response" aria-live="polite">'+(open?answer(q,pick):'')+'</div>'+evidence(row,printing||detailOpen.has(k))+'</article>';
}
function groupMethod(){return '<details class="panel noprint"><summary>ପୁନରାବୃତ୍ତି ଓ ପ୍ରାଥମିକତା କିପରି ଗଣାଯାଏ?</summary><p>Exact ରେ ମୂଳ ଶବ୍ଦ, ଦାବି, ସଂଖ୍ୟା ଓ ଚାରି ବିକଳ୍ପ ମେଳିବା ଯାଞ୍ଚ ହୋଇଛି। Similar ରେ ଏକେ ନିର୍ଦ୍ଦିଷ୍ଟ ଦକ୍ଷତାକୁ ଭିନ୍ନ ଭାବେ ପଚରାଯାଇଛି। Concept ରେ ବିସ୍ତୃତ ବିଷୟ ମିଳେ। ଏକ ପରିବାର ଏକାଧିକ ଶ୍ରେଣୀରେ ଥାଇପାରେ, ଗଣନା ଯୋଗ କରାଯାଏନାହିଁ।</p><p>ଅନ୍ତତଃ ତିନି ଭିନ୍ନ ବର୍ଷ ଓ ୨୦୨୫ ବା ପରବର୍ତ୍ତୀ ପ୍ରମାଣ ଥିଲେ ସର୍ବାଧିକ, ଦୁଇ ବର୍ଷ ଥିଲେ ଉଚ୍ଚ। ଗୋଟିଏ ପ୍ରମାଣିତ ବର୍ଷ ବା ଅଧ୍ୟାୟରୁ ବଛା ଭିନ୍ନ ଧରଣର ପାଠ୍ୟକ୍ରମ ଅଭ୍ୟାସ ମଧ୍ୟମ। ଅଙ୍କ ଓ ପ୍ରଶ୍ନ ପ୍ରକାର ବୋର୍ଡ ଢାଞ୍ଚା ସହ ମେଳାଯାଏ। ଅସ୍ପଷ୍ଟ ବା ତ୍ରୁଟି ଥିବା ମୂଳ ପ୍ରଶ୍ନ ଉତ୍ସ ତାଲିକାରେ ଦେଖାଯାଏ। ଏଗୁଡ଼ିକ ଯୋଗୁଁ ପ୍ରାଥମିକତା ବଢ଼େ ନାହିଁ। ପୂର୍ବବର୍ଷର ସମସ୍ତ ପତ୍ର ଏଯାଏଁ ମିଳିନାହିଁ। ଅଙ୍କ ବଣ୍ଟନ ସମଗ୍ର ବିଭାଗ ପାଇଁ ପ୍ରଯୁଜ୍ୟ।</p>'+link(patternURL,'ବୋର୍ଡର ଅଙ୍କ ବଣ୍ଟନ')+'</details>';}
function listView(){
 const rows=filtered(),shown=printing?rows:rows.slice(0,limit);
 $('#actions').innerHTML='<div class="toolbar"><button id="all">'+(showAll?'ସବୁ ଉତ୍ତର ଲୁଚାନ୍ତୁ':'ସବୁ ଉତ୍ତର ଦେଖନ୍ତୁ')+'</button><button id="print">ପ୍ରଶ୍ନୋତ୍ତର ପ୍ରିଣ୍ଟ</button><button id="clear">ବାଛିଥିବା ଫିଲ୍ଟର ହଟାନ୍ତୁ</button></div>';
 $('#status').textContent=shown.length+' / '+rows.length+(view==='repeats'?' ଦଳ':' ପ୍ରଶ୍ନ');
 $('#results').innerHTML=(['repeats','probable'].includes(view)?groupMethod():'')+(shown.map(r=>card(r)).join('')||'<p class="panel">ଏହି ଚୟନରେ ପ୍ରଶ୍ନ ମିଳିଲା ନାହିଁ। ଅନ୍ୟ ଅଧ୍ୟାୟ ବା ଫିଲ୍ଟର ବାଛନ୍ତୁ।</p>');
 $('#end').innerHTML=shown.length<rows.length?'<button id="more">ଆଉ ପ୍ରଶ୍ନ ଦେଖନ୍ତୁ</button>':'';
}
function writtenPaperIndex(p,s){
 if(!p.writtenBlueprint)return '';
 const blocks=p.writtenBlueprint.map(block=>{
  const items=block.numbers.map(n=>{
   const h=hist[p.id+':'+s+':'+n];
   if(!h)return '';
   const lead='<b>'+esc(n)+'</b> · ';
   if(h.archiveExercise){
    const a=h.archiveExercise,mark=!!progress.book[h.id];
    return '<li><article class="historical-exercise"><p class="sub">'+lead+esc(a.chapter)+' · '+esc(types[a.type])+' · '+a.marks+' ଅଙ୍କ · '+p.year+' · '+esc(syllabus.subjects[s].name)+'</p><p class="hint">ପୁରୁଣା ପାଠ୍ୟକ୍ରମର ସ୍ୱରଚିତ ଅଭ୍ୟାସ · ୨୦୨୭ ଚୟନରୁ ପୃଥକ</p><h4 lang="'+esc(a.lang)+'">'+esc(a.prompt)+'</h4><details><summary>ଉତ୍ତର ଦେଖନ୍ତୁ · Show answer</summary><p class="answer" lang="'+esc(a.lang)+'">'+esc(a.answer)+'</p></details><button type="button" data-archive-book="'+esc(h.id)+'" aria-pressed="'+mark+'">'+(mark?'★ ବୁକ୍‌ମାର୍କ ହଟାନ୍ତୁ':'☆ ବୁକ୍‌ମାର୍କ')+'</button><p class="sub">'+qsource(p,h)+(h.answerSource?' · '+link(h.answerSource,'ଉତ୍ତରର ଆଧାର'):'')+'</p></article></li>';
   }
   const q=practiceBySource.get(h.id);
   if(!q)return '<li>'+lead+qsource(p,h)+'</li>';
   const args=new URLSearchParams({subject:s,year:String(p.year),search:q.id});
   return '<li>'+lead+'<a data-source-exercise href="#history?'+esc(args.toString())+'" lang="'+esc(syllabus.subjects[s].lang)+'">'+esc(q.prompt)+'</a></li>';
  }).join('');
  return '<section><h4>'+esc(block.section)+' · '+block.numbers.length+'ରୁ '+block.take+' · ପ୍ରତି ଉତ୍ତର '+block.marks+' ଅଙ୍କ</h4><ul>'+items+'</ul></section>';
 }).join('');
 return '<details class="written-index"><summary>ପ୍ରଶ୍ନ ନମ୍ବର ଅନୁସାରେ ଅଭ୍ୟାସ · '+p.attainableMarks+' ଅଙ୍କ</summary>'+blocks+'</details>';
}


function archiveView(){
 const f=filters(),cells=coverage.filter(c=>(!f.subject||f.subject===c.subject)&&(!f.year||+f.year===c.year)).sort((a,b)=>b.year-a.year);
 $('#status').textContent=cells.length+' ବିଷୟ ଓ ବର୍ଷ';
 $('#results').innerHTML=cells.map(c=>'<details class="archive-row"><summary><b>'+c.year+' · '+syllabus.subjects[c.subject].name+'</b> · '+esc(labels[c.status]||c.status)+'</summary><p>'+esc(c.note)+'</p><ul>'+c.papers.map(id=>{const p=papers[id];return '<li>'+link(p.url,p.year+' · '+(p.set?'Set '+p.set+' · ':'')+(p.part?'Part '+p.part+' · ':'')+(p.exam||p.status))+(p.fileUrl?' · '+link(p.fileUrl,'ମୂଳ PDF'):'')+(p.viewer?' · '+link(p.viewer,'ଦର୍ଶକ'):'')+(p.sha256?' · '+p.pages+' ପୃଷ୍ଠା · '+(p.reviewedItems||0)+' ଯାଞ୍ଚ ସ୍ଥାନ':'')+(p.note?' · '+esc(p.note):'')+writtenPaperIndex(p,c.subject)+'</li>';}).join('')+'</ul></details>').join('');
}
function sheetsView(){
 const f=filters();$('#actions').innerHTML='<button id="print">ପୁନରାବୃତ୍ତି ପତ୍ର ପ୍ରିଣ୍ଟ</button>';
 $('#results').innerHTML=entries(revision).filter(([s])=>!f.subject||s===f.subject).map(([s,items])=>'<section class="sheet"><h2>'+syllabus.subjects[s].name+'</h2><dl>'+items.map(([t,a])=>'<dt>'+esc(t)+'</dt><dd>'+esc(a)+'</dd>').join('')+'</dl>'+link(syllabus.url+'#page='+syllabus.subjects[s].page,'ବୋର୍ଡ ପାଠ୍ୟକ୍ରମ')+'</section>').join('');
}
function shuffled(items){const a=[...items];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
function quizPool(){const f=filters();return bank.filter(q=>q.options&&chapters[q.s][q.chapter].scope==='exam'&&match({q,refs:refsOf(q)},f));}
function quizView(){
 const pool=quizPool();$('#actions').innerHTML='<div class="toolbar"><button class="mainbtn" id="startquiz" '+(!pool.length?'disabled':'')+'>ନୂଆ MCQ ସେଟ୍ ଆରମ୍ଭ</button></div>';
 if(!quiz){$('#results').innerHTML='<p class="panel">'+pool.length+'ଟି MCQ ଉପଲବ୍ଧ। ପ୍ରତି ସେଟ୍‌ରେ ସର୍ବାଧିକ ୧୦ଟି ଭିନ୍ନ ପ୍ରଶ୍ନ ରହିବ।</p>';return;}
 const items=quiz.ids.map(id=>byId[id]),n=items.filter(q=>Number.isInteger(quiz.picks[q.id])).length,correct=items.filter(q=>quiz.picks[q.id]===q.correct).length;
 $('#status').textContent='ଉତ୍ତର '+n+' / '+items.length+' · ଠିକ୍ '+correct+' / '+items.length;
 $('#results').innerHTML=items.map(q=>card({q,refs:refsOf(q)},true)).join('');
}

const mockKey='hsc27-exam-v1';
let exam=stored(mockKey,null),clock=null;
function stopClock(){if(clock){clearInterval(clock);clock=null;}}
function timeText(ms){const n=Math.max(0,Math.ceil(ms/1000));return [Math.floor(n/3600),Math.floor(n/60)%60,n%60].map(v=>String(v).padStart(2,'0')).join(':');}
function examTime(){
 if(!exam||exam.finished||view!=='mock'){stopClock();return;}
 const remaining=exam.deadline-Date.now();
 if(remaining<=0){finishExam();return;}
 if($('#clock'))$('#clock').textContent=timeText(remaining);
}
function newExam(subject){
 const spec=blueprints[subject],sections=[];
 for(const sec of spec.sections){
  const pool=bank.filter(q=>q.s===subject&&sec.chapters.includes(q.chapter)&&chapters[subject][q.chapter].scope==='exam');
  const mcqs=shuffled(pool.filter(q=>q.type==='M')).slice(0,sec.mcq).map(q=>q.id),blocks=[];
  for(const [count,weight,permitted] of sec.written){
   const eligible=shuffled(pool.filter(q=>q.type!=='M'&&q.marks===weight&&(!permitted||permitted.includes(q.id))));
   if(eligible.length<count*2)throw Error('Insufficient written alternatives');
   for(let n=0;n<count;n++)blocks.push([eligible[2*n].id,eligible[2*n+1].id]);
  }
  if(mcqs.length!==sec.mcq)throw Error('Insufficient MCQs');
  sections.push({name:sec.name,mcqs,blocks});
 }
 for(const sec of spec.fixed||[]){
  sections.push({name:sec.name,mcqs:[],blocks:sec.blocks.map(ids=>[...ids])});
 }
 exam={subject,sections,deadline:Date.now()+spec.minutes*60000,picks:{},texts:{},selected:{},self:{},finished:false};
 persist(mockKey,exam);render();
}
function finishExam(){if(!exam||exam.finished)return;exam.finished=true;stopClock();persist(mockKey,exam);render();}
function examMark(){
 let obj=0,subjective=0,graded=0,max=0,count=0;
 for(const [s,sec] of exam.sections.entries()){
  for(const id of sec.mcqs)if(exam.picks[id]===byId[id].correct)obj++;
  for(const [i,pair] of sec.blocks.entries()){const key=s+'-'+i;const q=byId[exam.selected[key]||pair[0]];max+=q.marks;count++;
   if(Object.hasOwn(exam.self,key)){graded++;subjective+=exam.self[key];}
  }
 }
 return {obj,subjective,graded,max,count};
}
function mockView(){
 const r=$('#results');
 if(!exam){
  const ready=Object.keys(blueprints);
  r.innerHTML=ready.map(s=>{const b=blueprints[s];return '<div class="panel"><h2>'+syllabus.subjects[s].name+'</h2><p>'+b.minutes+' ମିନିଟ୍ · 100 ଅଙ୍କ · 50 MCQ + 50 ଲିଖିତ</p><p>'+esc(b.note)+'</p><p>'+link(patternURL+'#page='+subpages[s],'ବୋର୍ଡର ଅଙ୍କ ବଣ୍ଟନ')+'</p><button class="mainbtn" data-startexam="'+s+'">ସମୟ ଗଣନା ସହ ଆରମ୍ଭ</button></div>';}).join('')+
  '<p class="sub">ପ୍ରତି ପତ୍ରର ସମୟ ଓ ଲିଖିତ ଅଂଶର ଅଙ୍କ ବୋର୍ଡ ଢାଞ୍ଚା ଅନୁସାରେ ଦିଆଯାଇଛି। MCQ ବାଛିବା କ୍ରମ ଅଭ୍ୟାସ ପାଇଁ ବଦଳେ।</p>';return;
 }
 const marks=examMark();
 const intro=exam.finished?'<div class="panel"><h2>ଅଭ୍ୟାସ ପରୀକ୍ଷା ଫଳ</h2><p>MCQ '+marks.obj+' / 50 · ଲିଖିତ ସ୍ୱମୂଲ୍ୟାୟନ '+marks.graded+' / '+marks.count+' ଉତ୍ତର।</p><b id="examtotal">'+(marks.graded===marks.count?'ମୋଟ '+(marks.obj+marks.subjective)+' / 100':'ଲିଖିତ ମୂଲ୍ୟାୟନ ସରିଲେ ମୋଟ ଅଙ୍କ ଦେଖାଯିବ।')+'</b><p><button id="resetexam">ନୂଆ ପରୀକ୍ଷା ବାଛନ୍ତୁ</button></p></div>':
 '<div class="examhead row"><span>'+syllabus.subjects[exam.subject].name+' · ଅବଶିଷ୍ଟ ସମୟ</span> <strong id="clock">'+timeText(exam.deadline-Date.now())+'</strong><button id="examfinish">ଉତ୍ତର ଜମା କରନ୍ତୁ</button><span id="finishconfirm"></span></div>';
 let objective=0,written=0;
 function numberWritten(){written++;return exam.subject==='MTH'?Math.ceil(written/2)+' ('+(written%2?'i':'ii')+')':written;}
 const objectiveHTML=exam.sections.filter(sec=>sec.mcqs.length).map(sec=>'<h2>'+esc(sec.name)+' · MCQ</h2>'+sec.mcqs.map(id=>{const q=byId[id];return '<div class="exam-block" data-examq="'+id+'"><b>'+(++objective)+'. '+esc(q.prompt)+'</b>'+figure(q)+choices(q,'exam-'+id,exam.picks[id],exam.finished)+(exam.finished?answer(q,exam.picks[id]):'')+'</div>';}).join('')).join('');
 const writtenHTML=exam.sections.map((sec,s)=>(sec.blocks.length?'<h2>'+esc(sec.name)+' · ଲିଖିତ ଅଂଶ</h2>':'')+sec.blocks.map((pair,i)=>{
  const key=s+'-'+i,id=exam.selected[key]||pair[0],q=byId[id];
  const passage=q.passage||'', firstInGroup=i===0||byId[sec.blocks[i-1][0]].passage!==passage;
  const prompt=passage?q.prompt.slice(passage.length).trim():q.prompt;
  const displayPassage=passage&&firstInGroup?'<p class="panel" lang="'+syllabus.subjects[exam.subject].lang+'">'+esc(passage)+'</p>':'';
  const step=Number.isInteger(q.marks)?1:0.5;
  return displayPassage+'<div class="exam-block" data-slot="'+key+'"><b>'+numberWritten()+'. '+q.marks+' ଅଙ୍କ'+(pair.length>1?' · '+pair.length+'ଟିରୁ ଗୋଟିଏ କରନ୍ତୁ':'')+'</b>'+
   (exam.finished||pair.length===1?'':'<div class="choices">'+pair.map((x,j)=>'<label><input type="radio" data-alt="'+key+'" name="alt-'+key+'" value="'+x+'" '+(x===id?'checked':'')+'><span>'+('ବିକଳ୍ପ '+String.fromCharCode(65+j))+' · '+esc(byId[x].prompt)+'</span></label>').join('')+'</div>')+
   '<div class="written"><p>'+esc(prompt)+'</p>'+figure(q)+(exam.finished?'<div><b>ଆପଣଙ୍କ ଉତ୍ତର</b><p>'+esc(exam.texts[id]||'ଉତ୍ତର ଦିଆଯାଇନାହିଁ।')+'</p></div>'+answer(q)+'<label>ନିଜ ଅଙ୍କ (0 ରୁ '+q.marks+')<select data-self="'+key+'" class="short">'+options([['','ବାଛନ୍ତୁ'],...Array.from({length:Math.round(q.marks/step)+1},(_,v)=>[String(v*step),v*step])],String(exam.self[key]??''))+'</select></label>':
    '<label>ନିଜ ଉତ୍ତର ଲେଖନ୍ତୁ<textarea rows="3" data-written="'+id+'">'+esc(exam.texts[id]||'')+'</textarea></label>')+'</div></div>';
 }).join('')).join('');
 r.innerHTML=intro+objectiveHTML+writtenHTML;
 if(!exam.finished){stopClock();clock=setInterval(examTime,500);examTime();}
}

function render(){
 stopClock();$('#actions').innerHTML='';$('#end').innerHTML='';$('#status').textContent='';
 $('#intro').innerHTML=view==='home'?'':intro();
 if(view==='home')home();else if(view==='subjects')subjectsView();else if(view==='archive')archiveView();else if(view==='quiz')quizView();else if(view==='mock')mockView();else if(view==='sheets')sheetsView();else listView();
}
function route(){
 const [v,args]=(location.hash.slice(1)||'home').split('?');view=names[v]?v:'home';
 const f=Object.fromEntries(new URLSearchParams(args||''));
 nav();form(f);limit=15;showAll=false;openSet.clear();detailOpen.clear();quiz=null;
 if(matchMedia('(max-width:760px)').matches)$('#menu').open=false;
 render();window.scrollTo(0,0);
}
function resetPage(){const params=new URLSearchParams(Object.entries(filters()).filter(([,v])=>v));window.history.replaceState(null,'','#'+view+(params.size?'?'+params:''));limit=15;openSet.clear();detailOpen.clear();showAll=false;quiz=null;render();}
document.addEventListener('change',e=>{
 const el=e.target;
 if(el.tagName==='SELECT'&&el.closest('#filters')){
  if(el.id==='subject'){const f=filters();delete f.chapter;form(f);}
  resetPage();return;
 }
 if(view==='mock'&&exam){
  if(el.dataset.alt&&!exam.finished){exam.selected[el.dataset.alt]=el.value;persist(mockKey,exam);const y=window.scrollY;render();window.scrollTo(0,y);}
  else if(el.dataset.self&&exam.finished){const k=el.dataset.self;if(el.value==='')delete exam.self[k];else exam.self[k]=+el.value;persist(mockKey,exam);const y=window.scrollY;render();window.scrollTo(0,y);}
  else if(el.type==='radio'&&el.closest('[data-examq]')&&!exam.finished){exam.picks[el.closest('[data-examq]').dataset.examq]=+el.value;persist(mockKey,exam);}
 }
});
document.addEventListener('input',e=>{const el=e.target;if(el.id==='search')resetPage();if(el.dataset.written&&exam&&!exam.finished){exam.texts[el.dataset.written]=el.value;persist(mockKey,exam);}});
document.addEventListener('toggle',e=>{if(e.target.classList?.contains('evidence')){const k=e.target.closest('[data-key]')?.dataset.key;if(k){if(e.target.open)detailOpen.add(k);else detailOpen.delete(k);}}},true);
document.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b)return;
 if(b.dataset.archiveBook){
  const id=b.dataset.archiveBook;progress.book[id]=!progress.book[id];save();
  b.setAttribute('aria-pressed',String(progress.book[id]));b.textContent=progress.book[id]?'★ ବୁକ୍‌ମାର୍କ ହଟାନ୍ତୁ':'☆ ବୁକ୍‌ମାର୍କ';return;
 }
 if(b.dataset.chdone){const id=b.dataset.chdone;progress.chapters[id]=!progress.chapters[id];save();subjectsView();return;}
 if(b.dataset.startexam){newExam(b.dataset.startexam);return;}
 if(b.dataset.act){
  const el=b.closest('.card'),k=el.dataset.key,q=byId[el.dataset.q],a=b.dataset.act;
  if(a==='answer'){
   const was=b.getAttribute('aria-expanded')==='true';
   if(showAll&&was){openSet=new Set(filtered().map(keyFor));showAll=false;$('#all').textContent='ସବୁ ଉତ୍ତର ଦେଖନ୍ତୁ';}
   if(was)openSet.delete(k);else openSet.add(k);
   b.setAttribute('aria-expanded',String(!was));b.textContent=was?'ଉତ୍ତର ଦେଖନ୍ତୁ · Show answer':'ଉତ୍ତର ଲୁଚାନ୍ତୁ';
   el.querySelector('.response').innerHTML=was?'':answer(q,progress.choices[q.id]);return;
  }
  if(a==='check'){
   const sel=el.querySelector('input:checked');if(!sel){el.querySelector('.response').textContent='ପ୍ରଥମେ ଏକ ବିକଳ୍ପ ବାଛନ୍ତୁ।';return;}
   const pick=+sel.value;progress.done[q.id]=true;progress.choices[q.id]=pick;save();openSet.add(k);
   if(view==='quiz'){quiz.picks[q.id]=pick;quizView();}else{render();}return;
  }
  const prop=a==='book'?'book':'done';progress[prop][q.id]=!progress[prop][q.id];save();render();return;
 }
 if(b.id==='more'){limit+=20;listView();}
 if(b.id==='all'){showAll=!showAll;openSet.clear();listView();}
 if(b.id==='clear'){form({});resetPage();}
 if(b.id==='print')window.print();
 if(b.id==='startquiz'){quiz={ids:shuffled(quizPool()).slice(0,10).map(q=>q.id),picks:{}};quizView();}
 if(b.id==='examfinish')$('#finishconfirm').innerHTML='<button id="confirmfinish">ଜମା ନିଶ୍ଚିତ କରନ୍ତୁ</button> <button id="cancelfinish">ଫେରନ୍ତୁ</button>';
 if(b.id==='confirmfinish')finishExam();
 if(b.id==='cancelfinish')$('#finishconfirm').innerHTML='';
 if(b.id==='resetexam'){exam=null;persist(mockKey,null);render();}
});
document.querySelector('#filters').addEventListener('submit',e=>e.preventDefault());
window.addEventListener('beforeprint',()=>{printing=true;if(['bank','history','probable','repeats'].includes(view))listView();});
window.addEventListener('afterprint',()=>{printing=false;if(['bank','history','probable','repeats'].includes(view))listView();});
async function boot(){
 const meta=await Promise.all(['syllabus','chapters','papers','questions','topics','coverage','revision','keywords','mock'].map(data));
 [syllabus,chapters,papers,hist,topics,coverage,revision,aliases,blueprints]=meta;
 papers=idx(papers);hist=idx(hist);const parts=await Promise.all(entries(syllabus.subjects).map(async([s])=>(await data('bank/'+s)).map((q,i)=>({...q,s,serial:i+1}))));
 bank=parts.flat();byId=idx(bank);for(const q of bank){q.search=searchText(q);for(const ref of q.evidence||[]){if(!practiceBySource.has(ref))practiceBySource.set(ref,q);}}
 stats={years:Object.fromEntries(entries(chapters).map(([s])=>[s,yearsOf(Object.values(hist).filter(h=>topics[h.topic].subject===s))]))};
 if(exam&&(!blueprints[exam.subject]||exam.sections.some(s=>[...s.mcqs,...s.blocks.flat()].some(id=>!byId[id])))){exam=null;persist(mockKey,null);}
 setupGroups();window.addEventListener('hashchange',route);route();
}
boot().catch(err=>{$('#results').innerHTML='<p class="alert">ତଥ୍ୟ ଖୋଲିପାରିଲା ନାହିଁ। ପୃଷ୍ଠାଟି ପୁଣି ଖୋଲନ୍ତୁ। '+esc(err.message)+'</p>';});

