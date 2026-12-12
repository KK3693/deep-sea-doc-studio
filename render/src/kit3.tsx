// Graphics kit part 3: the remaining story devices. Same look: dark water, outlines, one key light, vivid accents.
import React from 'react';
import {useCurrentFrame, interpolate, Easing, random} from 'remotion';
import {W, H, C, OUT, Water, Overlay, Kicker, Title, Measure, ease} from './kit';
import {Whitetip} from './shark';
import {Diver} from './diver';
const clamp = {extrapolateLeft: 'clamp' as const, extrapolateRight: 'clamp' as const};
const pop = (f: number, s = 0, d = 10) => interpolate(f - s, [0, d], [0, 1], {...clamp, easing: Easing.out(Easing.cubic)});

/** Year / era card on black: huge year, spaced kicker, optional second light word. */
export const YearCard: React.FC<{year: string; kicker?: string; light?: string; sepia?: boolean}> = ({year, kicker, light, sepia}) => {
	const f = useCurrentFrame(); const p = pop(f, 6, 14);
	return (
		<svg width={W} height={H}>
			<rect width={W} height={H} fill="#000" />
			<g opacity={p} transform={`translate(0 ${(1 - p) * 20})`}>
				<text x={W / 2} y={790} textAnchor="middle" fontFamily="Mont" fontSize={300} letterSpacing={10} fill="#FFFFFF">
					<tspan fontWeight={800}>{year}</tspan>{light && <tspan fontWeight={300} dx={40}>{light}</tspan>}
				</text>
				{kicker && <text x={W / 2} y={900} textAnchor="middle" fontFamily="Mont" fontWeight={700} fontSize={40} fill={sepia ? '#D8C9A8' : '#BFD3D7'} letterSpacing={16}>{kicker}</text>}
			</g>
			<Overlay vig={0.4} />
		</svg>
	);
};

/** Myth vs record split card. */
export const MythCard: React.FC<{myth: string[]; record: string[]; mythNum?: string; recordNum?: string; reveal?: number}> = ({myth, record, mythNum, recordNum, reveal = 40}) => {
	const f = useCurrentFrame();
	const a = pop(f, 0), b = pop(f, reveal), x = pop(f, reveal - 10, 8);
	return (
		<svg width={W} height={H}>
			<Water centre="#123540" edge="#030A0E" keyX={0.5} rays={0.06} pool={0.4} snow={30} bokeh={6} seed="myth" />
			<g opacity={a}>
				<rect x={180} y={260} width={1020} height={860} rx={22} fill="#1A0D0F" stroke={C.red} strokeWidth={6} />
				<text x={240} y={360} fontFamily="Mont" fontWeight={800} fontSize={56} letterSpacing={6} fill={C.red}>THE MYTH</text>
				<line x1={240} y1={385} x2={560} y2={385} stroke={C.red} strokeWidth={6} />
				{mythNum && <text x={690} y={640} textAnchor="middle" fontFamily="Mont" fontWeight={800} fontSize={220} fill="#FFFFFF" opacity={1 - 0.6 * x}>{mythNum}</text>}
				{myth.map((l, i) => <text key={i} x={690} y={(mythNum ? 760 : 560) + i * 70} textAnchor="middle" fontFamily="Mont" fontWeight={700} fontSize={50} fill="#F2E8E8">{l}</text>)}
				<g opacity={x} transform={`translate(690 980) scale(${1.4 - 0.4 * x}) rotate(-8)`}>
					<rect x={-240} y={-62} width={480} height={124} rx={12} fill="#1A0D0F" stroke={C.red} strokeWidth={10} />
					<text x={0} y={24} textAnchor="middle" fontFamily="Mont" fontWeight={800} fontSize={68} fill={C.red} letterSpacing={6}>UNPROVEN</text>
				</g>
			</g>
			<g opacity={b} transform={`translate(0 ${(1 - b) * 30})`}>
				<rect x={1360} y={260} width={1020} height={860} rx={22} fill="#0C1F17" stroke={C.green} strokeWidth={6} />
				<text x={1420} y={360} fontFamily="Mont" fontWeight={800} fontSize={56} letterSpacing={6} fill={C.green}>THE RECORD</text>
				<line x1={1420} y1={385} x2={1800} y2={385} stroke={C.green} strokeWidth={6} />
				{recordNum && <text x={1870} y={640} textAnchor="middle" fontFamily="Mont" fontWeight={800} fontSize={200} fill="#FFFFFF">{recordNum}</text>}
				{record.map((l, i) => <text key={i} x={1870} y={(recordNum ? 760 : 560) + i * 70} textAnchor="middle" fontFamily="Mont" fontWeight={700} fontSize={50} fill="#E8F2EC">{l}</text>)}
			</g>
			<Overlay vig={0.5} />
		</svg>
	);
};

