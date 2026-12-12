// Graphics kit part 2: maps, polaroid, quote card, pilot whales + squid-scar x-ray, stadium count, longline,
// DNA family tree, dive boat + ladder. Same look as kit v3 (dark, outlined, one key light, vivid accents).
import React from 'react';
import {useCurrentFrame, interpolate, Easing, random} from 'remotion';
import maps from './maps.json';
import {W, H, C, OUT, Water, Overlay, Kicker, Title, ease} from './kit';
import {Whitetip} from './shark';
import {Diver} from './diver';
const clamp = {extrapolateLeft: 'clamp' as const, extrapolateRight: 'clamp' as const};
const M = maps as any;

/** Regional map: tan land with dark outline, deep teal sea, red pulsing marker, labels. */
export const MapCard: React.FC<{map: 'redsea' | 'natal' | 'bahamas' | 'philsea'; marker: string; label?: string; kicker?: string; others?: Record<string, string>; zoom?: number; start?: number; tint?: 'sepia' | 'none'}> = ({map, marker, label, kicker, others = {}, zoom = 0.12, start = 0, tint = 'none'}) => {
	const f = useCurrentFrame();
	const m = M[map];
	const [mx, my] = m.points[marker];
	const s = 1 + (zoom / 100) * f;
	const p = interpolate(f - start, [0, 12], [0, 1], clamp);
	return (
		<svg width={W} height={H}>
			<defs>
				<radialGradient id="msea" cx={mx / W} cy={my / H} r="0.9"><stop offset="0" stopColor="#14505C" /><stop offset="1" stopColor="#041217" /></radialGradient>
				<pattern id="mw" width="90" height="46" patternUnits="userSpaceOnUse"><path d="M0 23 Q 22 13 45 23 T 90 23" fill="none" stroke="#6FC0CC" strokeWidth={2} opacity={0.1} /></pattern>
				<radialGradient id="mglow"><stop offset="0" stopColor={C.red} stopOpacity={0.55} /><stop offset="1" stopColor={C.red} stopOpacity={0} /></radialGradient>
			</defs>
			<g transform={`translate(${mx} ${my}) scale(${s}) translate(${-mx} ${-my})`}>
				<rect x={-200} y={-200} width={W + 400} height={H + 400} fill="url(#msea)" />
				<rect x={-200} y={-200} width={W + 400} height={H + 400} fill="url(#mw)" />
				<path d={m.land} fill={C.tan} stroke={C.line} strokeWidth={OUT / s} />
				<path d={m.borders} fill="none" stroke="#7A6A4C" strokeWidth={3 / s} strokeDasharray="10 8" opacity={0.6} />
				{Object.entries(others).map(([k, txt]) => {
					const [x, y] = m.points[k];
					return (
						<g key={k}>
							<circle cx={x} cy={y} r={10 / s} fill="#E6F2F4" stroke={C.line} strokeWidth={3 / s} />
							<text x={x + 22 / s} y={y + 10 / s} fontFamily="Mont" fontWeight={700} fontSize={30 / s} letterSpacing={4 / s} fill="#F2EEE4">{txt}</text>
						</g>
					);
				})}
				<circle cx={mx} cy={my} r={160 / s} fill="url(#mglow)" />
				{[0, 1, 2].map((i) => {
					const q = ((f + i * 20) % 60) / 60;
					return <circle key={i} cx={mx} cy={my} r={(20 + q * 120) / s} fill="none" stroke={C.red} strokeWidth={4 / s} opacity={0.75 * (1 - q)} />;
				})}
				<circle cx={mx} cy={my} r={18 / s} fill={C.red} stroke={C.line} strokeWidth={OUT / s} />
			</g>
			{tint === 'sepia' && <rect width={W} height={H} fill="#6B4A22" opacity={0.18} style={{mixBlendMode: 'color'}} />}
			<g opacity={p}>
				{label && <Title x={mx > W / 2 ? 200 : W - 200} y={300} text={label} anchor={mx > W / 2 ? 'start' : ('end' as any)} size={96} start={start} />}
				{kicker && <Kicker x={mx > W / 2 ? 205 : W - 205} y={380} text={kicker} anchor={mx > W / 2 ? 'start' : 'end'} start={start + 4} />}
			</g>
			<Overlay vig={0.55} />
		</svg>
	);
};

