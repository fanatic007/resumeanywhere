// Shared small utilities used by modules

function parseInline(document, text) {
  const frag = document.createDocumentFragment();
  if (!text) return frag;
  let i = 0;
  const patterns = [
    { type: 'link', re: /\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)/y },
    { type: 'code', re: /`([^`]+)`/y },
    { type: 'mark', re: /==([^=]+)==/y },
    { type: 'strong', re: /\*\*([^*]+)\*\*/y },
    { type: 'em', re: /\*([^*]+)\*/y }
  ];

  while (i < text.length) {
    let matched = false;
    for (const p of patterns) {
      p.re.lastIndex = i;
      const m = p.re.exec(text);
      if (m && m.index === i) {
        const content = m[1];
        let node;
        switch (p.type) {
          case 'link':
            node = document.createElement('a');
            node.href = m[2];
            node.target = '_blank';
            node.rel = 'noopener';
            node.textContent = content;
            break;
          case 'code':
            node = document.createElement('code');
            node.textContent = content;
            break;
          case 'mark':
            node = document.createElement('mark');
            node.textContent = content;
            break;
          case 'strong':
            node = document.createElement('strong');
            node.textContent = content;
            break;
          case 'em':
            node = document.createElement('em');
            node.textContent = content;
            break;
        }
        frag.appendChild(node);
        i = p.re.lastIndex;
        matched = true;
        break;
      }
    }
    if (!matched) {
      const nextSpecial = text.slice(i).search(/(\[|`|==|\*\*)/);
      if (nextSpecial === -1) {
        frag.appendChild(document.createTextNode(text.slice(i)));
        break;
      } else {
        frag.appendChild(document.createTextNode(text.slice(i, i + nextSpecial)));
        i += nextSpecial;
      }
    }
  }
  return frag;
}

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

module.exports = { parseInline, formatDate, computeDuration };