/** Rubber stamp slamming onto a scene. */
export const Stamp: React.FC<{text: string; colour?: string; x?: number; y?: number; at?: number; rot?: number; size?: number}> = ({text, colour = C.red, x = W / 2, y = H / 2, at = 12, rot = -10, size = 120}) => {
	const f = useCurrentFrame(); const p = interpolate(f - at, [0, 6], [0, 1], clamp);
	const w = text.length * size * 0.72 + 120;
	return (
		<g opacity={p} transform={`translate(${x} ${y}) rotate(${rot}) scale(${1.6 - 0.6 * p})`}>
			<rect x={-w / 2} y={-size * 0.95} width={w} height={size * 1.9} rx={18} fill="none" stroke={colour} strokeWidth={size * 0.12} />
			<text x={0} y={size * 0.36} textAnchor="middle" fontFamily="Mont" fontWeight={800} fontSize={size} letterSpacing={size * 0.08} fill={colour}>{text}</text>
		</g>
	);
};

/** Dorsal fin silhouette with notches (for photo-ID). */
export const FinCard: React.FC<{x: number; y: number; s?: number; notch: number[]; label?: string; match?: 'yes' | 'no'; p?: number}> = ({x, y, s = 1, notch, label, match, p = 1}) => (
	<g transform={`translate(${x} ${y}) scale(${s})`} opacity={p}>
		<rect x={-200} y={-230} width={400} height={400} rx={16} fill="#0A1C22" stroke="#B7CFD4" strokeWidth={4} opacity={0.95} />
		<path d={`M -150 120 C -130 20 -80 -120 -10 -150 C 40 -170 70 -120 60 -60 ${notch.map((n, i) => `L ${70 + i * 6} ${-40 + i * 40} L ${70 + i * 6 - n} ${-28 + i * 40} L ${70 + i * 6} ${-16 + i * 40}`).join(' ')} C 80 60 110 100 150 120 Z`} fill="#6B655C" stroke={C.line} strokeWidth={OUT} />
		<path d="M -60 -100 C -30 -150 30 -170 55 -110 C 30 -126 -20 -120 -60 -100 Z" fill="#F4F6F1" />
		{label && <text x={0} y={155} textAnchor="middle" fontFamily="Mont" fontWeight={700} fontSize={30} letterSpacing={4} fill="#FFFFFF">{label}</text>}
		{match === 'no' && <path d="M -120 -150 L 120 90 M 120 -150 L -120 90" stroke={C.red} strokeWidth={18} strokeLinecap="round" />}
		{match === 'yes' && <path d="M -100 -20 L -30 60 L 120 -120" stroke={C.green} strokeWidth={18} fill="none" strokeLinecap="round" />}
	</g>
);

