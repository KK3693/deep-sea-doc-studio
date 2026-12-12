import React from 'react';
import {Composition} from 'remotion';
import {Full, FULL_FRAMES} from './Full';
import {ThumbShark} from './ThumbShark';

// Episode: the documentary, timed by src/fulltl.json (written by tools/voice.py).
// Thumbnail: a clean frame of the animal for thumbnail work.
export const Root: React.FC = () => (
	<>
		<Composition id="Episode" component={Full} durationInFrames={FULL_FRAMES} fps={30} width={2560} height={1440} />
		<Composition id="Thumbnail" component={ThumbShark} durationInFrames={30} fps={30} width={2560} height={1440} />
	</>
);