/** World range map: Equal Earth, tropics band in red, the whitetip range. */
export const WorldRange: React.FC<{start?: number}> = ({start = 0}) => {
	const f = useCurrentFrame();
	const w = M.world;
	const p = interpolate(f - start, [0, 30], [0, 1], {...clamp, easing: ease});
	return (
		<svg width={W} height={H}>
			<rect width={W} height={H} fill="#030B0F" />
			<path d={w.sphere} fill="#0F3B46" stroke={C.line} strokeWidth={OUT} />
			<clipPath id="sph"><path d={w.sphere} /></clipPath>
			<g clipPath="url(#sph)">
				<path d={w.band} fill={C.red} opacity={0.16 * p} />
				<path d={w.land} fill={C.tan} stroke={C.line} strokeWidth={3} />
				{w.tropics.map((d: string, i: number) => <path key={i} d={d} fill="none" stroke={C.red} strokeWidth={4} strokeDasharray="14 10" opacity={0.8 * p} />)}
			</g>
			<Title x={W / 2} y={150} text="EVERY TROPICAL OCEAN" anchor="middle" size={88} start={start + 10} />
			<Overlay vig={0.5} />
		</svg>
	);
};

/** Polaroid with an illustrated survivor portrait, taped, sepia. */
export const Polaroid: React.FC<{x: number; y: number; rot?: number; caption: string; sub?: string; start?: number; s?: number}> = ({x, y, rot = -4, caption, sub, start = 0, s = 1}) => {
	const f = useCurrentFrame();
	const p = interpolate(f - start, [0, 12], [0, 1], {...clamp, easing: Easing.out(Easing.back(1.4))});
	const st = {stroke: C.line, strokeWidth: OUT};
	return (
		<g transform={`translate(${x} ${y + (1 - p) * 60}) rotate(${rot + (1 - p) * 6}) scale(${s})`} opacity={Math.min(1, p * 1.5)}>
			<rect x={-300} y={-340} width={600} height={720} rx={6} fill="#EFE7D6" {...st} />
			<rect x={-260} y={-300} width={520} height={520} fill="#6B5A44" />
			{/* portrait: sailor, shoulders up, sepia */}
			<rect x={-260} y={-300} width={520} height={520} fill="url(#sepbg)" />
			<defs><radialGradient id="sepbg" cx="0.5" cy="0.35" r="0.8"><stop offset="0" stopColor="#B49870" /><stop offset="1" stopColor="#4A3B2A" /></radialGradient></defs>
			<path d="M -200 220 Q -190 90 -80 60 L 80 60 Q 190 90 200 220 Z" fill="#2E2A26" {...st} />
			<path d="M -60 60 L 0 140 L 60 60 Z" fill="#E8DFC8" {...st} />
			<rect x={-38} y={10} width={76} height={60} fill="#C49A72" {...st} />
			<ellipse cx={0} cy={-60} rx={95} ry={115} fill="#C9A07A" {...st} />
			<path d="M -98 -90 Q -90 -190 0 -186 Q 92 -190 98 -92 Q 60 -140 0 -136 Q -60 -140 -98 -90 Z" fill="#2A221C" {...st} />
			<path d="M -112 -118 Q 0 -170 112 -118 L 100 -96 Q 0 -128 -100 -96 Z" fill="#F2EEE4" {...st} />
			<circle cx={-34} cy={-60} r={8} fill="#2A221C" /><circle cx={34} cy={-60} r={8} fill="#2A221C" />
			<path d="M -22 10 L 22 8" fill="none" stroke="#5A3E2A" strokeWidth={5} strokeLinecap="round" />
			<path d="M -95 -40 Q -80 60 0 56 Q -60 40 -70 -40 Z" fill="#000" opacity={0.18} />
			<path d="M -40 -84 L -22 -80 M 22 -80 L 42 -84" stroke="#2A221C" strokeWidth={6} strokeLinecap="round" />
			<rect x={-260} y={-300} width={520} height={520} fill="#7A5A2A" opacity={0.18} style={{mixBlendMode: 'multiply'}} />
			<text x={0} y={292} textAnchor="middle" fontFamily="Mont" fontWeight={800} fontSize={40} fill="#2A2420" letterSpacing={2}>{caption}</text>
			{sub && <text x={0} y={340} textAnchor="middle" fontFamily="Mont" fontWeight={700} fontSize={24} fill="#6A5E52" letterSpacing={5}>{sub}</text>}
			<rect x={-90} y={-372} width={180} height={56} fill="#E9DDB8" opacity={0.85} transform="rotate(-6)" />
		</g>
	);
};