/** Photo-ID: fin grid, baited-camera rig, or comparison of two fins. */
export const FinIDs: React.FC<{mode: 'grid' | 'compare' | 'rig'; stamp?: string}> = ({mode, stamp}) => {
	const f = useCurrentFrame();
	if (mode === 'rig') {
		return (
			<svg width={W} height={H}>
				<Water centre="#1A4A57" edge="#020709" keyX={0.5} rays={0.22} pool={0.6} seed="rig" />
				<rect width={W} height={160} fill="#9FE0E6" opacity={0.35} />
				<line x1={1280} y1={0} x2={1280} y2={620} stroke="#D9DEE0" strokeWidth={5} />
				<rect x={1180} y={600} width={200} height={140} rx={18} fill="#2A3238" stroke={C.line} strokeWidth={OUT} />
				<circle cx={1240} cy={670} r={36} fill="#0A1418" stroke="#7FE3F0" strokeWidth={6} />
				<line x1={1380} y1={670} x2={1640} y2={670} stroke="#D9DEE0" strokeWidth={5} />
				<path d="M 1640 640 L 1720 670 L 1640 700 Z" fill="#9A7B62" stroke={C.line} strokeWidth={OUT} />
				<Whitetip x={300 + f * 3} y={1000} scale={0.7} lit={0.95} id="rigw" />
				<Kicker x={W / 2} y={1360} text="BAITED CAMERA · CAT ISLAND, THE BAHAMAS" anchor="middle" />
				<Overlay />
			</svg>
		);
	}
	if (mode === 'compare') {
		const p = pop(f, 0, 10), q = pop(f, 16, 10);
		return (
			<svg width={W} height={H}>
				<Water centre="#123540" edge="#030A0E" keyX={0.5} rays={0} pool={0.4} snow={30} bokeh={6} seed="cmp" />
				<FinCard x={860} y={720} s={1.5} notch={[30, 0, 18]} label="ATTACKING SHARK" p={p} />
				<FinCard x={1700} y={720} s={1.5} notch={[0, 26, 0]} label="SHARK CAUGHT" p={q} />
				{stamp && <Stamp text={stamp} at={34} y={1230} size={90} rot={-4} />}
				<Overlay vig={0.5} />
			</svg>
		);
	}
	return (
		<svg width={W} height={H}>
			<Water centre="#123540" edge="#030A0E" keyX={0.5} rays={0} pool={0.4} snow={30} bokeh={6} seed="grid" />
			{new Array(10).fill(0).map((_, i) => (
				<FinCard key={i} x={420 + (i % 5) * 430} y={520 + Math.floor(i / 5) * 470} s={0.95} notch={[random('n1' + i) * 34, random('n2' + i) * 34, random('n3' + i) * 30]} label={`#${String(i * 5 + 3).padStart(2, '0')}`} p={pop(f, i * 3, 8)} />
			))}
			<Title x={W / 2} y={170} text="TOLD APART BY THEIR FINS" anchor="middle" size={84} />
			<Overlay vig={0.5} />
		</svg>
	);
};

/** Big number counting up, with kicker. */
export const BigCounter: React.FC<{to: number; prefix?: string; suffix?: string; kicker: string; colour?: string; dur?: number; decimals?: number; sub?: string}> = ({to, prefix = '', suffix = '', kicker, colour = '#FFFFFF', dur = 40, decimals = 0, sub}) => {
	const f = useCurrentFrame();
	const v = interpolate(f, [4, 4 + dur], [0, to], {...clamp, easing: Easing.out(Easing.cubic)});
	const txt = v.toLocaleString('en-US', {minimumFractionDigits: decimals, maximumFractionDigits: decimals});
	return (
		<svg width={W} height={H}>
			<Water centre="#123540" edge="#030A0E" keyX={0.5} rays={0.06} pool={0.45} snow={40} bokeh={8} seed={'bc' + to} />
			<text x={W / 2} y={800} textAnchor="middle" fontFamily="Mont" fontWeight={800} fontSize={300} fill={colour}>{prefix}{prefix ? to.toFixed(decimals) : txt}{suffix}</text>
			<Kicker x={W / 2} y={940} text={kicker} anchor="middle" start={10} />
			{sub && <Kicker x={W / 2} y={1010} text={sub} anchor="middle" start={18} colour="#9FB6BC" />}
			<Overlay vig={0.5} />
		</svg>
	);
};

/** Day dial: hours sweep through N days (Indianapolis drift). */
export const TimeDial: React.FC<{days: number; label?: string}> = ({days, label = 'ADRIFT'}) => {
	const f = useCurrentFrame();
	const t = interpolate(f, [0, 90], [0, days], {...clamp, easing: ease});
	const ang = (t % 1) * 360;
	return (
		<svg width={W} height={H}>
			<Water centre="#0E2A33" edge="#010406" keyX={0.5} rays={0} pool={0.3} snow={40} bokeh={8} seed="td" />
			<g transform={`translate(${W / 2} 700)`}>
				<circle r={330} fill="#071A20" stroke="#E6F2F4" strokeWidth={8} />
				{new Array(24).fill(0).map((_, i) => <line key={i} x1={0} y1={-300} x2={0} y2={i % 6 ? -280 : -250} stroke="#E6F2F4" strokeWidth={i % 6 ? 4 : 8} transform={`rotate(${i * 15})`} />)}
				<path d={`M 0 0 L 0 -320 A 320 320 0 ${ang > 180 ? 1 : 0} 1 ${320 * Math.sin((ang * Math.PI) / 180)} ${-320 * Math.cos((ang * Math.PI) / 180)} Z`} fill={C.red} opacity={0.25} />
				<line x1={0} y1={0} x2={0} y2={-280} stroke={C.red} strokeWidth={12} strokeLinecap="round" transform={`rotate(${ang})`} />
				<circle r={18} fill={C.red} />
			</g>
			<text x={W / 2} y={1200} textAnchor="middle" fontFamily="Mont" fontWeight={800} fontSize={120} fill="#FFFFFF">DAY {Math.min(days, Math.floor(t) + 1)}</text>
			<Kicker x={W / 2} y={1290} text={label} anchor="middle" />
			<Overlay vig={0.6} />
		</svg>
	);
};

