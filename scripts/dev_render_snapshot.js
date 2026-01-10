// Render index.html with src/data/resume.json into a snapshot and print the first company names.
const fs = require('fs');
const path = require('path');
const { JSDOM } = require('jsdom');

const input = path.resolve(process.argv[2] || 'index.html');
const out = path.resolve(process.argv[3] || '/tmp/resume_snapshot.html');
const dataPath = path.resolve('src/data/resume.json');

function formatDate(d) {
  if (!d) return '';
  if (d === 'present') return 'Present';
  const [y, m] = d.split('-');
  const monthNames = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  return `${monthNames[Number(m)-1]} ${y}`;
}
function computeDuration(start, end) {
  try{
    const s = new Date(start+'-01');
    const e = end === 'present' ? new Date() : new Date(end+'-01');
    let months = (e.getFullYear()-s.getFullYear())*12 + (e.getMonth()-s.getMonth());
    const years = Math.floor(months/12);
    months = months%12;
    const parts=[]; if(years) parts.push(`${years} yr${years>1?'s':''}`); if(months) parts.push(`${months} mo${months>1?'s':''}`);
    return parts.length?parts.join(', '):'0 mo';
  }catch(e){return '';}
}

function parseInline(document, text){
  const frag = document.createDocumentFragment();
  let i=0;
  const patterns = [
    {type:'link', re:/\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)/y},
    {type:'code', re:/`([^`]+)`/y},
    {type:'mark', re:/==([^=]+)==/y},
    {type:'strong', re:/\*\*([^*]+)\*\*/y},
    {type:'em', re:/\*([^*]+)\*/y}
  ];
  while(i<text.length){
    let matched=false;
    for(const p of patterns){ p.re.lastIndex = i; const m = p.re.exec(text); if(m && m.index === i){ const content = m[1]; let node; switch(p.type){
      case 'link': node = document.createElement('a'); node.href=m[2]; node.textContent=content; break;
      case 'code': node = document.createElement('code'); node.textContent=content; break;
      case 'mark': node = document.createElement('mark'); node.textContent=content; break;
      case 'strong': node = document.createElement('strong'); node.textContent=content; break;
      case 'em': node = document.createElement('em'); node.textContent=content; break;
    }
    frag.appendChild(node); i = p.re.lastIndex; matched = true; break; }}
    if(!matched){ const nextSpecial = text.slice(i).search(/(\[|`|==|\*\*)/); if(nextSpecial===-1){ frag.appendChild(document.createTextNode(text.slice(i))); break;} else{ frag.appendChild(document.createTextNode(text.slice(i,i+nextSpecial))); i += nextSpecial; }}
  }
  return frag;
}

function renderToDom(document, resume){
  const dl = document.querySelector('main section:nth-of-type(3) dl');
  if(!dl) return;
  dl.innerHTML = '';
  resume.workExperience.forEach(entry=>{
    const dt = document.createElement('dt');
    const h4 = document.createElement('h4');
    const a = document.createElement('a'); a.href = entry.url||'#'; a.textContent = entry.company; h4.appendChild(a);
    const sub = document.createElement('sub'); const small = document.createElement('small'); const time = document.createElement('time');
    time.textContent = `${formatDate(entry.start)} - ${entry.end==='present'?'Present':formatDate(entry.end)}`;
    small.appendChild(time); sub.appendChild(small); h4.appendChild(document.createTextNode(' ')); h4.appendChild(sub); dt.appendChild(h4);

    const dd = document.createElement('dd'); const role = document.createElement('em'); role.textContent = entry.role; dd.appendChild(role);
    dd.appendChild(document.createTextNode(' ')); const dur = document.createElement('sub'); dur.innerHTML = `<small>(${computeDuration(entry.start, entry.end)})</small>`; dd.appendChild(dur);
    const ul = document.createElement('ul');
    entry.bullets.forEach(b=>{ const li = document.createElement('li'); li.appendChild(parseInline(document, b)); ul.appendChild(li); });
    dd.appendChild(ul);
    dl.appendChild(dt); dl.appendChild(dd);
  });
}

(async ()=>{
  const html = fs.readFileSync(input,'utf8');
  const resume = JSON.parse(fs.readFileSync(dataPath,'utf8'));
  const dom = new JSDOM(html);
  renderToDom(dom.window.document, resume);
  fs.writeFileSync(out, dom.serialize(), 'utf8');
  console.log('Wrote snapshot to', out);
  // print first company in snapshot
  const firstCompany = dom.window.document.querySelector('main section:nth-of-type(3) dl dt h4 a');
  console.log('First company in rendered snapshot:', firstCompany && firstCompany.textContent);
})();
