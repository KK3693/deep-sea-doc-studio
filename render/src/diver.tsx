// Scuba diver, side view facing LEFT, outlined flat style matched to the reference divers
// (dark wetsuit, mask with glass highlight, silver tank, BCD with yellow accents, long yellow fins, bubbles).
import React from 'react';
import {useCurrentFrame, random} from 'remotion';
import {C} from './kit';

export const Diver: React.FC<{x: number; y: number; scale?: number; flip?: boolean; rot?: number; kick?: number; lit?: number; rimSide?: 1 | -1; bubbles?: boolean; id?: string}> = ({x, y, scale = 1, flip = false, rot = 0, kick = 1, lit = 1, rimSide = -1, bubbles = true, id = 'dv'}) => {
	const f = useCurrentFrame();
	const k1 = Math.sin(f / 9) * 10 * kick, k2 = Math.sin(f / 9 + Math.PI) * 10 * kick;
	const L = (r: number, g: number, b: number) => `rgb(${Math.round(r * lit)},${Math.round(g * lit)},${Math.round(b * lit)})`;
	const suit = L(30, 40, 48), suit2 = L(46, 60, 70), bcd = L(22, 26, 30);
	const st = {stroke: C.line, strokeWidth: 6 / scale, strokeLinejoin: 'round' as const};
	const Leg: React.FC<{a: number; far?: boolean}> = ({a, far}) => (
		<g transform={`rotate(${a} 0 40)`} opacity={far ? 0.85 : 1}>
			<path d="M -34 30 L 24 30 L 30 190 Q 30 214 10 220 L -20 220 Q -36 210 -36 190 Z" fill={far ? suit : suit2} {...st} />
			<g transform="rotate(-8 -4 210)">
				<path d="M -26 206 L 20 206 L 26 330 Q 26 346 10 350 L -16 350 Q -30 344 -30 328 Z" fill={far ? suit : suit2} {...st} />
				{/* fin */}
				<path d="M -30 336 L 28 336 L 70 560 Q 40 590 -4 584 Q -46 576 -60 548 Z" fill={far ? '#B8901F' : C.yellow} {...st} />
				<path d="M -12 360 L -30 548 M 14 360 L 40 556" stroke="#000" strokeOpacity={0.2} strokeWidth={6} />
			</g>
		</g>
	);
	return (
		<g transform={`translate(${x} ${y}) rotate(${rot}) scale(${flip ? -scale : scale} ${scale})`}>
			<Leg a={k2 + 4} far />
			{/* tank */}
			<rect x={22} y={-330} width={74} height={290} rx={34} fill={L(150, 158, 162)} {...st} />
			<rect x={34} y={-316} width={16} height={260} rx={8} fill="#FFFFFF" opacity={0.3 * lit} />
			<rect x={44} y={-362} width={30} height={40} rx={8} fill={L(90, 96, 100)} {...st} />
			{/* torso */}
			<path d="M -60 -300 Q -70 -170 -48 40 L 40 40 Q 46 -170 30 -300 Q -14 -330 -60 -300 Z" fill={suit} {...st} />
			{/* BCD */}
			<path d="M -66 -280 L 40 -280 L 46 -110 L -60 -110 Z" fill={bcd} {...st} />
			<rect x={-66} y={-200} width={112} height={18} fill={C.yellow} opacity={0.9} />
			<rect x={-58} y={-60} width={98} height={26} rx={6} fill="#111" {...st} />
			<Leg a={k1 - 4} />
			{/* arm reaching forward */}
			<path d="M -40 -270 Q -110 -220 -130 -150 Q -138 -126 -116 -120 Q -96 -150 -36 -200 Z" fill={suit2} {...st} />
			<circle cx={-124} cy={-130} r={20} fill={L(40, 44, 48)} {...st} />
			{/* head: hood, mask, regulator */}
			<circle cx={-10} cy={-370} r={56} fill={suit} {...st} />
			<rect x={-78} y={-398} width={56} height={40} rx={12} fill="url(#mask)" {...st} />
			<defs>
				<linearGradient id="mask" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#9FE6F0" /><stop offset="0.5" stopColor="#2A6E7C" /><stop offset="1" stopColor="#0E2A33" /></linearGradient>
			</defs>
			<path d="M -70 -392 L -52 -364" stroke="#FFFFFF" strokeWidth={5} opacity={0.7} />
			<rect x={-90} y={-346} width={30} height={26} rx={8} fill="#222" {...st} />
			<path d="M -62 -334 Q -10 -300 30 -340" fill="none" stroke="#111" strokeWidth={10} />
			{/* rim light */}
			<path d={rimSide < 0 ? 'M -64 -410 Q -70 -380 -66 -350' : 'M 44 -410 Q 50 -380 46 -350'} stroke={C.rim} strokeWidth={6} opacity={0.6} fill="none" strokeLinecap="round" />
			<path d={rimSide < 0 ? 'M -66 -280 Q -72 -150 -52 30' : 'M 96 -300 Q 100 -180 96 -50'} stroke={C.rim} strokeWidth={6} opacity={0.45} fill="none" strokeLinecap="round" />
			{bubbles && [0, 1, 2, 3, 4, 5].map((i) => {
				const q = ((f / 50 + i / 6) % 1);
				return <circle key={i} cx={-90 + Math.sin(q * 9 + i) * 14} cy={-360 - q * 520} r={8 + q * 12 + random(id + i) * 5} fill="none" stroke="#DFF7FB" strokeWidth={4} opacity={0.7 * (1 - q)} />;
			})}
		</g>
	);
};