/** Quote card: cream, red left bar, source line. */
export const QuoteCard: React.FC<{quote: string[]; source: string; start?: number}> = ({quote, source, start = 0}) => {
	const f = useCurrentFrame();
	const p = interpolate(f - start, [0, 10], [0, 1], {...clamp, easing: Easing.out(Easing.cubic)});
	return (
		<g opacity={p} transform={`translate(${W / 2 - 900} ${H / 2 - 300 + (1 - p) * 30})`}>
			<rect width={1800} height={600} rx={14} fill="#F2E8D5" stroke={C.line} strokeWidth={OUT} />
			<rect width={26} height={600} fill={C.red} />
			<text x={120} y={150} fontFamily="Mont" fontWeight={800} fontSize={180} fill={C.red} opacity={0.35}>“</text>
			{quote.map((l, i) => <text key={i} x={140} y={250 + i * 100} fontFamily="Mont" fontWeight={800} fontSize={80} fill="#1A1A1A">{l}</text>)}
			<text x={140} y={250 + quote.length * 100 + 40} fontFamily="Mont" fontWeight={700} fontSize={34} letterSpacing={8} fill="#6A5E52">{source}</text>
		</g>
	);
};

/** Short-finned pilot whale, side view facing left (bulbous melon, dark, sickle dorsal). */
export const PilotWhale: React.FC<{x: number; y: number; s?: number; id: string}> = ({x, y, s = 1, id}) => {
	const f = useCurrentFrame();
	const bob = Math.sin(f / 20 + x) * 6;
	const st = {stroke: C.line, strokeWidth: OUT / s};
	return (
		<g transform={`translate(${x} ${y + bob}) scale(${s})`}>
			<path d="M 0 0 C 0 -70 60 -96 160 -96 C 360 -96 560 -70 760 -20 L 900 -10 L 900 14 L 760 24 C 560 64 300 86 160 80 C 50 76 0 50 0 0 Z" fill="#1C2328" {...st} />
			<path d="M 330 -94 C 360 -170 420 -200 470 -196 C 440 -170 430 -130 450 -86 Z" fill="#1C2328" {...st} />
			<path d="M 890 -8 C 930 -80 990 -110 1020 -100 C 990 -60 960 -20 960 0 C 960 20 990 60 1020 100 C 990 110 930 80 890 12 Z" fill="#1C2328" {...st} />
			<path d="M 220 60 C 260 130 330 160 380 150 C 350 120 320 90 300 66 Z" fill="#161C20" {...st} />
			<path d="M 80 -60 C 150 -92 260 -96 400 -92" fill="none" stroke={C.rim} strokeWidth={5 / s} opacity={0.55} strokeLinecap="round" />
			<circle cx={120} cy={-14} r={8} fill="#000" />
			<path d="M 40 30 Q 70 36 100 30" stroke="#000" strokeWidth={4} opacity={0.5} fill="none" />
		</g>
	);
};

export const PilotWhaleScene: React.FC = () => {
	const f = useCurrentFrame();
	return (
		<svg width={W} height={H}>
			<Water centre="#14404C" edge="#020709" keyX={0.4} rays={0.2} pool={0.6} seed="pw" />
			{[0, 1, 2].map((i) => (
				<g key={i}>
					{[0, 1, 2].map((r) => {
						const q = ((f / 40 + r / 3) % 1);
						return <path key={r} d={`M ${520 + i * 260 - 40} ${520 + i * 90} m ${-q * 400} ${-q * 160} a ${q * 400} ${q * 300} 0 0 0 0 ${q * 620}`} fill="none" stroke="#7FE3B0" strokeWidth={4} opacity={0.55 * (1 - q)} />;
					})}
					<PilotWhale x={480 + i * 260 - f * 2} y={480 + i * 90} s={0.62 - i * 0.06} id={'pw' + i} />
				</g>
			))}
			<Whitetip x={1500 - f * 2} y={1000} scale={0.7} lit={0.85} id="pws" />
			<Kicker x={W / 2} y={1360} text="SHORT-FINNED PILOT WHALES · HAWAII" anchor="middle" />
			<Overlay />
		</svg>
	);
};

