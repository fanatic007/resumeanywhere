// Client export module (moved to src/modules/export)
function stripInline(s = '') {
  s = s.replace(/\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)/g, (_, t, u) => `${t} (${u})`);
  s = s.replace(/\*\*([^*]+)\*\*/g, '$1');
  s = s.replace(/\*([^*]+)\*/g, '$1');
  s = s.replace(/==([^=]+)==/g, '$1');
  s = s.replace(/`([^`]+)`/g, '$1');
  return s.replace(/\s+/g, ' ').trim();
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

function buildTxt(resume){
  const lines = [];
  lines.push(resume.meta.name || '');
  if (resume.meta.title) lines.push(resume.meta.title);
  if (resume.meta.location) lines.push(resume.meta.location);
  if (resume.meta.contact) {
    if (resume.meta.contact.phone) lines.push(`Phone: ${resume.meta.contact.phone}`);
    if (resume.meta.contact.email) lines.push(`Email: ${resume.meta.contact.email}`);
  }
  if (resume.meta.links) {
    if (resume.meta.links.github) lines.push(`GitHub: ${resume.meta.links.github}`);
    if (resume.meta.links.linkedin) lines.push(`LinkedIn: ${resume.meta.links.linkedin}`);
  }
  lines.push('');
  if (resume.summary) { lines.push(stripInline(resume.summary)); lines.push(''); }
  if (resume.skills) {
    if (Array.isArray(resume.skills) && resume.skills.length) {
      lines.push('Skills:');
      lines.push(resume.skills.map(s=>s.name).join(', '));
      lines.push('');
    } else {
      // New format: label-value pairs for technical, plain strings for strengths
      const tech = (resume.skills.technical || []).map(s => {
        if (typeof s === 'object' && s.label && s.value) {
          return `${s.label}: ${s.value}`;
        }
        return typeof s === 'string' ? s : s.name;
      });
      const strengths = (resume.skills.practices || resume.skills.strengths || []).map(s => typeof s === 'string' ? s : (s.label && s.value ? `${s.label}: ${s.value}` : s.name));
      
      if (tech.length || strengths.length) {
        lines.push('Skills:');
        if (tech.length) {
          lines.push('  Technical Stack:');
          tech.forEach(t => lines.push(`    • ${t}`));
        }
        if (strengths.length) {
          lines.push('  Core Strengths & Practices:');
          strengths.forEach(s => lines.push(`    • ${s}`));
        }
        lines.push('');
      }
    }
  }
  if (resume.workExperience && resume.workExperience.length) {
    lines.push('Work Experience:');
    resume.workExperience.forEach(w => {
      lines.push(`- ${w.company} | ${w.role} | ${formatDate(w.start)} - ${w.end === 'present' ? 'Present' : formatDate(w.end)} | ${computeDuration(w.start,w.end)}`);
      (w.bullets || []).forEach(b => lines.push(`    • ${stripInline(b)}`));
      lines.push('');
    });
  }
  if (resume.certifications && resume.certifications.length) {
    lines.push('Certifications:');
    resume.certifications.forEach(c => lines.push(`    • ${stripInline(c)}`));
    lines.push('');
  }
  if (resume.projects && resume.projects.length) {
    lines.push('Projects:');
    resume.projects.forEach(p => lines.push(`    • ${p.name}: ${p.desc} (${p.link})`));
    lines.push('');
  }
  if (resume.education && resume.education.length) {
    lines.push('Education:');
    resume.education.forEach(e => {
      lines.push(`${e.degree}, ${e.inst} (${formatDate(e.start)} - ${formatDate(e.end)})`);
      (e.details || []).forEach(d => lines.push(`    • ${d}`));
      lines.push('');
    });
  }
  return lines.join('\n');
}

function buildCsv(resume){
  const csvRows = [];
  
  // Skills Section
  if (resume.skills) {
    csvRows.push('"SKILLS SECTION"');
    csvRows.push('"category","label","value"');
    
    if (Array.isArray(resume.skills)) {
      resume.skills.forEach(s => {
        const name = typeof s === 'string' ? s : s.name;
        csvRows.push(`"skill","","${String(name).replace(/"/g,'""')}"`);      });
    } else {
      (resume.skills.technical || []).forEach(s => {
        if (typeof s === 'object' && s.label && s.value) {
          csvRows.push(`"technical","${String(s.label).replace(/"/g,'""')}","${String(s.value).replace(/"/g,'""')}"`);        } else {
          const name = typeof s === 'string' ? s : s.name;
          csvRows.push(`"technical","","${String(name).replace(/"/g,'""')}"`);        }
      });
      (resume.skills.practices || resume.skills.strengths || []).forEach(s => {
        const label = (s && s.label) || '';
        const value = typeof s === 'string' ? s : (s.value || s.name);
        csvRows.push(`"practice","${String(label).replace(/"/g,'""')}","${String(value).replace(/"/g,'""')}"`);
      });
    }
    csvRows.push('');
  }
  
  // Work Experience Section
  csvRows.push('"WORK EXPERIENCE SECTION"');
  const header = ['company','role','start','end','duration','bullets','url'];
  csvRows.push(header.map(h=>`"${h}"`).join(','));
  (resume.workExperience || []).forEach(w => {
    const bullets = (w.bullets || []).map(b => stripInline(b)).join(' || ');
    const row = [w.company, w.role, w.start, w.end, computeDuration(w.start,w.end), bullets, w.url || ''];
    csvRows.push(row.map(c => `"${String(c).replace(/"/g,'""')}"`).join(','));
  });
  return csvRows.join('\n');
}

