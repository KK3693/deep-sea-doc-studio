// Graphics kit v3: matched to reference frames (Greenland Shark, Humboldt Squid, Sperm Whale), Nov 2026.
// Look: near-black navy water, ONE strong cool key light per shot, thin dark outlines on objects,
// vivid accents (orange, red, yellow, green) on dark, soft bokeh + fine grain, plain white heavy-caps titles.
import React from 'react';
import {useCurrentFrame, interpolate, Easing, random, staticFile} from 'remotion';

export const W = 2560, H = 1440;
export const C = {
	waterCentre: '#0C222B', waterEdge: '#010407', line: '#03080C',
	red: '#E04848', green: '#4CD08F', yellow: '#F2C94C', cream: '#F2E8D5', orange: '#F07C2A',
	key: '#8FE6F0', rim: '#9BDDE6', skin: '#C98F6B', skinDark: '#7A5440', shirt: '#1C2A33', vest: '#F07C2A', vestDark: '#A84F16', tan: '#C9B38A',
};
export const OUT = 4; // outline width at 2560 px
export const ease = Easing.bezier(0.45, 0, 0.55, 1);

export const Fonts: React.FC = () => (
	<style>{`
	@font-face{font-family:Mont;font-weight:300;src:url(${staticFile('montserrat-latin-300-normal.woff2')}) format('woff2');}
	@font-face{font-family:Mont;font-weight:700;src:url(${staticFile('montserrat-latin-700-normal.woff2')}) format('woff2');}
	@font-face{font-family:Mont;font-weight:800;src:url(${staticFile('montserrat-latin-800-normal.woff2')}) format('woff2');}
	`}</style>
);

export const useCam = (len: number, kind: 'push' | 'pull' | 'lock', rate = 0.14) => {
	const f = useCurrentFrame();
	const p = interpolate(f, [0, len], [0, 1], {extrapolateRight: 'clamp', easing: ease});
	const total = (rate / 100) * len;
	if (kind === 'push') return {s: 1 + total * p, x: 0, y: 0};
	if (kind === 'pull') return {s: 1 + total * (1 - p), x: 0, y: 0};
	return {s: 1, x: 0, y: 0};
};
export const Cam: React.FC<{s: number; x: number; y: number; children: React.ReactNode; cx?: number; cy?: number}> = ({s, x, y, children, cx = W / 2, cy = H / 2}) => (
	<g transform={`translate(${cx + x} ${cy + y}) scale(${s}) translate(${-cx} ${-cy})`}>{children}</g>
);

