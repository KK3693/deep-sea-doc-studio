// Scene test reel: 5 key scenes of the whitetip video, built from the v3 kit. One shot per sentence (long sentences split).
import React from 'react';
import {AbsoluteFill, Sequence, Audio, staticFile, useCurrentFrame, interpolate, random, Easing} from 'remotion';
import reel from './reel.json';
import {W, H, C, OUT, Fonts, Water, Overlay, SurfaceFromBelow, Floater, Title, Kicker, Measure, Callout, useCam, Cam, ease} from './kit';
import {Whitetip} from './shark';
import {Diver} from './diver';

const FPS = 30;
type Line = {text: string; start: number; end: number};
type Scene = {scene: string; mood: string; start: number; end: number; lines: Line[]};
const R = reel as Scene[];
export const REEL_FRAMES = Math.round((R[R.length - 1].end + 1.0) * FPS);
const fr = (s: number) => Math.round(s * FPS);
const clamp = {extrapolateLeft: 'clamp' as const, extrapolateRight: 'clamp' as const};

// ---------------- reveal ----------------
export const RevealLights: React.FC<{len: number}> = ({len}) => {
	const cam = useCam(len, 'push', 0.14);
	return (
		<svg width={W} height={H}>
			<Cam {...cam}>
				<Water centre="#081A20" edge="#000203" cy={0.6} rays={0} pool={0} snow={80} bokeh={10} seed="r1" />
				<Whitetip x={900} y={820} scale={0.55} bodyOpacity={0} tipGlow={1} lit={0.3} id="r1" />
			</Cam>
			<Overlay vig={0.7} />
		</svg>
	);
};
export const RevealSilhouette: React.FC<{len: number}> = ({len}) => {
	const f = useCurrentFrame();
	const cam = useCam(len, 'push', 0.18);
	return (
		<svg width={W} height={H}>
			<Cam {...cam}>
				<Water centre="#1D4C58" edge="#010406" cy={0.0} keyX={0.55} rays={0.26} pool={0.7} snow={90} bokeh={14} seed="rs" />
				<SurfaceFromBelow y={160} keyX={0.55} seed="rss" />
				{/* seen from below: backlit silhouette, only rim + white tips read */}
				<Whitetip x={1500 - f * 5} y={560} scale={1.15} lit={0.22} rim="#CFF7FB" tipGlow={0.5} id="rsw" />
			</Cam>
			<Overlay vig={0.7} />
		</svg>
	);
};
export const RevealHead: React.FC<{len: number; nameAt: number}> = ({len, nameAt}) => {
	const f = useCurrentFrame();
	const cam = useCam(len, 'push', 0.16);
	const emerge = interpolate(f, [0, 45], [0.75, 0], {...clamp, easing: ease});
	return (
		<svg width={W} height={H}>
			<Cam {...cam} cx={700} cy={760}>
				<Water centre="#123540" edge="#010406" cy={0.0} keyX={0.35} rays={0.22} pool={0.55} snow={90} bokeh={14} seed="rh" />
				<Whitetip x={260 - f * 1.2} y={760} scale={2.5} lit={1} mouth={0.3} haze={emerge} id="rhw" />
			</Cam>
			<Overlay vig={0.6} />
			<Title x={160} y={1290} text="OCEANIC WHITETIP" size={110} start={nameAt} />
		</svg>
	);
};
export const RevealTips: React.FC<{len: number}> = ({len}) => {
	const f = useCurrentFrame();
	const cam = useCam(len, 'push', 0.14);
	const b = interpolate(f, [0, len], [0.05, 0.45], clamp);
	return (
		<svg width={W} height={H}>
			<Cam {...cam}>
				<Water centre="#0B2229" edge="#000203" cy={0.3} keyX={0.45} rays={0.08} pool={0.2} snow={80} bokeh={10} seed="r2" />
				<Whitetip x={620} y={700} scale={1.05} bodyOpacity={b} tipGlow={0.8} lit={0.45} id="r2" />
			</Cam>
			<Overlay vig={0.7} />
		</svg>
	);
};
export const RevealFull: React.FC<{len: number; nameAt: number}> = ({len, nameAt}) => {
	const f = useCurrentFrame();
	const s = 1 + 0.005 * 90 * (1 - interpolate(f, [0, 90], [0, 1], {...clamp, easing: ease}));
	return (
		<svg width={W} height={H}>
			<Cam s={s} x={0} y={0}>
				<Water centre="#0F2E37" edge="#010406" cy={0.0} keyX={0.42} rays={0.2} pool={0.5} snow={80} bokeh={12} seed="r3" />
				<Whitetip x={560} y={760} scale={1.3} lit={1} tipGlow={0.25} id="r3" />
			</Cam>
			<Overlay vig={0.6} />
			<Title x={W / 2} y={250} text="OCEANIC WHITETIP" anchor="middle" size={110} start={nameAt} />
		</svg>
	);
};
export const RevealCircle: React.FC<{len: number}> = ({len}) => {
	const f = useCurrentFrame();
	const a = interpolate(f, [0, len], [-0.6, 1.4]);
	const sx = W / 2 + Math.cos(a) * 900, sy = 980 + Math.sin(a) * 140;
	const dir = -Math.sin(a) > 0 ? 1 : -1;
	return (
		<svg width={W} height={H}>
			<Water centre="#12333D" edge="#02080B" cy={0.0} keyX={0.5} seed="r4" rays={0.18} pool={0.5} />
			<SurfaceFromBelow y={150} keyX={0.5} seed="r4s" />
			<Floater x={1280} y={330} scale={0.8} />
			<g transform={`translate(${sx} ${sy}) scale(${dir} 1)`}>
				<Whitetip x={-320} y={0} scale={0.62} lit={0.7} tipGlow={0.3} id="r4w" />
			</g>
			<Overlay vig={0.65} />
		</svg>
	);
};