function filenameBase(resume){
  const name = (resume && resume.meta && resume.meta.name) ? resume.meta.name : 'resume';
  return name.replace(/\s+/g,'_').replace(/[^a-zA-Z0-9_\-\.]/g,'');
}

function downloadBlob(filename, content, type='text/plain'){
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = filename; document.body.appendChild(a); a.click(); a.remove(); URL.revokeObjectURL(url);
}

function installExportButtons(resume, holderId='export-buttons'){
  const holder = document.getElementById(holderId);
  if (!holder) return;
  let controls = holder.querySelector('.export-controls');
  if (!controls) { controls = document.createElement('div'); controls.className = 'export-controls'; holder.appendChild(controls); }
  controls.innerHTML = '';
  const txtBtn = document.createElement('button'); txtBtn.className = 'export-btn'; txtBtn.textContent = 'Download TXT'; txtBtn.addEventListener('click', () => downloadBlob(filenameBase(resume)+"_resume.txt", buildTxt(resume), 'text/plain'));
  const csvBtn = document.createElement('button'); csvBtn.className = 'export-btn'; csvBtn.textContent = 'Download CSV'; csvBtn.addEventListener('click', () => downloadBlob(filenameBase(resume)+"_work_experience.csv", buildCsv(resume), 'text/csv'));
  const pdfBtn = document.createElement('button'); pdfBtn.className = 'export-btn'; pdfBtn.textContent = 'Download PDF'; pdfBtn.addEventListener('click', () => window.print());
  controls.appendChild(txtBtn); controls.appendChild(csvBtn); controls.appendChild(pdfBtn);
  // also install print handlers for consistent print layout
  installPrintHandlers();
}

function installPrintHandlers(){
  // Move print behavior out of index.html into JS: open all details and set font sizes around print
  function onbeforeprint() {
    document.querySelectorAll('details').forEach(d => d.setAttribute('open', true));
    document.body.style.fontSize = '10pt';
  }
  function onafterprint() {
    document.body.style.fontSize = '14px';
  }
  try{
    window.removeEventListener('beforeprint', onbeforeprint);
    window.removeEventListener('afterprint', onafterprint);
  }catch(e){}
  window.addEventListener('beforeprint', onbeforeprint);
  window.addEventListener('afterprint', onafterprint);
}

module.exports = { buildTxt, buildCsv, installExportButtons, installPrintHandlers };