/** Numbered steps, appearing one by one with green ticks; `upto` = how many are shown. */
export const StepsList: React.FC<{steps: string[]; upto: number; highlight?: number}> = ({steps, upto, highlight}) => {
	const f = useCurrentFrame();
	return (
		<svg width={W} height={H}>
			<Water centre="#143A45" edge="#030A0E" keyX={0.75} rays={0.14} pool={0.5} seed="steps" />
			<Diver x={1960} y={900} scale={0.75} flip kick={0.3} id="stp" />
			{steps.slice(0, upto).map((s, i) => {
				const p = pop(f, i === upto - 1 ? 4 : -20);
				const hi = i === (highlight ?? upto - 1);
				return (
					<g key={i} opacity={p * (hi ? 1 : 0.55)} transform={`translate(${200 + (1 - p) * 30} ${300 + i * 190})`}>
						<circle cx={50} cy={0} r={50} fill={hi ? C.green : '#1C3A42'} stroke={C.line} strokeWidth={OUT} />
						<text x={50} y={20} textAnchor="middle" fontFamily="Mont" fontWeight={800} fontSize={56} fill="#FFFFFF">{i + 1}</text>
						<text x={140} y={22} fontFamily="Mont" fontWeight={800} fontSize={64} fill="#FFFFFF">{s}</text>
					</g>
				);
			})}
			<Overlay vig={0.5} />
		</svg>
	);
};

/** Breach: whitetip spinning out of the water with spray and a pilot fish. */
export const Breach: React.FC = () => {
	const f = useCurrentFrame();
	const t = interpolate(f, [0, 70], [0, 1], clamp);
	const y = 1100 - Math.sin(t * Math.PI) * 820, rot = -70 + t * 140 + f * 2;
	return (
		<svg width={W} height={H}>
			<defs><linearGradient id="bsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#1C4A66" /><stop offset="1" stopColor="#7FB3C6" /></linearGradient></defs>
			<rect width={W} height={900} fill="url(#bsky)" />
			<rect y={900} width={W} height={540} fill="#0E3A46" />
			<g transform={`translate(1280 ${y}) rotate(${rot})`}><Whitetip x={-500} y={0} scale={0.9} lit={1.1} swim={2} id="br" /></g>
			{t > 0.05 && new Array(26).fill(0).map((_, i) => {
				const a = random('sa' + i) * Math.PI, r = (60 + random('sr' + i) * 420) * Math.min(1, t * 3);
				return <circle key={i} cx={1280 + Math.cos(a) * r * (random('sx' + i) > 0.5 ? 1 : -1)} cy={900 - Math.sin(a) * r * 0.8 + t * 120} r={8 + random('sz' + i) * 22} fill="#E9F7FA" stroke={C.line} strokeWidth={3} opacity={0.9} />;
			})}
			<path d="M 0 900 Q 640 880 1280 900 T 2560 900" stroke="#E9F7FA" strokeWidth={8} fill="none" />
			<Measure x1={1900} x2={1900} y={900} label="" />
			<line x1={1950} y1={900} x2={1950} y2={480} stroke={C.yellow} strokeWidth={6} strokeDasharray="22 14" />
			<text x={1990} y={700} fontFamily="Mont" fontWeight={800} fontSize={64} fill={C.yellow}>~2 M</text>
			<Kicker x={200} y={1360} text="MALDIVES · PACIFIC CONSERVATION BIOLOGY, 2026" />
			<Overlay vig={0.45} />
		</svg>
	);
};