// ---------------- size ----------------
export const SizeQ: React.FC<{len: number}> = ({len}) => {
	const f = useCurrentFrame();
	return (
		<svg width={W} height={H}>
			<Water centre="#143A45" edge="#030A0E" cy={0.0} keyX={0.5} pool={0.55} seed="s1" rays={0.16} />
			<Whitetip x={2300 - f * 6} y={780} scale={1.0} lit={0.95} id="s1w" />
			<Overlay />
			<Title x={W / 2} y={260} text="HOW BIG IS IT, REALLY?" anchor="middle" start={4} />
		</svg>
	);
};
export const SizeMeasure: React.FC<{len: number}> = ({len}) => {
	const cam = useCam(len, 'push', 0.12);
	return (
		<svg width={W} height={H}>
			<Cam {...cam}>
				<Water centre="#143A45" edge="#030A0E" cy={0.0} keyX={0.5} pool={0.55} seed="s2" rays={0.16} />
				<Whitetip x={760} y={640} scale={1.0} lit={1} swim={0.6} id="s2w" />
				<Measure x1={760} x2={1790} y={1230} label="~3.5 M" start={20} />
			</Cam>
			<Overlay />
		</svg>
	);
};
export const Car: React.FC<{x: number; y: number; w: number}> = ({x, y, w}) => {
	const s = w / 1000; const st = {stroke: C.line, strokeWidth: OUT / s};
	return (
		<g transform={`translate(${x} ${y}) scale(${s})`}>
			<path d="M 40 300 L 40 200 Q 50 160 120 150 L 260 140 L 380 40 Q 400 25 440 25 L 720 25 Q 760 25 790 50 L 900 150 Q 980 160 975 220 L 975 300 Z" fill="#B23A3A" {...st} />
			<path d="M 400 60 L 560 60 L 560 150 L 300 150 Z" fill="#9FD3DC" {...st} />
			<path d="M 600 60 L 740 60 Q 760 60 780 80 L 850 150 L 600 150 Z" fill="#9FD3DC" {...st} />
			<circle cx={230} cy={300} r={70} fill="#1A1A1A" {...st} /><circle cx={230} cy={300} r={28} fill="#888" />
			<circle cx={790} cy={300} r={70} fill="#1A1A1A" {...st} /><circle cx={790} cy={300} r={28} fill="#888" />
		</g>
	);
};
export const Person: React.FC<{x: number; y: number; len: number; rot?: number}> = ({x, y, len, rot = 90}) => {
	const s = len / 1000; const st = {stroke: C.line, strokeWidth: OUT / s};
	return (
		<g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
			<circle cx={0} cy={-430} r={70} fill={C.skin} {...st} />
			<rect x={-90} y={-350} width={180} height={380} rx={60} fill="#2D6E86" {...st} />
			<rect x={-150} y={-330} width={55} height={330} rx={27} fill="#2D6E86" {...st} />
			<rect x={95} y={-330} width={55} height={330} rx={27} fill="#2D6E86" {...st} />
			<rect x={-80} y={20} width={72} height={470} rx={34} fill="#243A47" {...st} />
			<rect x={8} y={20} width={72} height={470} rx={34} fill="#243A47" {...st} />
		</g>
	);
};
export const SizeCompare: React.FC<{len: number; offset?: number; people?: boolean}> = ({len, offset = 0, people = false}) => {
	const f = useCurrentFrame() + offset;
	const cam = useCam(len, people ? 'pull' : 'push', 0.14);
	const L = 1000; // 3.5 m = 1000 px
	const x0 = 760;
	const p1 = interpolate(f, [6, 18], [0, 1], clamp), p2 = interpolate(f, [40, 52], [0, 1], clamp);
	return (
		<svg width={W} height={H}>
			<Cam {...cam} cx={people ? 1260 : 1260} cy={people ? 900 : 560}>
			<Water centre={people ? '#0F2E37' : '#143A45'} edge="#030A0E" cy={0.0} keyX={0.5} pool={0.55} seed="s3" rays={0.12} />
			<Whitetip x={x0} y={330} scale={0.98} lit={1} swim={0.5} id="s3w" />
			<g opacity={p1} transform={`translate(0 ${(1 - p1) * 30})`}><Car x={x0} y={760} w={L} /></g>
			<g opacity={p2} transform={`translate(0 ${(1 - p2) * 30})`}>
				<Person x={x0 + 20} y={1250} len={L / 2 - 20} rot={-90} />
				<Person x={x0 + L / 2 + 20} y={1250} len={L / 2 - 20} rot={-90} />
			</g>
			<Kicker x={x0 + L + 80} y={380} text="WHITETIP ~3.5 M" />
			<g opacity={p1}><Kicker x={x0 + L + 80} y={940} text="SMALL CAR" /></g>
			<g opacity={p2}><Kicker x={x0 + L + 80} y={1262} text="TWO OF YOU" /></g>
			</Cam>
			<Overlay />
		</svg>
	);
};

