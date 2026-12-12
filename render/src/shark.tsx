// Oceanic whitetip v2: anatomically drawn side view facing LEFT.
// Realism fixes vs v1: sharper silhouette with concave trailing edges, brow line + eye socket, heavier outline,
// jagged countershading, scars + mottled tips, belly shadow for volume, and a REAL side-view swim:
// the tail sweeps toward/away from camera (foreshortening), not up/down.
import React from 'react';
import {useCurrentFrame} from 'remotion';
import {C} from './kit';

const BODY = 'M 0 6 C 6 -30 70 -74 190 -94 C 270 -106 330 -106 420 -104 C 560 -100 700 -66 820 -32 L 862 -24 L 862 20 L 820 26 C 740 36 680 52 620 66 C 520 92 430 110 340 110 C 250 110 180 98 120 78 C 70 62 34 46 14 30 C 2 22 -2 14 0 6 Z';
const BELLY = 'M 14 30 C 60 36 90 28 130 40 L 150 31 L 176 45 C 220 47 262 40 300 50 L 322 42 L 346 55 C 420 57 500 50 580 53 L 610 45 L 640 57 C 720 47 790 33 862 14 L 862 20 L 820 26 C 740 36 680 52 620 66 C 520 92 430 110 340 110 C 250 110 180 98 120 78 C 70 62 34 46 14 30 Z';
const DORSAL = 'M 330 -103 C 345 -190 395 -268 452 -276 C 500 -282 520 -240 512 -200 C 506 -160 520 -130 560 -99 Z';
const PECT = 'M 290 70 C 330 140 410 250 520 318 C 560 342 600 336 604 304 C 606 280 586 262 560 248 C 500 214 440 160 400 84 Z';
const PELVIC = 'M 640 60 C 652 92 680 112 712 112 C 706 92 692 74 676 58 Z';
const D2 = 'M 770 -46 C 778 -70 800 -78 812 -70 C 808 -58 812 -46 824 -38 Z';
const ANAL = 'M 770 34 C 780 58 800 66 814 60 C 810 50 812 40 822 30 Z';
const TAIL = 'M 856 -26 C 900 -80 950 -160 1002 -214 C 1018 -228 1036 -222 1028 -200 C 1006 -136 978 -70 968 -12 C 990 30 1014 74 1024 104 C 1030 122 1012 126 998 112 C 960 80 910 44 856 20 Z';
// blotchy white-tip masks (applied inside each fin's clip)
const TIP_D = 'M 300 -320 L 600 -320 L 600 -222 C 570 -214 556 -230 536 -218 C 520 -208 500 -226 482 -214 C 462 -202 446 -220 424 -210 C 404 -200 392 -222 372 -214 L 300 -212 Z';
const TIP_P = 'M 486 262 C 506 280 520 266 540 282 C 556 294 574 276 590 284 C 604 290 612 270 630 276 L 680 380 L 440 380 Z';
const TIP_V = 'M 668 90 C 680 98 690 90 700 98 C 708 102 716 96 724 100 L 740 140 L 650 140 Z';
const TIP_TU = 'M 970 -160 C 984 -170 992 -154 1006 -164 C 1018 -172 1030 -160 1042 -168 L 1070 -260 L 940 -260 Z';
const TIP_TL = 'M 980 62 C 992 72 1002 60 1014 70 L 1050 150 L 950 150 Z';