/** Biologging tag on the dorsal fin + depth/energy trace. */
export const Tagging: React.FC<{mode?: 'tag' | 'energy' | 'sat'}> = ({mode = 'tag'}) => {
	const f = useCurrentFrame();
	const pts = new Array(120).fill(0).map((_, i) => `${300 + i * 16},${1180 - 120 - Math.sin(i / 9) * 40 - (mode === 'energy' ? 0 : Math.abs(Math.sin(i / 23)) * 120)}`).slice(0, Math.max(2, Math.floor(f * 1.6)));
	return (
		<svg width={W} height={H}>
			<Water centre="#143A45" edge="#030A0E" keyX={0.45} rays={0.18} pool={0.55} seed={'tag' + mode} />
			<Whitetip x={560} y={520} scale={1.05} lit={1} id={'tg' + mode} />
			<g transform="translate(1030 270) rotate(-10)">
				<rect x={0} y={0} width={70} height={130} rx={18} fill={mode === 'sat' ? C.yellow : C.orange} stroke={C.line} strokeWidth={OUT} />
				<line x1={35} y1={0} x2={35} y2={-90} stroke="#D9DEE0" strokeWidth={6} />
			</g>
			<rect x={260} y={940} width={2040} height={330} rx={16} fill="#06161B" stroke="#B7CFD4" strokeWidth={3} opacity={0.9} />
			<polyline points={pts.join(' ')} fill="none" stroke={mode === 'energy' ? C.green : '#7FE3F0'} strokeWidth={7} />
			<Kicker x={300} y={990} text={mode === 'energy' ? 'ENERGY USED · LOW AND STEADY' : mode === 'sat' ? 'SATELLITE TAG · UNIVERSITY OF HAWAII, 2026' : 'MOTION TAG · FIU'} />
			<Overlay vig={0.5} />
		</svg>
	);
};

/** Diver on the boat deck after the dive, towel, sunset: the deadpan button. */
export const DiverDeck: React.FC = () => {
	const f = useCurrentFrame();
	return (
		<svg width={W} height={H}>
			<defs><linearGradient id="dsk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#152B44" /><stop offset="0.7" stopColor="#C8664A" /><stop offset="1" stopColor="#F0A060" /></linearGradient></defs>
			<rect width={W} height={900} fill="url(#dsk)" />
			<rect y={880} width={W} height={560} fill="#0E2E3A" />
			<path d="M 300 980 L 2300 980 L 2200 1200 L 420 1200 Z" fill="#E9EEF0" stroke={C.line} strokeWidth={OUT} />
			<rect x={300} y={940} width={2000} height={40} fill="#C9D3D6" stroke={C.line} strokeWidth={OUT} />
			<g transform="translate(1150 640)"><Diver x={0} y={0} scale={0.6} flip kick={0} bubbles={false} id="dd" /></g>
			<g transform="translate(1600 640) rotate(-6)">
				<rect x={0} y={0} width={480} height={300} rx={12} fill="#F2E8D5" stroke={C.line} strokeWidth={OUT} />
				<text x={30} y={70} fontFamily="Mont" fontWeight={800} fontSize={40} fill="#1A1A1A">DIVE LOG</text>
				<text x={30} y={150} fontFamily="Mont" fontWeight={700} fontSize={34} fill="#3A3A3A">Max depth: 18 m</text>
				<text x={30} y={220} fontFamily="Mont" fontWeight={700} fontSize={34} fill="#3A3A3A">Notes: "nice sighting"</text>
			</g>
			<Overlay vig={0.45} />
		</svg>
	);
};