/** Dark water: radial navy, key-light pool, a few saturated shafts near the key light, bokeh discs + specks. */
export const Water: React.FC<{centre?: string; edge?: string; cx?: number; cy?: number; keyX?: number; rays?: number; snow?: number; bokeh?: number; seed?: string; pool?: number; bg?: boolean}> = ({
	centre = C.waterCentre, edge = C.waterEdge, cx = 0.5, cy = 0.3, keyX = 0.5, rays = 0.16, snow = 80, bokeh = 14, seed = 'a', pool = 0.35, bg = true,
}) => {
	const f = useCurrentFrame();
	const id = 'w' + seed;
	return (
		<g>
			<defs>
				<radialGradient id={id} cx={cx} cy={cy} r={0.75}>
					<stop offset="0" stopColor={centre} />
					<stop offset="0.55" stopColor={edge} stopOpacity={0.85} />
					<stop offset="1" stopColor={edge} />
				</radialGradient>
				<radialGradient id={id + 'pool'} cx={keyX} cy={0} r={0.5}>
					<stop offset="0" stopColor="#2C8A98" stopOpacity={1} />
					<stop offset="1" stopColor="#2C8A98" stopOpacity={0} />
				</radialGradient>
				<linearGradient id={id + 'ray'} x1="0" y1="0" x2="0" y2="1">
					<stop offset="0" stopColor={C.key} stopOpacity={1} />
					<stop offset="0.7" stopColor={C.key} stopOpacity={0.15} />
					<stop offset="1" stopColor={C.key} stopOpacity={0} />
				</linearGradient>
				<radialGradient id={id + 'mote'}>
					<stop offset="0" stopColor="#D8F7FB" stopOpacity={1} />
					<stop offset="0.5" stopColor="#D8F7FB" stopOpacity={0.3} />
					<stop offset="1" stopColor="#D8F7FB" stopOpacity={0} />
				</radialGradient>
				<radialGradient id={id + 'bok'}>
					<stop offset="0" stopColor="#9FD9E2" stopOpacity={0.55} />
					<stop offset="0.75" stopColor="#9FD9E2" stopOpacity={0.35} />
					<stop offset="1" stopColor="#9FD9E2" stopOpacity={0} />
				</radialGradient>
			</defs>
			{bg && <rect x={-400} y={-400} width={W + 800} height={H + 800} fill={`url(#${id})`} />}{/* bg=false: rays/snow/bokeh only (V2) */}
			{bg && <rect x={-400} y={-400} width={W + 800} height={H + 800} fill={`url(#${id}pool)`} opacity={pool} />}
			{rays > 0 &&
				[0, 1, 2].map((i) => {
					const x0 = W * keyX + (i - 1) * 260 + Math.sin(f / 70 + i * 1.7) * 30;
					const w0 = 70 + random(seed + 'rw' + i) * 110;
					const spread = 300 + random(seed + 'rs' + i) * 260;
					const o = rays * (0.55 + 0.45 * Math.sin(f / 50 + i * 2.1));
					return <polygon key={i} points={`${x0},-60 ${x0 + w0},-60 ${x0 + w0 + spread * 0.55},${H * 0.85} ${x0 - spread * 0.45},${H * 0.85}`} fill={`url(#${id}ray)`} opacity={o} />;
				})}
			{new Array(bokeh).fill(0).map((_, i) => {
				const r = 18 + random(seed + 'bz' + i) * 46;
				const x = random(seed + 'bx' + i) * W + Math.sin(f / 90 + i) * 25;
				const y = ((random(seed + 'by' + i) * (H + 300) - f * (0.2 + random(seed + 'bv' + i) * 0.25)) % (H + 300) + H + 300) % (H + 300) - 150;
				return <circle key={'b' + i} cx={x} cy={y} r={r} fill={`url(#${id}bok)`} opacity={0.06 + random(seed + 'bo' + i) * 0.08} />;
			})}
			{new Array(snow).fill(0).map((_, i) => {
				const size = 2 + random(seed + 'z' + i) * 4.5;
				const speed = 0.2 + random(seed + 'v' + i) * 0.45;
				const x = (random(seed + 'x' + i) * (W + 200) + Math.sin(f / 60 + i) * 14) % (W + 200) - 100;
				const y = ((random(seed + 'y' + i) * (H + 200) - f * speed) % (H + 200) + H + 200) % (H + 200) - 100;
				return <circle key={i} cx={x} cy={y} r={size} fill={`url(#${id}mote)`} opacity={0.25 + random(seed + 'o' + i) * 0.5} />;
			})}
		</g>
	);
};

/** Screen-space finish: fine moving grain + vignette. */
export const Overlay: React.FC<{vig?: number; grain?: number}> = ({vig = 0.55, grain = 0.07}) => {
	const f = useCurrentFrame();
	const ox = Math.floor(random('gx' + f) * 512), oy = Math.floor(random('gy' + f) * 512);
	return (
		<g>
			<defs>
				<pattern id={'grain' + f} width="512" height="512" patternUnits="userSpaceOnUse" x={ox} y={oy}>
					<image href={staticFile('grain.png')} width="512" height="512" />
				</pattern>
				<radialGradient id="vig" cx="0.5" cy="0.5" r="0.75">
					<stop offset="0.5" stopColor="#000" stopOpacity={0} />
					<stop offset="1" stopColor="#000" stopOpacity={vig} />
				</radialGradient>
			</defs>
			<rect width={W} height={H} fill={`url(#grain${f})`} opacity={grain} style={{mixBlendMode: 'overlay'}} />
			<rect width={W} height={H} fill="url(#vig)" />
		</g>
	);
};