type Props = {x: number; y: number; scale?: number; lit?: number; bodyOpacity?: number; tipGlow?: number; swim?: number; rim?: string; id?: string; haze?: number; mouth?: number};
export const Whitetip: React.FC<Props> = ({x, y, scale = 1, lit = 1, bodyOpacity = 1, tipGlow = 0, swim = 1, rim = C.key, id = 'wt', haze = 0, mouth = 0.15}) => {
	const f = useCurrentFrame();
	const ph = f / 11; // tail beat ~0.45 Hz: slow cruising
	const sweep = Math.cos(ph) * swim;
	const tailSx = 0.66 + 0.34 * Math.abs(Math.cos(ph * 1)) ; // foreshortening as the tail swings toward/away
	const tailSkew = sweep * 6;
	const pitch = Math.sin(f / 47) * 1.2;
	const pectA = Math.sin(f / 31) * 2.5;
	const W6 = 6 / scale;
	const st = {stroke: C.line, strokeWidth: W6, strokeLinejoin: 'round' as const};
	const L = (r: number, g: number, b: number) => `rgb(${Math.round(r * lit)},${Math.round(g * lit)},${Math.round(b * lit)})`;
	const back = L(86, 80, 72), flank = L(122, 114, 102), belly = L(214, 212, 202), bellyShade = L(150, 150, 146);
	const tip = '#F5F6F1';
	return (
		<g transform={`translate(${x} ${y}) scale(${scale}) rotate(${pitch})`}>
			<defs>
				<linearGradient id={id + 'g'} x1="0" y1="0" x2="0" y2="1">
					<stop offset="0" stopColor={L(104, 98, 88)} />
					<stop offset="0.18" stopColor={back} />
					<stop offset="0.75" stopColor={flank} />
				</linearGradient>
				<linearGradient id={id + 'b'} x1="0" y1="0" x2="0" y2="1">
					<stop offset="0.3" stopColor={belly} />
					<stop offset="1" stopColor={bellyShade} />
				</linearGradient>
				<linearGradient id={id + 'f'} x1="0" y1="0" x2="1" y2="1">
					<stop offset="0" stopColor={flank} />
					<stop offset="1" stopColor={back} />
				</linearGradient>
				<clipPath id={id + 'cd'}><path d={DORSAL} /></clipPath>
				<clipPath id={id + 'cp'}><path d={PECT} /></clipPath>
				<clipPath id={id + 'cv'}><path d={PELVIC} /></clipPath>
				<clipPath id={id + 'ct'}><path d={TAIL} /></clipPath>
				<clipPath id={id + 'cb'}><path d={BODY} /></clipPath>
				<linearGradient id={id + 'fall'} x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#000" stopOpacity={0} /><stop offset="1" stopColor="#000" stopOpacity={0.36} /></linearGradient>
				<filter id={id + 'mb'} x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="5" /></filter>
				<radialGradient id={id + 'sh'}><stop offset="0" stopColor="#000" stopOpacity={0.16} /><stop offset="1" stopColor="#000" stopOpacity={0} /></radialGradient>
				<radialGradient id={id + 'glow'}>
					<stop offset="0" stopColor="#FFFFFF" stopOpacity={0.9} />
					<stop offset="1" stopColor="#BFF4FA" stopOpacity={0} />
				</radialGradient>
			</defs>
			<g opacity={bodyOpacity}>
				{/* far pectoral, in shadow */}
				<g transform={`rotate(${-5 + pectA} 340 70) translate(-34 -10)`}>
					<path d={PECT} fill={L(60, 56, 50)} {...st} />
				</g>
				{/* tail: sweeps toward/away from the camera */}
				<g transform={`translate(860 0) skewY(${tailSkew}) scale(${tailSx} 1) translate(-860 0)`}>
					<path d={TAIL} fill={`url(#${id}f)`} {...st} />
					<path d={TAIL} fill="#000" opacity={0.22} />{/* V2: darker tail end for volume */}
					<g clipPath={`url(#${id}ct)`}>
						<path d={TIP_TU} fill={tip} /><path d={TIP_TL} fill={tip} />
					</g>
					<path d={TAIL} fill="none" {...st} />
				</g>
				<path d={D2} fill={back} {...st} />
				<path d={ANAL} fill={flank} {...st} />
				<path d={DORSAL} fill={`url(#${id}f)`} {...st} />
				<g clipPath={`url(#${id}cd)`}><path d={TIP_D} fill={tip} /></g>
				<path d={DORSAL} fill="none" {...st} />
				{/* body */}
				<path d={BODY} fill={`url(#${id}g)`} />
				<g clipPath={`url(#${id}cb)`}>
					<path d={BELLY} fill={`url(#${id}b)`} />
					{/* volume: soft shadow under the pectoral and along the lower flank */}
					<ellipse cx={380} cy={104} rx={190} ry={22} fill={`url(#${id}sh)`} />
					<rect x={500} y={-140} width={400} height={300} fill={`url(#${id}fall)`} />
					{/* mottling + scars */}
					{/* V2: soft mottling (dark + light blotches) so the flank isn't one flat fill */}
					<g filter={`url(#${id}mb)`}>
					{[[230, -58, 26, 11], [300, -30, 34, 12], [372, -70, 22, 9], [430, -18, 30, 10], [498, -56, 38, 13], [566, -24, 26, 9], [628, -62, 30, 11], [690, -30, 34, 11], [746, -52, 24, 9], [800, -26, 22, 8], [344, -8, 18, 6], [612, -6, 20, 7]].map(([cx, cy, rx, ry], i) => (
						<ellipse key={i} cx={cx} cy={cy} rx={rx} ry={ry} fill="#000" opacity={0.09 + 0.05 * (i % 3) / 2} />
					))}
					{[[268, -40, 20, 7], [410, -48, 24, 8], [536, -38, 26, 8], [662, -46, 20, 7], [770, -38, 18, 6]].map(([cx, cy, rx, ry], i) => (
						<ellipse key={'l' + i} cx={cx} cy={cy} rx={rx} ry={ry} fill="#EDE8DC" opacity={0.08} />
					))}
					</g>
					<path d="M 430 -34 l 64 -14 M 452 -16 l 58 -9 M 612 -44 l 40 -8" stroke="#EDE8DC" strokeWidth={3} opacity={0.35} strokeLinecap="round" />
				</g>
				<path d={BODY} fill="none" {...st} />
				{/* rim light along the back */}
				<path d="M 50 -44 C 120 -80 220 -96 330 -104 M 560 -99 C 680 -70 770 -46 820 -32" fill="none" stroke={rim} strokeWidth={6 / scale} opacity={0.65 * lit} strokeLinecap="round" />
				{/* head details: gills, eye socket, eye, brow, nostril, mouth */}
				{[0, 1, 2, 3, 4].map((i) => <path key={i} d={`M ${196 + i * 15} ${-34 + i * 2} Q ${204 + i * 15} 0 ${196 + i * 15} ${32 - i * 2}`} fill="none" stroke="#000" strokeOpacity={0.45} strokeWidth={4} strokeLinecap="round" />)}
				<ellipse cx={98} cy={-16} rx={20} ry={13} fill="#000" opacity={0.22} />
				<circle cx={98} cy={-16} r={9} fill="#050505" />
				<circle cx={101} cy={-19} r={2.6} fill="#FFFFFF" opacity={0.85} />
				<path d="M 22 -4 q 6 -6 14 -2" fill="none" stroke="#000" strokeOpacity={0.5} strokeWidth={3} strokeLinecap="round" />
				<path d={`M 34 40 C 64 ${46 + mouth * 14} 96 ${52 + mouth * 16} 126 58`} fill="none" stroke={C.line} strokeWidth={5} strokeLinecap="round" />
				{mouth > 0.2 && [52, 68, 84, 100].map((tx, i) => (
					<path key={i} d={`M ${tx} ${45 + i * 3.5} l 4 ${5 + mouth * 4} l 4 ${-5 - mouth * 4} Z`} fill="#F2EFE6" opacity={0.75} />
				))}
				<path d={PELVIC} fill={flank} {...st} />
				<g clipPath={`url(#${id}cv)`}><path d={TIP_V} fill={tip} /></g>
				<path d={PELVIC} fill="none" {...st} />
				{/* near pectoral */}
				<g transform={`rotate(${pectA} 340 70)`}>
					<path d={PECT} fill={`url(#${id}f)`} {...st} />
					<g clipPath={`url(#${id}cp)`}><path d={TIP_P} fill={tip} /></g>
					<path d={PECT} fill="none" {...st} />
				</g>
			</g>
			{/* fin tips seen alone in the dark (cold open) */}
			{tipGlow > 0 && (
				<g>
					{bodyOpacity < 0.05 && (
						<g>
							<g clipPath={`url(#${id}cd)`}><path d={TIP_D} fill={tip} /></g>
							<g transform={`rotate(${pectA} 340 70)`}><g clipPath={`url(#${id}cp)`}><path d={TIP_P} fill={tip} /></g></g>
							<g transform={`translate(860 0) skewY(${tailSkew}) scale(${tailSx} 1) translate(-860 0)`}><g clipPath={`url(#${id}ct)`}><path d={TIP_TU} fill={tip} /><path d={TIP_TL} fill={tip} /></g></g>
						</g>
					)}
					<g opacity={tipGlow}>
						<circle cx={452} cy={-248} r={80} fill={`url(#${id}glow)`} />
						<circle cx={572} cy={300} r={80} fill={`url(#${id}glow)`} />
						<circle cx={1010} cy={-196} r={64} fill={`url(#${id}glow)`} />
						<circle cx={1000} cy={96} r={58} fill={`url(#${id}glow)`} />
					</g>
				</g>
			)}
			{haze > 0 && <path d={BODY} fill="#0E3440" opacity={haze} />}
		</g>
	);
};
