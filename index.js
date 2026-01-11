import './index.css';
import '/images/github.svg';
import '/images/linkedin.svg';
import '/images/phone.svg';
import '/images/email.svg';

// bootstrap app
import('./src/modules/app/index.js').then(mod => {}).catch(e => console.warn('app bootstrap failed', e));