/** X-ray / blueprint close-up of the flank with giant-squid sucker scars. */
export const SquidScars: React.FC = () => {
	const f = useCurrentFrame();
	const p = interpolate(f, [8, 40], [0, 1], {...clamp, easing: ease});
	return (
		<svg width={W} height={H}>
			<defs>
				<pattern id="grid" width="80" height="80" patternUnits="userSpaceOnUse"><path d="M 80 0 L 0 0 0 80" fill="none" stroke="#3FB6C8" strokeWidth={2} opacity={0.18} /></pattern>
			</defs>
			<rect width={W} height={H} fill="#06202A" /><rect width={W} height={H} fill="url(#grid)" />
			<g opacity={0.9}><Whitetip x={-300} y={760} scale={2.9} lit={0.9} swim={0.2} id="sq" /></g>
			{new Array(9).fill(0).map((_, i) => {
				const x = 820 + i * 120 + Math.sin(i) * 20, y = 600 + Math.sin(i * 0.7) * 60 + (i % 2) * 40, r = 30 + (i % 3) * 8;
				const q = interpolate(p, [i / 12, i / 12 + 0.25], [0, 1], clamp);
				return (
					<g key={i} opacity={q}>
						<circle cx={x} cy={y} r={r} fill="none" stroke="#F2F6F2" strokeWidth={7} />
						<circle cx={x} cy={y} r={r * 0.45} fill="none" stroke="#F2F6F2" strokeWidth={4} opacity={0.7} />
					</g>
				);
			})}
			<rect x={760} y={500} width={1240} height={260} rx={18} fill="none" stroke={C.yellow} strokeWidth={6} strokeDasharray="22 14" opacity={p} />
			<Title x={W / 2} y={210} text="SUCKER SCARS" anchor="middle" start={20} />
			<Kicker x={W / 2} y={290} text="MOST LIKELY A GIANT SQUID · KONA, HAWAII" anchor="middle" start={26} />
			<Overlay vig={0.5} />
		</svg>
	);
};

/** Stadium count: 50 icons, each = 1,000 people; 49 fade to red outlines. */
export const StadiumCount: React.FC = () => {
	const f = useCurrentFrame();
	const drain = interpolate(f, [30, 110], [0, 49], clamp);
	const Person = ({x, y, on}: {x: number; y: number; on: boolean}) => (
		<g transform={`translate(${x} ${y})`}>
			<circle cx={0} cy={-46} r={22} fill={on ? '#E6F2F4' : 'none'} stroke={on ? C.line : C.red} strokeWidth={on ? 4 : 4} opacity={on ? 1 : 0.6} />
			<path d="M -34 40 Q -34 -14 0 -16 Q 34 -14 34 40 Z" fill={on ? '#E6F2F4' : 'none'} stroke={on ? C.line : C.red} strokeWidth={4} opacity={on ? 1 : 0.6} />
		</g>
	);
	return (
		<svg width={W} height={H}>
			<Water centre="#123540" edge="#030A0E" keyX={0.5} rays={0} pool={0.4} snow={30} bokeh={6} seed="st" />
			{new Array(50).fill(0).map((_, i) => <Person key={i} x={530 + (i % 10) * 170} y={420 + Math.floor(i / 10) * 170} on={i === 22 || i >= 50 - (50 - drain)} />)}
			<Title x={W / 2} y={220} text={drain > 40 ? '1,000 LEFT' : '50,000 FANS'} anchor="middle" size={100} />
			<Kicker x={W / 2} y={1350} text="EACH ICON = 1,000 PEOPLE · ~98 % DECLINE (IUCN)" anchor="middle" />
			<Overlay vig={0.5} />
		</svg>
	);
};

/** Longline: floats at the surface, branch lines with baited hooks, a whitetip caught on one. */
export const Longline: React.FC = () => {
	const f = useCurrentFrame();
	const off = -f * 3;
	return (
		<svg width={W} height={H}>
			<Water centre="#143A45" edge="#020709" keyX={0.6} rays={0.18} pool={0.5} seed="ll" />
			<rect width={W} height={150} fill="#2E7E8A" opacity={0.55} />
			<path d={`M -100 260 L ${W + 100} 260`} stroke="#D9DEE0" strokeWidth={5} opacity={0.8} />
			{new Array(9).fill(0).map((_, i) => {
				const x = ((i * 340 + off) % (W + 400) + W + 400) % (W + 400) - 200;
				return (
					<g key={i}>
						<line x1={x} y1={150} x2={x} y2={260} stroke="#D9DEE0" strokeWidth={4} />
						<circle cx={x} cy={140} r={34} fill={C.orange} stroke={C.line} strokeWidth={OUT} />
						<line x1={x + 170} y1={260} x2={x + 170} y2={760 + (i % 3) * 90} stroke="#D9DEE0" strokeWidth={3} opacity={0.8} />
						<path d={`M ${x + 170} ${760 + (i % 3) * 90} q 0 34 -24 34 q -20 0 -20 -20`} fill="none" stroke="#E6E6E6" strokeWidth={5} />
						<ellipse cx={x + 150} cy={790 + (i % 3) * 90} rx={30} ry={12} fill="#9A7B62" />
					</g>
				);
			})}
			<g transform="rotate(-18 1500 900)"><Whitetip x={1300} y={980} scale={0.75} lit={0.9} swim={2.2} id="llw" /></g>
			<line x1={1360} y1={260} x2={1330} y2={900} stroke="#D9DEE0" strokeWidth={3} />
			<Title x={200} y={1300} text="BYCATCH" size={100} start={10} />
			<Overlay />
		</svg>
	);
};

