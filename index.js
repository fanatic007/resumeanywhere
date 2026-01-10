import './index.css';
import '/images/github.svg';
import '/images/linkedin.svg';
import '/images/phone.svg';
import '/images/email.svg';

import('./src/renderWork.js').then(mod => {
  // module will auto-render on DOMContentLoaded
}).catch(e => console.warn('renderWork load failed', e));