/** Surface seen from below: dark band, bright only near the key light (Snell's-window feel). */
export const SurfaceFromBelow: React.FC<{y: number; keyX?: number; seed?: string}> = ({y, keyX = 0.5, seed = 'sf'}) => {
	const f = useCurrentFrame();
	const pts: string[] = [];
	for (let i = 0; i <= 48; i++) {
		const x = -200 + (i / 48) * (W + 400);
		pts.push(`${x},${y + Math.sin(i * 0.9 + f / 18) * 9 + Math.sin(i * 0.37 - f / 27) * 12}`);
	}
	return (
		<g>
			<defs>
				<radialGradient id={seed + 'g'} cx={keyX} cy={1} r={0.55}>
					<stop offset="0" stopColor="#BDF3F6" />
					<stop offset="0.35" stopColor="#3E9BA8" />
					<stop offset="1" stopColor="#0A2731" />
				</radialGradient>
				<radialGradient id={seed + 'l'} cx={keyX} cy={0.5} r={0.45}>
					<stop offset="0" stopColor="#F4FEFF" stopOpacity={1} />
					<stop offset="1" stopColor="#F4FEFF" stopOpacity={0.05} />
				</radialGradient>
			</defs>
			<polygon points={`-200,-400 ${W + 200},-400 ${pts.slice().reverse().join(' ')}`} fill={`url(#${seed}g)`} />
			<polyline points={pts.join(' ')} fill="none" stroke={`url(#${seed}l)`} strokeWidth={6} />
		</g>
	);
};

/** Shipwreck survivor in a life vest, outlined flat shapes, legs dangling, slow bob.
 * view: 'below' (silhouette against the surface, rim light) | 'front' (lit by low sun). */
export const Floater: React.FC<{x: number; y: number; scale?: number; view?: 'below' | 'front'; rimSide?: 1 | -1}> = ({x, y, scale = 1, view = 'below', rimSide = 1}) => {
	const f = useCurrentFrame();
	const bob = Math.sin(f / 22) * 6;
	const kL = Math.sin(f / 26) * 6, kR = Math.sin(f / 26 + 2) * 6, aL = Math.sin(f / 30) * 5, aR = Math.sin(f / 30 + 1.4) * 5;
	const lit = view === 'front';
	const body = lit ? '#24343D' : '#0B151B';
	const skin = lit ? C.skin : '#1A1F22';
	const vest = lit ? C.vest : C.vestDark;
	const st = {stroke: C.line, strokeWidth: OUT / scale, strokeLinejoin: 'round' as const};
	const rim = lit ? '#FFC98E' : C.rim;
	return (
		<g transform={`translate(${x} ${y + bob}) scale(${scale})`}>
			{/* legs: trousers + bare feet */}
			<g transform={`rotate(${kL} -26 120)`}>
				<path d="M -52 110 L -12 110 L -16 250 Q -18 290 -26 300 L -46 300 Q -54 280 -52 250 Z" fill={body} {...st} />
				<ellipse cx={-36} cy={312} rx={20} ry={13} fill={skin} {...st} />
			</g>
			<g transform={`rotate(${kR} 26 120)`}>
				<path d="M 12 110 L 52 110 L 50 250 Q 50 285 44 300 L 24 300 Q 16 285 16 250 Z" fill={body} {...st} />
				<ellipse cx={34} cy={312} rx={20} ry={13} fill={skin} {...st} />
			</g>
			{/* arms */}
			<g transform={`rotate(${30 + aL} -70 -10)`}>
				<rect x={-86} y={-14} width={34} height={130} rx={17} fill={body} {...st} />
				<circle cx={-69} cy={124} r={17} fill={skin} {...st} />
			</g>
			<g transform={`rotate(${-30 + aR} 70 -10)`}>
				<rect x={52} y={-14} width={34} height={130} rx={17} fill={body} {...st} />
				<circle cx={69} cy={124} r={17} fill={skin} {...st} />
			</g>
			{/* torso (shirt) */}
			<rect x={-60} y={-34} width={120} height={168} rx={46} fill={body} {...st} />
			{/* life vest: two panels, collar, reflective bands, strap */}
			<path d="M -74 -40 Q -78 60 -62 96 L -6 96 L -6 -46 Q -40 -58 -74 -40 Z" fill={vest} {...st} />
			<path d="M 74 -40 Q 78 60 62 96 L 6 96 L 6 -46 Q 40 -58 74 -40 Z" fill={vest} {...st} />
			<rect x={-70} y={8} width={64} height={13} fill="#D9DEE0" opacity={lit ? 0.95 : 0.45} />
			<rect x={6} y={8} width={64} height={13} fill="#D9DEE0" opacity={lit ? 0.95 : 0.45} />
			<rect x={-66} y={70} width={132} height={10} rx={5} fill="#1A1A1A" opacity={0.85} />
			<path d="M -46 -56 Q 0 -30 46 -56 Q 40 -78 0 -78 Q -40 -78 -46 -56 Z" fill={vest} {...st} />
			{/* head: face, hair */}
			<circle cx={0} cy={-104} r={40} fill={skin} {...st} />
			<path d="M -40 -110 Q -36 -150 0 -148 Q 38 -150 40 -112 Q 22 -128 -4 -126 Q -26 -128 -40 -110 Z" fill="#141414" {...st} />
			{lit && <path d={rimSide > 0 ? 'M -2 -144 A 40 40 0 0 0 -2 -64 A 46 46 0 0 1 -2 -144 Z' : 'M 2 -144 A 40 40 0 0 1 2 -64 A 46 46 0 0 0 2 -144 Z'} fill="#000" opacity={0.28} />}
			{/* rim light on the key side */}
			<path d={rimSide > 0 ? 'M 36 -124 Q 46 -104 36 -84' : 'M -36 -124 Q -46 -104 -36 -84'} fill="none" stroke={rim} strokeWidth={5 / scale} opacity={0.75} strokeLinecap="round" />
			<path d={rimSide > 0 ? 'M 70 -36 Q 80 30 64 94' : 'M -70 -36 Q -80 30 -64 94'} fill="none" stroke={rim} strokeWidth={5 / scale} opacity={0.55} strokeLinecap="round" />
		</g>
	);
};