// ---------------- 1945 ----------------
export const Sepia: React.FC = () => <rect width={W} height={H} fill="#5A3A1A" opacity={0.12} style={{mixBlendMode: 'color'}} />;
export const YearCard: React.FC<{len: number}> = ({len}) => {
	const f = useCurrentFrame();
	const p = interpolate(f, [8, 22], [0, 1], {...clamp, easing: Easing.out(Easing.cubic)});
	return (
		<svg width={W} height={H}>
			<rect width={W} height={H} fill="#000" />
			<g opacity={p}>
				<text x={W / 2} y={790} textAnchor="middle" fontFamily="Mont" fontWeight={800} fontSize={300} fill="#FFFFFF" letterSpacing={10}>1945</text>
				<text x={W / 2} y={900} textAnchor="middle" fontFamily="Mont" fontWeight={700} fontSize={40} fill="#D8C9A8" letterSpacing={16}>THE PHILIPPINE SEA · 30 JULY</text>
			</g>
			<Overlay vig={0.4} />
		</svg>
	);
};
export const Cruiser: React.FC<{x: number; y: number; s: number; tilt?: number; sink?: number}> = ({x, y, s, tilt = 0, sink = 0}) => {
	const st = {stroke: C.line, strokeWidth: OUT / s};
	return (
		<g transform={`translate(${x} ${y + sink}) rotate(${tilt}) scale(${s})`}>
			<path d="M -900 0 L 860 0 L 960 -60 L -960 -60 Z" fill="#3A4650" {...st} />
			<path d="M -900 0 L 860 0 L 820 40 L -860 40 Z" fill="#232C33" {...st} />
			<rect x={-300} y={-150} width={380} height={90} fill="#46535D" {...st} />
			<rect x={-160} y={-260} width={150} height={110} fill="#46535D" {...st} />
			<rect x={-110} y={-380} width={30} height={120} fill="#46535D" {...st} />
			<rect x={140} y={-200} width={80} height={140} fill="#3F4B54" {...st} />
			<rect x={-520} y={-130} width={140} height={70} fill="#46535D" {...st} />
			<rect x={420} y={-120} width={160} height={60} fill="#46535D" {...st} />
			<path d="M -500 -120 L -720 -150" stroke="#46535D" strokeWidth={16} /><path d="M 520 -105 L 760 -130" stroke="#46535D" strokeWidth={16} />
			{[-250, -150, -50, 30].map((xx) => <rect key={xx} x={xx} y={-130} width={30} height={16} fill="#F2C36B" opacity={0.7} />)}
		</g>
	);
};
export const NightSea: React.FC<{children?: React.ReactNode; seed: string}> = ({children, seed}) => (
	<g>
		<defs>
			<linearGradient id={seed + 'sky'} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#02050B" /><stop offset="1" stopColor="#0B1B2B" /></linearGradient>
			<linearGradient id={seed + 'sea'} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#0B2430" /><stop offset="1" stopColor="#010508" /></linearGradient>
			<radialGradient id={seed + 'moon'}><stop offset="0" stopColor="#FFF6DC" /><stop offset="0.12" stopColor="#FFF6DC" stopOpacity={0.5} /><stop offset="1" stopColor="#FFF6DC" stopOpacity={0} /></radialGradient>
		</defs>
		<rect width={W} height={900} fill={`url(#${seed}sky)`} />
		{new Array(60).fill(0).map((_, i) => <circle key={i} cx={random(seed + 'a' + i) * W} cy={random(seed + 'b' + i) * 700} r={1.5 + random(seed + 'c' + i) * 2} fill="#FFF" opacity={0.2 + random(seed + 'd' + i) * 0.4} />)}
		<circle cx={1950} cy={230} r={420} fill={`url(#${seed}moon)`} />
		<circle cx={1950} cy={230} r={52} fill="#F4EBD0" stroke={C.line} strokeWidth={OUT} />
		<rect y={860} width={W} height={H - 860} fill={`url(#${seed}sea)`} />
		<path d="M 1750 900 L 2150 900 L 2050 1400 L 1850 1400 Z" fill="#F4EBD0" opacity={0.07} />
		{children}
	</g>
);
export const Blast: React.FC<{x: number; y: number; t: number}> = ({x, y, t}) => {
	if (t < 0) return null;
	const grow = interpolate(t, [0, 10], [0.2, 1], {...clamp, easing: Easing.out(Easing.cubic)});
	const fade = interpolate(t, [10, 70], [1, 0.25], clamp);
	const spikes = new Array(14).fill(0).map((_, i) => {
		const a = (i / 14) * Math.PI * 2, r = i % 2 ? 90 : 210 + random('sp' + i) * 80;
		return `${Math.cos(a) * r},${Math.sin(a) * r * 0.75}`;
	}).join(' ');
	return (
		<g transform={`translate(${x} ${y})`}>
			<defs><radialGradient id="bl"><stop offset="0" stopColor="#FFE9B0" /><stop offset="0.35" stopColor="#FF8A2A" stopOpacity={0.7} /><stop offset="1" stopColor="#FF6A1A" stopOpacity={0} /></radialGradient></defs>
			<circle r={520 * grow} fill="url(#bl)" opacity={0.8 * fade} />
			{/* water column thrown up by the torpedo */}
			<path transform={`scale(${grow} ${grow * 1.1})`} d="M -150 0 C -170 -120 -120 -260 -60 -420 C -40 -470 -10 -430 0 -480 C 20 -430 60 -470 80 -410 C 130 -270 170 -130 150 0 Z" fill="#E9EEF0" opacity={0.95 * fade} stroke={C.line} strokeWidth={OUT} />
			{[0, 1, 2, 3, 4, 5, 6].map((i) => <circle key={i} cx={(random('dx' + i) - 0.5) * 360 * grow} cy={(-380 - random('dy' + i) * 160) * grow - t * 2} r={10 + random('dr' + i) * 18} fill="#E9EEF0" opacity={0.85 * fade} stroke={C.line} strokeWidth={3} />)}
			<polygon points={spikes} transform={`scale(${grow})`} fill="#FFC45A" opacity={0.95 * fade} stroke={C.line} strokeWidth={OUT} />
			<circle r={70 * grow} fill="#FFF4D6" opacity={fade} />
		</g>
	);
};
export const Fire: React.FC<{x: number; y: number}> = ({x, y}) => {
	const f = useCurrentFrame();
	return (
		<g transform={`translate(${x} ${y})`}>
			<defs><radialGradient id="fg"><stop offset="0" stopColor="#FFB04A" stopOpacity={0.8} /><stop offset="1" stopColor="#FF6A1A" stopOpacity={0} /></radialGradient></defs>
			<circle r={260} fill="url(#fg)" opacity={0.6 + 0.15 * Math.sin(f / 3)} />
			{[0, 1, 2].map((i) => <path key={i} d={`M ${-60 + i * 50} 0 Q ${-80 + i * 50 + Math.sin(f / 4 + i) * 12} -90 ${-50 + i * 50} -${150 + (i % 2) * 40} Q ${-20 + i * 50} -80 ${-10 + i * 50} 0 Z`} fill={i === 1 ? '#FFD27A' : '#FF8A2A'} stroke={C.line} strokeWidth={OUT} />)}
			{[0, 1, 2, 3, 4].map((i) => {
				const q = ((f / 40 + i / 5) % 1);
				return <circle key={'s' + i} cx={40 * Math.sin(i * 2) + q * 80} cy={-200 - q * 600} r={60 + q * 120} fill="#1A1714" opacity={0.55 * (1 - q)} />;
			})}
		</g>
	);
};
export const ShipSailing: React.FC<{len: number; hitAt: number; name?: string}> = ({len, hitAt, name = 'USS INDIANAPOLIS'}) => {
	const f = useCurrentFrame();
		const cam = useCam(len, 'push', 0.1);
	return (
		<svg width={W} height={H}>
			<Cam {...cam}>
				<NightSea seed="n1">
					<Cruiser x={1180 - f * 0.8} y={880} s={0.9} />
					<Blast x={1420 - f * 0.8} y={880} t={f - hitAt} />
					<Blast x={1060 - f * 0.8} y={880} t={f - hitAt - 14} />
				</NightSea>
			</Cam>
			<Sepia />
			<Overlay vig={0.6} />
			<Callout x={180} y={1260} text={name} start={10} />
		</svg>
	);
};
export const ShipSinking: React.FC<{len: number; minutes?: number}> = ({len, minutes = 12}) => {
	const f = useCurrentFrame();
	const p = interpolate(f, [0, len], [0, 1], {...clamp, easing: ease});
	return (
		<svg width={W} height={H}>
			<NightSea seed="n2">
				<Cruiser x={1200} y={880} s={0.9} tilt={-10 * p - 4} sink={140 * p + 30} />
				<Fire x={1480} y={760 + 140 * p} />
				<rect y={900} width={W} height={H - 900} fill="#061820" opacity={0.85} />
			</NightSea>
			<Sepia />
			<Overlay vig={0.6} />
			{minutes > 0 && <Title x={W / 2} y={300} text={`${minutes} MINUTES`} anchor="middle" size={130} start={8} />}
		</svg>
	);
};

