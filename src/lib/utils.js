// Shared small utilities used by modules

function parseInline(document, text) {
  if (!text) return '';
  const escape = s => String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');

  // Order matters: links -> code -> mark -> strong -> bold
  let out = String(text);
  out = out.replace(/\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)/g, (m, t, url) => {
    return `<a href="${escape(url)}" target="_blank" rel="noopener">${escape(t)}</a>`;
  });
  out = out.replace(/`([^`]+)`/g, (m, c) => `<code>${escape(c)}</code>`);
  out = out.replace(/==([^=]+)==/g, (m, c) => `<mark>${escape(c)}</mark>`);
  out = out.replace(/\*\*([^*]+)\*\*/g, (m, c) => `<strong>${escape(c)}</strong>`);
  out = out.replace(/\*([^*]+)\*/g, (m, c) => `<b>${escape(c)}</b>`);
  return out;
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
