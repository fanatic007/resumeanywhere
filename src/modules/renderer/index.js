// Use shared utils
const utils = require('../../lib/utils');

function renderWorkToDom(document, resume) {
  const dl = document.querySelector('main section:nth-of-type(3) dl') || document.getElementById('work-dl');
  if (!dl) return;
  dl.innerHTML = '';

  (resume.workExperience || []).forEach(entry => {
    const dt = document.createElement('dt');
    const h4 = document.createElement('h4');

    const a = document.createElement('a');
    a.href = entry.url || '#';
    a.target = '_blank';
    a.rel = 'noopener';
    a.textContent = entry.company;
    h4.appendChild(a);

    const sub = document.createElement('sub');
    const small = document.createElement('small');
    const time = document.createElement('time');
    time.textContent = `${utils.formatDate(entry.start)} - ${entry.end === 'present' ? 'Present' : utils.formatDate(entry.end)}`;
    small.appendChild(time);
    sub.appendChild(small);
    h4.appendChild(document.createTextNode(' '));
    h4.appendChild(sub);
    dt.appendChild(h4);

    const dd = document.createElement('dd');
    const role = document.createElement('em');
    role.textContent = entry.role;
    dd.appendChild(role);
    dd.appendChild(document.createTextNode(' '));
    const dur = document.createElement('sub');
    dur.innerHTML = `<small>(${utils.computeDuration(entry.start, entry.end)})</small>`;
    dd.appendChild(dur);

    const ul = document.createElement('ul');
    (entry.bullets || []).forEach(b => {
      const li = document.createElement('li');
      li.appendChild(utils.parseInline(document, b));
      ul.appendChild(li);
    });
    dd.appendChild(ul);

    dl.appendChild(dt);
    dl.appendChild(dd);
  });

  try {
    const metaUI = (typeof document !== 'undefined' && document.getElementById('export-buttons')) || document.querySelector('main section:nth-of-type(3) summary');
    if (metaUI) {
      let badge = document.getElementById('dev-resume-render-status');
      const now = new Date().toLocaleTimeString();
      if (!badge) {
        badge = document.createElement('span');
        badge.id = 'dev-resume-render-status';
        badge.style.marginLeft = '8px';
        badge.style.fontSize = '0.8em';
        badge.style.color = '#666';
        metaUI.appendChild(badge);
      }
      badge.textContent = `Rendered: ${now}`;
      // do not add data attributes to the printable DOM; keep badge only in meta UI
    }
  } catch (e) {
    // ignore in non-browser env
  }
}

function renderSummaryToDom(document, resume) {
  const p = document.getElementById('summary-content');
  if (!p) return;
  p.innerHTML = '';
  p.appendChild(utils.parseInline(document, resume.summary || ''));
}

function renderSkillsToDom(document, resume) {
  const ul = document.getElementById('skills-list');
  if (!ul) return;
  ul.innerHTML = '';
  (resume.skills || []).forEach((s, idx) => {
    const li = document.createElement('li');
    const label = document.createElement('label');
    label.setAttribute('for', `skill-${idx}`);
    label.textContent = s.name;
    const meter = document.createElement('meter');
    meter.id = `skill-${idx}`;
    meter.min = 0; meter.max = 10; meter.value = s.value || 0;
    li.appendChild(label);
    li.appendChild(meter);
    ul.appendChild(li);
  });
}

function renderCertsProjectsToDom(document, resume) {
  const container = document.getElementById('certs-projects');
  if (!container) return;
  container.innerHTML = '';
  const certs = document.createElement('div');
  const proj = document.createElement('div');
  certs.innerHTML = '<h4>Certifications</h4>';
  const cul = document.createElement('ul');
  (resume.certifications || []).forEach(c => { const li = document.createElement('li'); li.textContent = c; cul.appendChild(li); });
  certs.appendChild(cul);

  proj.innerHTML = '<h4>Open Projects</h4>';
  const pul = document.createElement('ul');
  (resume.projects || []).forEach(pj => { const li = document.createElement('li'); const a = document.createElement('a'); a.href = pj.link; a.target = '_blank'; a.textContent = pj.name + ': ' + pj.desc; li.appendChild(a); pul.appendChild(li); });
  proj.appendChild(pul);

  container.appendChild(certs);
  container.appendChild(proj);
}

function renderEducationToDom(document, resume) {
  const container = document.getElementById('education');
  if (!container) return;
  container.innerHTML = '';
  (resume.education || []).forEach(ed => {
    const h4 = document.createElement('h4');
    h4.textContent = ed.degree;
    const sub = document.createElement('sub');
    const small = document.createElement('small');
    small.textContent = `${utils.formatDate(ed.start)} - ${utils.formatDate(ed.end)}`;
    sub.appendChild(small);
    h4.appendChild(sub);
    const em = document.createElement('em');
    em.textContent = ed.inst;
    container.appendChild(h4);
    container.appendChild(em);
    const div = document.createElement('div');
    div.className = 'd-flex';
    const left = document.createElement('div');
    const right = document.createElement('div');
    const ul1 = document.createElement('ul');
    const ul2 = document.createElement('ul');
    (ed.details || []).forEach((d, i) => {
      if (i % 2 === 0) ul1.appendChild(document.createElement('li')).textContent = d;
      else ul2.appendChild(document.createElement('li')).textContent = d;
    });
    left.appendChild(ul1);
    right.appendChild(ul2);
    div.appendChild(left);
    div.appendChild(right);
    container.appendChild(div);
  });
}

function renderAllToDom(document, resume) {
  renderSummaryToDom(document, resume);
  renderSkillsToDom(document, resume);
  renderWorkToDom(document, resume);
  renderCertsProjectsToDom(document, resume);
  renderEducationToDom(document, resume);
}

module.exports = {
  renderAllToDom
};