export const TorpedoRun: React.FC<{len: number; n?: number}> = ({len, n = 2}) => {
	const f = useCurrentFrame();
	const cam = useCam(len, 'push', 0.2);
	const p = interpolate(f, [0, len], [0, 1], clamp);
	return (
		<svg width={W} height={H}>
			<Cam {...cam}>
				<Water centre="#0B2530" edge="#010304" cy={0.0} keyX={0.75} rays={0.1} pool={0.35} snow={70} bokeh={10} seed="tp" />
				<SurfaceFromBelow y={200} keyX={0.75} seed="tps" />
				<path d="M 420 150 L 2420 150 C 2380 260 2300 330 2140 350 L 700 350 C 560 330 460 260 420 150 Z" fill="#141C22" stroke={C.line} strokeWidth={OUT} />
				<path d="M 700 350 L 2140 350" stroke="#7FA9B3" strokeWidth={6} opacity={0.35} />
				<circle cx={2300} cy={300} r={46} fill="#2A2F33" stroke={C.line} strokeWidth={OUT} />
				{[0, 1].map((i) => {
					const tx = 2250 - (1100 + i * 180) * p, ty = 760 + i * 160 - 330 * p;
					return (
						<g key={i}>
							<path d={`M ${tx} ${ty} L ${tx + 500} ${ty + 70}`} stroke="#DFF7FB" strokeWidth={10} opacity={0.35} strokeDasharray="20 18" />
							<rect x={tx - 60} y={ty - 14} width={120} height={28} rx={14} fill="#3A4247" stroke={C.line} strokeWidth={OUT} />
						</g>
					);
				})}
			</Cam>
			<Sepia />
			<Overlay vig={0.65} />
			<Title x={180} y={1300} lead={String(n)} leadColour={C.red} text="TORPEDOES" size={90} start={6} />
		</svg>
	);
};

