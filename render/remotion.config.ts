import {Config} from '@remotion/cli/config';
// Remotion downloads its own render browser (Chrome Headless Shell) the first time; 1-DOCTOR does this.
Config.setChromiumOpenGlRenderer('swangle');