/** Close-kin DNA: shark nodes linked as a family tree, with a helix. */
export const DNATree: React.FC = () => {
	const f = useCurrentFrame();
	const p = interpolate(f, [5, 80], [0, 1], clamp);
	const nodes = [[1280, 380], [880, 680], [1680, 680], [640, 980], [1080, 980], [1480, 980], [1920, 980]];
	const links = [[0, 1], [0, 2], [1, 3], [1, 4], [2, 5], [2, 6]];
	return (
		<svg width={W} height={H}>
			<Water centre="#123540" edge="#030A0E" keyX={0.5} rays={0} pool={0.4} snow={30} bokeh={6} seed="dn" />
			{links.map(([a, b], i) => {
				const q = interpolate(p, [i / 8, i / 8 + 0.2], [0, 1], clamp);
				const [x1, y1] = nodes[a], [x2, y2] = nodes[b];
				return <line key={i} x1={x1} y1={y1} x2={x1 + (x2 - x1) * q} y2={y1 + (y2 - y1) * q} stroke={C.green} strokeWidth={6} />;
			})}
			{nodes.map(([x, y], i) => (
				<g key={i} opacity={interpolate(p, [i / 9, i / 9 + 0.1], [0, 1], clamp)}>
					<circle cx={x} cy={y} r={110} fill="#0B2A33" stroke={C.green} strokeWidth={5} />
					<Whitetip x={x - 78} y={y + 6} scale={0.15} lit={0.95} swim={0.4} id={'dn' + i} />
				</g>
			))}
			{new Array(26).fill(0).map((_, i) => {
				const y = 220 + i * 40, a = f / 10 + i * 0.5;
				return <g key={'h' + i}><circle cx={2300 + Math.sin(a) * 70} cy={y} r={11} fill={C.green} /><circle cx={2300 - Math.sin(a) * 70} cy={y} r={11} fill={C.yellow} /><line x1={2300 + Math.sin(a) * 70} y1={y} x2={2300 - Math.sin(a) * 70} y2={y} stroke="#E6F2F4" strokeWidth={3} opacity={0.4} /></g>;
			})}
			<Title x={200} y={200} text="CLOSE-KIN" lead="DNA:" leadColour={C.green} size={96} />
			<Overlay vig={0.5} />
		</svg>
	);
};

/** Dive boat from below with ladder; diver climbing out (the most dangerous moment). */
export const BoatLadder: React.FC = () => {
	const f = useCurrentFrame();
	const climb = interpolate(f, [0, 120], [0, 1], {...clamp, easing: ease});
	return (
		<svg width={W} height={H}>
			<Water centre="#1A4A57" edge="#020709" keyX={0.55} rays={0.24} pool={0.7} seed="bl" />
			<path d="M -100 0 L 2000 0 L 2000 230 C 1800 330 1200 360 400 340 L -100 320 Z" fill="#E9EEF0" stroke={C.line} strokeWidth={OUT} />
			<path d="M -100 300 L 1900 290" stroke="#2C6E86" strokeWidth={18} />
			<rect width={W} height={200} fill="#9FE0E6" opacity={0.35} />
			<g>
				<rect x={1420} y={150} width={14} height={640} fill="#B8C2C6" stroke={C.line} strokeWidth={3} />
				<rect x={1560} y={150} width={14} height={640} fill="#B8C2C6" stroke={C.line} strokeWidth={3} />
				{new Array(7).fill(0).map((_, i) => <rect key={i} x={1420} y={260 + i * 80} width={154} height={12} fill="#B8C2C6" stroke={C.line} strokeWidth={3} />)}
			</g>
			<Diver x={1500} y={1150 - climb * 420} scale={0.85} kick={0.3} id="bld" />
			<rect x={1400} y={700} width={200} height={380} fill="none" stroke={C.red} strokeWidth={8} strokeDasharray="24 14" opacity={0.85} />
			<Title x={200} y={1300} text="THE MOST DANGEROUS MOMENT" size={84} start={6} />
			<Overlay />
		</svg>
	);
};