/** Big title: plain white heavy caps, soft shadow, optional coloured lead word. */
export const Title: React.FC<{x: number; y: number; lead?: string; leadColour?: string; text: string; start?: number; size?: number; anchor?: 'start' | 'middle'}> = ({x, y, lead, leadColour = C.green, text, start = 0, size = 92, anchor = 'start'}) => {
	const f = useCurrentFrame();
	const p = interpolate(f - start, [0, 8], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic)});
	return (
		<g opacity={p} transform={`translate(0 ${(1 - p) * 18})`}>
			<defs>
				<filter id="tshadow" x="-10%" y="-40%" width="120%" height="180%">
					<feDropShadow dx="0" dy="4" stdDeviation="8" floodColor="#000" floodOpacity="0.7" />
				</filter>
			</defs>
			<text x={x} y={y} fontFamily="Mont" fontWeight={800} fontSize={size} letterSpacing={3} fill="#FFFFFF" textAnchor={anchor} filter="url(#tshadow)">
				{lead && <tspan fill={leadColour}>{lead} </tspan>}
				{text}
			</text>
		</g>
	);
};

/** Small callout: compact dark pill, small caps (used for minor labels only). */
export const Callout: React.FC<{x: number; y: number; text: string; start?: number; size?: number}> = ({x, y, text, start = 0, size = 34}) => {
	const f = useCurrentFrame();
	const p = interpolate(f - start, [0, 8], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
	const w = text.length * size * 0.68 + size;
	return (
		<g opacity={p}>
			<rect x={x} y={y - size * 0.95} width={w} height={size * 1.45} rx={6} fill="#02070A" opacity={0.78} />
			<text x={x + size * 0.5} y={y} fontFamily="Mont" fontWeight={700} fontSize={size} letterSpacing={2} fill="#FFFFFF">{text}</text>
		</g>
	);
};

export const Kicker: React.FC<{x: number; y: number; text: string; start?: number; anchor?: 'start' | 'middle' | 'end'; colour?: string}> = ({x, y, text, start = 0, anchor = 'start', colour = '#E6F2F4'}) => {
	const f = useCurrentFrame();
	const p = interpolate(f - start, [0, 10], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
	return (
		<text x={x} y={y} fontFamily="Mont" fontWeight={700} fontSize={34} letterSpacing={10} fill={colour} opacity={0.92 * p} textAnchor={anchor}>
			{text}
		</text>
	);
};

/** Yellow dashed measurement line with label (reference: "ABOUT 2 M"). */
export const Measure: React.FC<{x1: number; x2: number; y: number; label: string; start?: number}> = ({x1, x2, y, label, start = 0}) => {
	const f = useCurrentFrame();
	const p = interpolate(f - start, [0, 30], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: ease});
	const t = interpolate(f - start, [24, 34], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
	const xe = x1 + (x2 - x1) * p;
	return (
		<g>
			<line x1={x1} y1={y} x2={xe} y2={y} stroke={C.yellow} strokeWidth={6} strokeDasharray="22 14" strokeLinecap="round" />
			<circle cx={x1} cy={y} r={10} fill={C.yellow} />
			{p > 0.98 && <circle cx={x2} cy={y} r={10} fill={C.yellow} />}
			<text x={(x1 + x2) / 2} y={y - 34} textAnchor="middle" fontFamily="Mont" fontWeight={800} fontSize={64} letterSpacing={2} fill={C.yellow} opacity={t}>{label}</text>
		</g>
	);
};

export const DepthRuler: React.FC<{depth: number; max?: number; start?: number}> = ({depth, max = 4000, start = 0}) => {
	const f = useCurrentFrame();
	const p = interpolate(f - start, [0, 12], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
	const x = W - 260, y0 = 150, y1 = H - 150;
	const yOf = (d: number) => y0 + (d / max) * (y1 - y0);
	const ticks = [];
	for (let d = 0; d <= max; d += 250) ticks.push(d);
	return (
		<g opacity={p}>
			<line x1={x} y1={y0} x2={x} y2={y1} stroke="#E6F2F4" strokeWidth={3} opacity={0.55} />
			{ticks.map((d) => (
				<g key={d}>
					<line x1={x} y1={yOf(d)} x2={x + (d % 1000 === 0 ? 34 : 16)} y2={yOf(d)} stroke="#E6F2F4" strokeWidth={3} opacity={0.55} />
					{d % 1000 === 0 && <text x={x + 46} y={yOf(d) + 10} fontFamily="Mont" fontWeight={700} fontSize={28} fill="#E6F2F4" opacity={0.75}>{d.toLocaleString('en-US')} M</text>}
				</g>
			))}
			<g transform={`translate(${x} ${yOf(depth)})`}>
				<polygon points="-6,0 -40,-20 -40,20" fill={C.red} />
				<text x={-56} y={12} textAnchor="end" fontFamily="Mont" fontWeight={800} fontSize={40} fill={C.red}>{Math.round(depth).toLocaleString('en-US')} M</text>
			</g>
		</g>
	);
};

export const DeepLight: React.FC<{x: number; y: number; start: number; r?: number}> = ({x, y, start, r = 9}) => {
	const f = useCurrentFrame();
	const o = interpolate(f - start, [0, 36], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: ease});
	const tw = 0.85 + 0.15 * Math.sin(f / 9);
	return (
		<g opacity={o * tw}>
			<defs>
				<radialGradient id="dl">
					<stop offset="0" stopColor="#FFFFFF" />
					<stop offset="0.2" stopColor="#CFF7FF" stopOpacity={0.7} />
					<stop offset="1" stopColor="#7FE3EE" stopOpacity={0} />
				</radialGradient>
			</defs>
			<circle cx={x} cy={y} r={r * 9} fill="url(#dl)" opacity={0.7} />
			<ellipse cx={x} cy={y} rx={r * 1.5} ry={r * 0.7} fill="#FFFFFF" />
		</g>
	);
};
