import React from 'react';
import {AbsoluteFill} from 'remotion';
import {W, H, Fonts, Water, Overlay} from './kit';
import {Whitetip} from './shark';
// Clean shark frame for thumbnails (no titles): head on the right half, facing left.
export const ThumbShark: React.FC = () => (
	<AbsoluteFill style={{backgroundColor: '#000'}}><Fonts />
		<svg width={W} height={H}>
			<Water centre="#1E5563" edge="#030A0E" keyX={0.6} seed="th" rays={0.22} pool={0.7} />
			<Whitetip x={1150} y={820} scale={2.1} lit={1} mouth={0.3} id="th" />
			<Overlay vig={0.5} />
		</svg>
	</AbsoluteFill>
);
