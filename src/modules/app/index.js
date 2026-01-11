// Client bootstrap for the resume site
// Responsibilities:
// - Import the bundled resume JSON
// - Use renderer module to populate the DOM
// - Install export buttons
// - Wire HMR for resume.json

const renderer = require('../renderer');
const exporter = require('../export');
const resume = require('../../data/resume.json');

function boot() {
  renderer.renderAllToDom(document, resume);
  try { exporter.installExportButtons(resume); exporter.installPrintHandlers(); } catch (e) { /* noop */ }
}

boot();

if (module && module.hot) {
  module.hot.accept('../../data/resume.json', () => {
    const existingHeader = document.querySelector('header');
    if (existingHeader) existingHeader.remove();
    const main = document.querySelector('main');
    if (main) main.innerHTML = '';
    const updated = require('../../data/resume.json');
    renderer.renderAllToDom(document, updated);
    try { exporter.installExportButtons(updated); exporter.installPrintHandlers(); } catch (e) {}
    console.debug('HMR: resume.json updated and re-rendered (app)');
  });
}

module.exports = { boot };
