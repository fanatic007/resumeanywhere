// Use shared utils
const utils = require('../../lib/utils');

function cloneTemplate(document, templateId) {
  const script = document.getElementById(templateId);
  if (!script) return null;
  return script.textContent;
}

function interpolate(template, data) {
  return template.replace(/\{\{([^}]+)\}\}/g, (match, path) => {
    const keys = path.split(/[\.\[\]]+/).filter(k => k);
    let value = data;
    for (const key of keys) {
      if (value && typeof value === 'object') {
        value = value[key];
      } else {
        value = undefined;
        break;
      }
    }
    return value || '';
  });
}

function renderWorkToDom(container, resume) {
  const dl = container.ownerDocument.createElement('dl');
  dl.id = 'work-dl';
  container.appendChild(dl);
  dl.innerHTML = '';

  (resume.workExperience || []).forEach(entry => {
    const tpl = cloneTemplate(container.ownerDocument, 'tpl-work-entry');
    if (tpl) {
      const dates = `${utils.formatDate(entry.start)} - ${entry.end === 'present' ? 'Present' : utils.formatDate(entry.end)}`;
      const duration = utils.computeDuration(entry.start, entry.end);
      const bulletsHtml = (entry.bullets || []).map(b => `<li>${utils.parseInline(container.ownerDocument, b)}</li>`).join('');
      const html = interpolate(tpl, { url: entry.url || '#', company: entry.company, dates, role: entry.role, duration, bulletsHtml });
      const tempDiv = container.ownerDocument.createElement('div');
      tempDiv.innerHTML = html;
      Array.from(tempDiv.childNodes).forEach(node => dl.appendChild(node));
    }
  });
}

function renderSummaryToDom(document, resume) {
  const p = document.getElementById('summary-content');
  if (!p) return;
  p.innerHTML = '';
  p.innerHTML = utils.parseInline(document, resume.summary || '');
}

function renderSkillsToDom(container, resume) {
  container.innerHTML = '';
  const skills = resume.skills;

  // Backward compatibility: if skills is an array, render legacy layout
  if (Array.isArray(skills)) {
    const ul = container.ownerDocument.createElement('ul');
    ul.className = 'skills';
    container.appendChild(ul);
    (skills || []).forEach((s) => {
      const tpl = cloneTemplate(container.ownerDocument, 'tpl-strength-item');
      if (tpl) {
        const name = typeof s === 'string' ? s : s.name;
        const html = interpolate(tpl, { name });
        const tempDiv = container.ownerDocument.createElement('div');
        tempDiv.innerHTML = html;
        ul.appendChild(tempDiv.firstElementChild);
      }
    });
    return;
  }

  const technical = (skills && skills.technical) || [];
  const practices = (skills && skills.practices) || [];

  const grid = container.ownerDocument.createElement('div');
  grid.className = 'skills-grid';
  container.appendChild(grid);

  // Render Technical Stack using templates
  if (technical.length) {
    const card = container.ownerDocument.createElement('div');
    card.className = 'skills-card';
    const heading = container.ownerDocument.createElement('h4');
    heading.textContent = 'Technical Stack';
    card.appendChild(heading);

    const itemsHtml = technical.map((item) => {
      if (typeof item === 'object' && item.label && item.value) {
        const tpl = cloneTemplate(container.ownerDocument, 'tpl-tech-item');
        return tpl ? interpolate(tpl, { label: item.label, value: item.value }) : '';
      }
      return '';
    }).join('');

    const dlTpl = cloneTemplate(container.ownerDocument, 'tpl-tech-stack');
    if (dlTpl) {
      const html = interpolate(dlTpl, { itemsHtml });
      const tempDiv = container.ownerDocument.createElement('div');
      tempDiv.innerHTML = html;
      card.appendChild(tempDiv.firstElementChild);
    }
    grid.appendChild(card);
  }

  // Render Core Strengths & Practices using templates
  if (practices.length) {
    const card = container.ownerDocument.createElement('div');
    card.className = 'skills-card';
    const heading = container.ownerDocument.createElement('h4');
    heading.textContent = 'Core Strengths & Practices';
    card.appendChild(heading);

    const itemsHtml = practices.map((item) => {
      if (typeof item === 'object' && item.label && item.value) {
        const tpl = cloneTemplate(container.ownerDocument, 'tpl-tech-item');
        return tpl ? interpolate(tpl, { label: item.label, value: item.value }) : '';
      }
      return '';
    }).join('');

    const dlTpl = cloneTemplate(container.ownerDocument, 'tpl-tech-stack');
    if (dlTpl) {
      const html = interpolate(dlTpl, { itemsHtml });
      const tempDiv = container.ownerDocument.createElement('div');
      tempDiv.innerHTML = html;
      card.appendChild(tempDiv.firstElementChild);
    }
    grid.appendChild(card);
  }
}