// ---------------- choice ----------------
export const Tile: React.FC<{x: number; y: number; letter: string; label: string; kind: 'a' | 'b' | 'c'; show: number; mark?: 'x' | 'tick'; markP?: number; dim?: number}> = ({x, y, letter, label, kind, show, mark, markP = 0, dim = 0}) => {
	const f = useCurrentFrame();
	const w = 620, h = 460;
	const p = interpolate(show, [0, 1], [0, 1], clamp);
	return (
		<g opacity={p * (1 - dim * 0.6)} transform={`translate(${x} ${y + (1 - p) * 30})`}>
			<defs><clipPath id={'tc' + kind}><rect x={0} y={0} width={w} height={h} rx={18} /></clipPath></defs>
			<g clipPath={`url(#tc${kind})`}>
				<rect width={w} height={h} fill="#061419" />
				<path d={`M 0 90 Q 155 ${80 + Math.sin(f / 10) * 6} 310 90 T 620 90 L 620 0 L 0 0 Z`} fill="#2F7F8C" opacity={0.55} />
				{kind === 'a' && (
					<g>
						<g transform="translate(420 110) rotate(-90)"><Diver x={0} y={0} scale={0.3} kick={2.2} bubbles={false} id="ta" /></g>
						{[0, 1, 2, 3].map((i) => <circle key={i} cx={360 + i * 24} cy={92 + Math.sin(f / 4 + i) * 10} r={10} fill="#E8FBFF" opacity={0.7} />)}
						<path d="M 120 200 L 40 200" stroke={C.yellow} strokeWidth={8} markerEnd="" /><path d="M 60 182 L 36 200 L 60 218" fill="none" stroke={C.yellow} strokeWidth={8} />
					</g>
				)}
				{kind === 'b' && <g transform="translate(310 70) rotate(90)"><Diver x={0} y={0} scale={0.3} kick={0.2} bubbles={false} id="tb" /></g>}
				{kind === 'c' && (
					<g>
						<Diver x={190} y={330} scale={0.36} flip kick={0.4} id="tc" />
						<Whitetip x={330} y={300} scale={0.24} lit={0.85} id="tw" swim={0.6} />
					</g>
				)}
			</g>
			<rect width={w} height={h} rx={18} fill="none" stroke="#B7CFD4" strokeWidth={4} opacity={0.6} />
			<text x={0} y={h + 80} fontFamily="Mont" fontWeight={800} fontSize={64} fill={C.yellow}>{letter}</text>
			<text x={60} y={h + 76} fontFamily="Mont" fontWeight={700} fontSize={36} letterSpacing={3} fill="#FFFFFF">{label}</text>
			{mark === 'tick' && (
				<g opacity={markP} transform={`translate(${w / 2} ${h / 2}) scale(${0.6 + 0.4 * markP})`}>
					<path d="M -130 0 L -40 100 L 140 -110" fill="none" stroke={C.green} strokeWidth={34} strokeLinecap="round" />
				</g>
			)}
			{mark === 'x' && (
				<g opacity={markP} transform={`translate(${w / 2} ${h / 2}) scale(${0.6 + 0.4 * markP})`}>
					<path d="M -120 -120 L 120 120 M 120 -120 L -120 120" stroke={C.red} strokeWidth={34} strokeLinecap="round" />
				</g>
			)}
		</g>
	);
};
const ZC: Record<string, [number, number]> = {a: [560, 700], b: [1280, 700], c: [2000, 700]};
export const Choice: React.FC<{len: number; lines: number[]; offset?: number; zoom?: boolean; focus?: 'a' | 'b' | 'c'; bx?: number; ct?: number}> = ({lines, offset = 0, zoom = false, focus = 'a', bx = 99999, ct = 99999}) => {
	const f = useCurrentFrame() + offset;
	const sh = (i: number) => interpolate(f - lines[i], [0, 10], [0, 1], clamp);
	const wrongAt = lines[5] + fr(1.35);
	const xp = interpolate(f - wrongAt, [0, 8], [0, 1], clamp);
	const choose = interpolate(f - lines[4], [0, 10], [0, 1], clamp);
	return (
		<svg width={W} height={H}>
			<Cam s={zoom ? 1.55 + 0.0014 * (f - offset) : 1 + 0.0008 * (f - offset)} x={0} y={0} cx={zoom ? ZC[focus][0] : W / 2} cy={zoom ? ZC[focus][1] : H / 2}>
			<Water centre={zoom ? '#1A4855' : '#0F2C35'} edge="#030A0E" cy={0.3} keyX={0.5} pool={zoom ? 0.75 : 0.4} seed="ch" rays={0.06} snow={50} bokeh={8} />
			<Kicker x={W / 2} y={260} text="YOUR FIRST MOVE" anchor="middle" start={lines[0]} />
			<Tile x={250} y={430} letter="A" label="SWIM FOR THE BOAT" kind="a" show={sh(1)} mark="x" markP={xp} />
			<Tile x={970} y={430} letter="B" label="STAY STILL ON TOP" kind="b" show={sh(2)} dim={bx < 99999 ? 0 : xp} mark="x" markP={interpolate(f - bx, [0, 8], [0, 1], clamp)} />
			<Tile x={1690} y={430} letter="C" label="FACE IT, GO VERTICAL" kind="c" show={sh(3)} dim={ct < 99999 ? 0 : xp} mark="tick" markP={interpolate(f - ct, [0, 8], [0, 1], clamp)} />
			<g opacity={choose * (1 - xp)}>
				<text x={W / 2} y={1260} textAnchor="middle" fontFamily="Mont" fontWeight={700} fontSize={44} letterSpacing={14} fill="#FFFFFF" opacity={0.75 + 0.25 * Math.sin(f / 6)}>CHOOSE NOW</text>
			</g>
			</Cam>
			<Overlay vig={0.5} />
		</svg>
	);
};