/** Generic icon grid: N icons, `lit` of them highlighted. Icons: sailor, desk, pup, fin. */
export const IconGrid: React.FC<{n: number; lit: number; icon: 'sailor' | 'pup' | 'desk'; cols?: number; title?: string; kicker?: string; litColour?: string; fadeLit?: boolean}> = ({n, lit, icon, cols = 20, title, kicker, litColour = '#E6F2F4', fadeLit}) => {
	const f = useCurrentFrame();
	const rows = Math.ceil(n / cols), cell = Math.min(1900 / cols, 820 / rows);
	const x0 = W / 2 - (cols * cell) / 2 + cell / 2, y0 = 340;
	const shown = Math.floor(interpolate(f, [0, 40], [0, n], clamp));
	const Icon = ({on}: {on: boolean}) => {
		const col = on ? litColour : '#2B4A52';
		if (icon === 'pup') return <path d="M -30 0 C -20 -14 10 -16 30 -4 L 42 -12 L 40 8 L 30 4 C 10 14 -20 12 -30 0 Z" fill={col} />;
		if (icon === 'desk') return <g fill={col}><rect x={-26} y={-12} width={52} height={10} /><rect x={-22} y={-2} width={6} height={20} /><rect x={16} y={-2} width={6} height={20} /></g>;
		return <g fill={col}><circle cx={0} cy={-16} r={9} /><path d="M -14 18 Q -14 -4 0 -4 Q 14 -4 14 18 Z" /></g>;
	};
	return (
		<svg width={W} height={H}>
			<Water centre="#123540" edge="#030A0E" keyX={0.5} rays={0} pool={0.4} snow={30} bokeh={6} seed={'ig' + icon + n} />
			{new Array(Math.min(n, shown)).fill(0).map((_, i) => {
				const on = fadeLit ? i >= n - lit : i < lit;
				return <g key={i} transform={`translate(${x0 + (i % cols) * cell} ${y0 + Math.floor(i / cols) * cell}) scale(${cell / 70})`}><Icon on={on} /></g>;
			})}
			{title && <Title x={W / 2} y={220} text={title} anchor="middle" size={96} />}
			{kicker && <Kicker x={W / 2} y={1360} text={kicker} anchor="middle" />}
			<Overlay vig={0.5} />
		</svg>
	);
};

/** Diet receipt scrolling out of a printer. */
export const Receipt: React.FC<{items: string[]}> = ({items}) => {
	const f = useCurrentFrame();
	const shown = Math.floor(interpolate(f, [0, items.length * 8], [0, items.length], clamp));
	return (
		<svg width={W} height={H}>
			<Water centre="#143A45" edge="#030A0E" keyX={0.3} rays={0.16} pool={0.5} seed="rc" />
			<Whitetip x={180} y={760} scale={0.85} lit={1} id="rcw" />
			<g transform={`translate(1500 ${120 - shown * 6}) rotate(3)`}>
				<path d={`M 0 0 L 760 0 L 760 ${200 + shown * 90} ${new Array(16).fill(0).map((_, i) => `L ${760 - (i + 0.5) * 47.5} ${200 + shown * 90 + (i % 2 ? 0 : 22)}`).join(' ')} L 0 ${200 + shown * 90} Z`} fill="#F4F1E8" stroke={C.line} strokeWidth={OUT} />
				<text x={380} y={90} textAnchor="middle" fontFamily="Mont" fontWeight={800} fontSize={52} fill="#1A1A1A">ORDER #0001</text>
				<line x1={40} y1={130} x2={720} y2={130} stroke="#1A1A1A" strokeWidth={3} strokeDasharray="10 8" />
				{items.slice(0, shown).map((it, i) => (
					<g key={i}>
						<text x={50} y={200 + i * 90} fontFamily="Mont" fontWeight={700} fontSize={46} fill={it === 'GARBAGE' ? C.red : '#1A1A1A'}>{it}</text>
						<text x={710} y={200 + i * 90} textAnchor="end" fontFamily="Mont" fontWeight={700} fontSize={46} fill="#1A1A1A">1x</text>
					</g>
				))}
			</g>
			<Overlay vig={0.5} />
		</svg>
	);
};

/** End screen: two video slots + question. */
export const EndScreen: React.FC = () => {
	const f = useCurrentFrame();
	return (
		<svg width={W} height={H}>
			<Water centre="#0E2A33" edge="#010406" keyX={0.5} rays={0.12} pool={0.4} seed="end" />
			<Whitetip x={1500 - f * 1.5} y={1300} scale={0.5} lit={0.6} id="endw" />
			<Title x={W / 2} y={240} text="WHICH ANIMAL NEXT?" anchor="middle" size={110} />
			<rect x={260} y={420} width={940} height={530} rx={20} fill="none" stroke="#E6F2F4" strokeWidth={5} strokeDasharray="20 14" opacity={0.6} />
			<rect x={1360} y={420} width={940} height={530} rx={20} fill="none" stroke="#E6F2F4" strokeWidth={5} strokeDasharray="20 14" opacity={0.6} />
			<Kicker x={W / 2} y={1060} text="TELL ME IN THE COMMENTS" anchor="middle" />
			<Overlay vig={0.5} />
		</svg>
	);
};