function renderCertsProjectsToDom(container, resume) {
  const div = container.ownerDocument.createElement('div');
  div.id = 'certs-projects';
  container.appendChild(div);
  div.innerHTML = '';
  const certs = container.ownerDocument.createElement('div');
  const proj = container.ownerDocument.createElement('div');
  certs.innerHTML = '<h4>Certifications</h4>';
  const cul = container.ownerDocument.createElement('ul');
  (resume.certifications || []).forEach(c => {
    const tpl = cloneTemplate(container.ownerDocument, 'tpl-cert-item');
    if (tpl) {
      const html = interpolate(tpl, { text: c });
      const li = container.ownerDocument.createElement('div');
      li.innerHTML = html;
      cul.appendChild(li.firstElementChild);
    }
  });
  certs.appendChild(cul);

  proj.innerHTML = '<h4>Open Projects</h4>';
  const pul = container.ownerDocument.createElement('ul');
  (resume.projects || []).forEach(pj => {
    const tpl = cloneTemplate(container.ownerDocument, 'tpl-project-item');
    if (tpl) {
      const html = interpolate(tpl, pj);
      const li = container.ownerDocument.createElement('div');
      li.innerHTML = html;
      pul.appendChild(li.firstElementChild);
    }
  });
  proj.appendChild(pul);

  div.appendChild(certs);
  div.appendChild(proj);
}

function renderEducationToDom(container, resume) {
  const ul = container.ownerDocument.createElement('ul');
  ul.id = 'education';
  container.appendChild(ul);
  ul.innerHTML = '';
  (resume.education || []).forEach(ed => {
    const tpl = cloneTemplate(container.ownerDocument, 'tpl-education-item');
    if (tpl) {
      const dates = `${utils.formatDate(ed.start)} - ${utils.formatDate(ed.end)}`;
      const html = interpolate(tpl, { degree: ed.degree, dates, inst: ed.inst, details: (ed.details || []).join(', ') });
      const tempDiv = container.ownerDocument.createElement('div');
      tempDiv.innerHTML = html;
      Array.from(tempDiv.childNodes).forEach(node => ul.appendChild(node));
    }
  });
}

function renderParagraph(container, content) {
  container.innerHTML = '';
  const p = container.ownerDocument.createElement('p');
  p.innerHTML = utils.parseInline(container.ownerDocument, content || '');
  container.appendChild(p);
}

function renderList(container, items) {
  container.innerHTML = '';
  const ul = container.ownerDocument.createElement('ul');
  (items || []).forEach(item => {
    const li = container.ownerDocument.createElement('li');
    li.innerHTML = utils.parseInline(container.ownerDocument, item);
    ul.appendChild(li);
  });
  container.appendChild(ul);
}

function renderHeaderToDom(document, resume) {
  const body = document.body;
  const tpl = cloneTemplate(document, 'tpl-header');
  if (tpl) {
    const html = interpolate(tpl, resume);
    const div = document.createElement('div');
    div.innerHTML = html;
    const header = div.firstElementChild;
    body.insertBefore(header, body.firstChild);
  }
}

function renderAllToDom(document, resume) {
  renderHeaderToDom(document, resume);
  const main = document.querySelector('main');
  if (!main) return;
  main.innerHTML = '';
  (resume.sections || []).forEach(section => {
    const tpl = cloneTemplate(document, 'tpl-section');
    if (tpl) {
      const html = interpolate(tpl, section);
      const div = document.createElement('div');
      div.innerHTML = html;
      const sectionEl = div.firstElementChild;
      const contentDiv = sectionEl.querySelector(`#${section.id}`);
      if (contentDiv) {
        switch (section.type) {
          case 'paragraph':
            renderParagraph(contentDiv, resume[section.content]);
            break;
          case 'list':
            renderList(contentDiv, resume[section.content]);
            break;
          case 'skills':
            renderSkillsToDom(contentDiv, resume);
            break;
          case 'work':
            renderWorkToDom(contentDiv, resume);
            break;
          case 'certsProjects':
            renderCertsProjectsToDom(contentDiv, resume);
            break;
          case 'education':
            renderEducationToDom(contentDiv, resume);
            break;
        }
      }
      main.appendChild(sectionEl);
    }
  });
}

module.exports = {
  renderAllToDom
};