// ---------------- fins ----------------
export const FinChart: React.FC<{len: number; offset?: number; close?: boolean}> = ({len, offset = 0, close = false}) => {
	const f = useCurrentFrame() + offset;
	const g = interpolate(f, [20, 80], [0, 1], {...clamp, easing: ease});
	const base = 1180, x1 = 700, x2 = 1500, bw = 380;
	const unit = 11; // px per "official" unit; 70 units = 770 px
	return (
		<svg width={W} height={H}>
			<defs>
				<filter id="glow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="14" /></filter>
				<pattern id="hatch" width="26" height="26" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="10" height="26" fill={C.red} opacity="0.55" /></pattern>
			</defs>
			<Cam s={close ? 1.3 + 0.0014 * (f - offset) : 1} x={0} y={0} cx={1690} cy={700}>
			<Water centre="#143A45" edge="#030A0E" cy={0.4} keyX={0.5} pool={0.55} seed="fc" rays={0} snow={40} bokeh={6} />
			<line x1={520} y1={base} x2={2080} y2={base} stroke="#E6F2F4" strokeWidth={4} opacity={0.5} />
			<rect x={x1} y={base - unit * 1.2} width={bw} height={unit * 1.2} fill="#E6F2F4" />
			<text x={x1 + bw / 2} y={base - 50} textAnchor="middle" fontFamily="Mont" fontWeight={800} fontSize={64} fill="#E6F2F4">1×</text>
			<rect x={x2} y={base - unit * 70 * g} width={bw} height={unit * 70 * g} fill="url(#hatch)" />
			<rect x={x2} y={base - unit * 70 * g} width={bw} height={unit * 70 * g} fill="none" stroke={C.red} strokeWidth={6} />
			<rect x={x2} y={base - unit * 70 * g - 6} width={bw} height={12} fill="#FFD0D0" filter="url(#glow)" opacity={g} />
			<text x={x2 + bw / 2} y={base - unit * 70 * g - 50} textAnchor="middle" fontFamily="Mont" fontWeight={800} fontSize={110} fill={C.red} opacity={g}>×{Math.round(70 * g)}</text>
			<Kicker x={x1 + bw / 2} y={base + 70} text="OFFICIAL RECORDS" anchor="middle" />
			<Kicker x={x2 + bw / 2} y={base + 70} text="FOUND IN MARKETS" anchor="middle" colour="#FFB3B3" />
			<text x={W / 2} y={1370} textAnchor="middle" fontFamily="Mont" fontWeight={700} fontSize={26} letterSpacing={8} fill="#BFD3D7" opacity={0.75}>SCIENCE ADVANCES 2025 · ~16,000 FIN SAMPLES, HONG KONG MARKETS 2014–21</text>
			</Cam>
			<Overlay vig={0.5} />
		</svg>
	);
};
export const Illegal: React.FC<{len: number}> = () => {
	const f = useCurrentFrame();
	const p = interpolate(f, [10, 70], [0, 0.95], {...clamp, easing: ease});
	const r = 330, c = 2 * Math.PI * r;
	return (
		<svg width={W} height={H}>
			<Water centre="#143A45" edge="#030A0E" cy={0.4} keyX={0.5} pool={0.55} seed="il" rays={0} snow={40} bokeh={6} />
			<g transform={`translate(${W / 2} 720) rotate(-90)`}>
				<circle r={r} fill="none" stroke="#1C3A42" strokeWidth={70} />
				<circle r={r} fill="none" stroke={C.red} strokeWidth={70} strokeDasharray={`${c * p} ${c}`} />
			</g>
			<text x={W / 2} y={760} textAnchor="middle" fontFamily="Mont" fontWeight={800} fontSize={170} fill="#FFFFFF">{Math.round(p * 100)}%+</text>
			<Kicker x={W / 2} y={1190} text="OF THE TRADE IS ILLEGAL" anchor="middle" colour="#FFB3B3" start={20} />
			<Overlay vig={0.5} />
		</svg>
	);
};

