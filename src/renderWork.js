// Use the shared renderer utilities so client and Node use the same implementation
const renderer = require('./lib/renderer');
// Bundle the resume JSON so webpack watches it and HMR updates it
const resume = require('./data/resume.json');
const exportClient = require('./lib/exportClient');

function renderAll(res) {
  renderer.renderAllToDom(document, res);
  // install export buttons (visible in page, hidden in print via CSS)
  try{ exportClient.installExportButtons(res); }catch(e){/* noop for server env */}
}

// initial render
renderAll(resume);

if (module && module.hot) {
  module.hot.accept('./data/resume.json', () => {
    const updated = require('./data/resume.json');
    renderAll(updated);
    console.debug('HMR: resume.json updated and re-rendered');
  });
}

module.exports = { renderWork: renderAll, parseInline: renderer.parseInline };