// ---------------- edit ----------------
type Shot = {from: number; to: number; el: (len: number) => React.ReactNode};
const shots: Shot[] = [];
const add = (from: number, to: number, el: (len: number) => React.ReactNode) => shots.push({from, to, el});
const S = Object.fromEntries(R.map((s) => [s.scene, s])) as Record<string, Scene>;
const st = (s: Scene, i: number) => (i === 0 && s === R[0] ? 0 : fr(s.lines[i].start) - 2);
{
	const s = S.reveal;
	add(0, st(s, 1), (l) => <RevealLights len={l} />);
	add(st(s, 1), st(s, 2), (l) => <RevealSilhouette len={l} />);
	add(st(s, 2), st(s, 3), (l) => <RevealHead len={l} nameAt={fr(1.3)} />);
	add(st(s, 3), st(S.size, 0), (l) => <RevealCircle len={l} />);
}
{
	const s = S.size;
	add(st(s, 0), st(s, 1), (l) => <SizeQ len={l} />);
	add(st(s, 1), st(s, 2), (l) => <SizeMeasure len={l} />);
	const half = st(s, 2) + fr(1.9);
	add(st(s, 2), half, (l) => <SizeCompare len={l} />);
	add(half, st(S.y1945, 0) - 12, (l) => <SizeCompare len={l} offset={half - st(s, 2)} people />);
}
{
	const s = S.y1945;
	const long = s.lines[1];
	const hit = fr(long.start + (long.end - long.start) * 0.62);
	const mid = fr(long.start + (long.end - long.start) * 0.33);
	add(st(S.y1945, 0) - 12, st(s, 1), (l) => <YearCard len={l} />);
	add(st(s, 1), mid, (l) => <ShipSailing len={l} hitAt={9999} />);
	add(mid, hit - 12, (l) => <TorpedoRun len={l} />);
	add(hit - 12, st(s, 2), (l) => <ShipSailing len={l} hitAt={12} />);
	add(st(s, 2), st(S.choice, 0), (l) => <ShipSinking len={l} />);
}
{
	const s = S.choice;
	const c0 = st(s, 0);
	const rel = s.lines.map((ln) => fr(ln.start) - c0);
	const b = [c0, st(s, 1), st(s, 2), st(s, 3), st(s, 4), st(s, 5), st(S.fins, 0)];
	add(b[0], b[1], (l) => <Choice len={l} lines={rel} />);
	add(b[1], b[2], (l) => <Choice len={l} lines={rel} offset={b[1] - c0} zoom focus="a" />);
	add(b[2], b[3], (l) => <Choice len={l} lines={rel} offset={b[2] - c0} zoom focus="b" />);
	add(b[3], b[4], (l) => <Choice len={l} lines={rel} offset={b[3] - c0} zoom focus="c" />);
	add(b[4], b[5], (l) => <Choice len={l} lines={rel} offset={b[4] - c0} />);
	add(b[5], b[6], (l) => <Choice len={l} lines={rel} offset={b[5] - c0} zoom focus="a" />);
}
{
	const s = S.fins;
	const mid = st(s, 0) + 95;
	add(st(s, 0), mid, (l) => <FinChart len={l} />);
	add(mid, st(s, 1), (l) => <FinChart len={l} offset={mid - st(s, 0)} close />);
	add(st(s, 1), REEL_FRAMES, (l) => <Illegal len={l} />);
}

export const Reel: React.FC = () => (
	<AbsoluteFill style={{backgroundColor: '#000'}}>
		<Fonts />
		{shots.map((s, i) => (
			<Sequence key={i} from={s.from} durationInFrames={Math.max(1, s.to - s.from)}>
				{s.el(s.to - s.from)}
			</Sequence>
		))}
		<Audio src={staticFile('reel_mix.wav')} />
	</AbsoluteFill>
);
