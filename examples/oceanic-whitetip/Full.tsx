// FULL VIDEO. Driven by fulltl.json (one row per spoken sentence: pi = paragraph index, start/end in seconds).
// Each paragraph has a list of shot recipes; its sentences consume them in order (long sentences take 2-3 shots).
// When the real voiceover arrives, only fulltl.json + the audio file change.
import React from 'react';
import {AbsoluteFill, Sequence, Audio, staticFile, useCurrentFrame, interpolate, Easing} from 'remotion';
import tl from './fulltl.json';
import {W, H, C, OUT, Fonts, Water, Overlay, SurfaceFromBelow, Floater, Title, Kicker, Measure, Callout, DepthRuler, DeepLight, useCam, Cam, ease} from './kit';
import {Whitetip} from './shark';
import {Diver} from './diver';
import {MapCard, WorldRange, Polaroid, QuoteCard, PilotWhaleScene, SquidScars, StadiumCount, Longline, DNATree, BoatLadder} from './kit2';
import {YearCard, MythCard, FinIDs, BigCounter, TimeDial, StepsList, Breach, Tagging, DiverDeck, IconGrid, Receipt, EndScreen, Stamp} from './kit3';
import {ShotLookUp, ShotWide, ShotWaterline, ShotMap, ShotRule, ShotTiltDown, ShotLegs, ShotDeep, ShotBelowYou} from './ColdOpen';
import {RevealLights, RevealSilhouette, RevealHead, RevealTips, RevealFull, RevealCircle, SizeQ, SizeMeasure, SizeCompare, ShipSailing, TorpedoRun, ShipSinking, Choice, FinChart, Illegal, NightSea, Cruiser, Sepia} from './Reel';

const FPS = 30;
type Row = {pi: number; bi: number; text: string; start: number; end: number};
const T = tl as Row[];
const clamp = {extrapolateLeft: 'clamp' as const, extrapolateRight: 'clamp' as const};
export const FULL_FRAMES = Math.round((T[T.length - 1].end + 3.0) * FPS);
const FADE_OUT = 24; // V2 clip ends with a short fade to black

// ---------------- generic shots ----------------
type Look = 'mid' | 'dark' | 'bright';
const WATER: Record<Look, {centre: string; edge: string; pool: number; rays: number}> = {
	mid: {centre: '#143A45', edge: '#030A0E', pool: 0.55, rays: 0.16},
	dark: {centre: '#0B2229', edge: '#010304', pool: 0.3, rays: 0.08},
	bright: {centre: '#1E5563', edge: '#04121A', pool: 0.75, rays: 0.24},
};
/** Shark swimming through frame. dir 1 = right-to-left (facing left). */
const SharkPass: React.FC<{len: number; look?: Look; scale?: number; y?: number; dir?: 1 | -1; title?: string; lead?: string; leadColour?: string; kicker?: string; seed: string; surface?: boolean; move?: 'push' | 'pull'}> = ({len, look = 'mid', scale = 1.0, y = 760, dir = 1, title, lead, leadColour, kicker, seed, surface, move = 'push'}) => {
	const f = useCurrentFrame();
	const cam = useCam(len, move, 0.14);
	const w = WATER[look];
	const span = W + 1100 * scale;
	const x = dir === 1 ? W - 380 * scale - (f / Math.max(len, 60)) * span * 0.75 : -720 * scale + (f / Math.max(len, 60)) * span * 0.75;
	return (
		<svg width={W} height={H}>
			<Cam {...cam}>
				<Water {...w} keyX={0.45} seed={seed} />
				{surface && <SurfaceFromBelow y={110} keyX={0.45} seed={seed + 's'} />}
				<g transform={dir === -1 ? `translate(${x + 1030 * scale} 0) scale(-1 1) translate(${-x} 0)` : ''}>
					<Whitetip x={x} y={y} scale={scale} lit={look === 'dark' ? 0.7 : 1} id={seed + 'w'} />
				</g>
			</Cam>
			<Overlay vig={look === 'dark' ? 0.7 : 0.55} />
			{title && <Title x={W / 2} y={230} lead={lead} leadColour={leadColour} text={title} anchor="middle" start={6} />}
			{kicker && <Kicker x={W / 2} y={1360} text={kicker} anchor="middle" start={8} />}
		</svg>
	);
};
/** Close-up on one part of the shark. */
const SharkClose: React.FC<{len: number; part: 'head' | 'pect' | 'dorsal' | 'tips'; title?: string; kicker?: string; seed: string}> = ({len, part, title, kicker, seed}) => {
	const cam = useCam(len, 'push', 0.16);
	const P = {head: {x: 300, y: 960, s: 2.6}, pect: {x: -60, y: 420, s: 2.0}, dorsal: {x: -160, y: 880, s: 2.0}, tips: {x: -700, y: 360, s: 2.8}}[part];
	return (
		<svg width={W} height={H}>
			<Cam {...cam}>
				<Water {...WATER.mid} keyX={0.4} seed={seed} />
				<Whitetip x={P.x} y={P.y} scale={P.s} lit={1} mouth={0.25} tipGlow={part === 'tips' ? 0.5 : 0} id={seed + 'w'} />
			</Cam>
			<Overlay vig={0.55} />
			{title && <Title x={160} y={part === 'tips' || part === 'head' ? 240 : part === 'dorsal' ? 1300 : 1280} text={title} start={6} />}
			{kicker && <Kicker x={165} y={part === 'tips' || part === 'head' ? 310 : part === 'dorsal' ? 1370 : 1350} text={kicker} start={10} />}
		</svg>
	);
};
/** Plain title card over water (optionally dark/red). */
const TitleShot: React.FC<{len: number; text: string; lead?: string; leadColour?: string; kicker?: string; look?: Look; red?: boolean; seed: string; shark?: boolean}> = ({len, text, lead, leadColour, kicker, look = 'dark', red, seed, shark}) => {
	const f = useCurrentFrame();
	const cam = useCam(len, 'push', 0.12);
	return (
		<svg width={W} height={H}>
			<Cam {...cam}>
				<Water {...WATER[look]} keyX={0.5} seed={seed} />
				{shark && <Whitetip x={1700 - f * 2} y={1050} scale={0.6} lit={0.6} id={seed + 'w'} />}
			</Cam>
			<Overlay vig={0.6} />
			<Title x={W / 2} y={720} lead={lead} leadColour={leadColour} text={text} anchor="middle" size={110} start={4} />
			{red && <line x1={W / 2 - 500} y1={760} x2={W / 2 + 500} y2={760} stroke={C.red} strokeWidth={8} />}
			{kicker && <Kicker x={W / 2} y={830} text={kicker} anchor="middle" start={10} />}
		</svg>
	);
};
/** Depth ruler with the shark at a depth. */
const DepthShot: React.FC<{len: number; to: number; max: number; label: string; seed: string}> = ({len, to, max, label, seed}) => {
	const f = useCurrentFrame();
	const d = interpolate(f, [6, Math.max(20, len - 10)], [0, to], {...clamp, easing: ease});
	return (
		<svg width={W} height={H}>
			<Water centre={to > 500 ? '#0A1E25' : '#143A45'} edge="#010304" pool={to > 500 ? 0.2 : 0.5} rays={to > 500 ? 0.04 : 0.16} keyX={0.4} seed={seed} />
			<Whitetip x={700} y={200 + (d / max) * 1040} scale={0.6} lit={to > 500 ? 0.6 : 1} id={seed + 'w'} />
			<Overlay vig={0.6} />
			<DepthRuler depth={d} max={max} />
			<Title x={160} y={220} text={label} size={90} start={6} />
		</svg>
	);
};
/** Ship hull from below with the shark trailing in its wake. */
const HullFollow: React.FC<{len: number; seed: string; kicker?: string}> = ({len, seed, kicker}) => {
	const f = useCurrentFrame();
	const cam = useCam(len, 'pull', 0.12);
	return (
		<svg width={W} height={H}>
			<Cam {...cam}>
				<Water {...WATER.bright} keyX={0.3} seed={seed} />
				<SurfaceFromBelow y={190} keyX={0.3} seed={seed + 's'} />
				<g transform={`translate(${-f * 2} 0)`}>
					<path d="M 300 170 L 2100 170 C 2060 280 1980 340 1820 360 L 560 360 C 440 340 340 280 300 170 Z" fill="#1A242A" stroke={C.line} strokeWidth={OUT} />
					<circle cx={2180} cy={310} r={50} fill="#2A2F33" stroke={C.line} strokeWidth={OUT} />
					{[0, 1, 2, 3, 4].map((i) => <circle key={i} cx={2300 + i * 70} cy={300 + Math.sin(f / 6 + i) * 20} r={14} fill="none" stroke="#E6F7FA" strokeWidth={4} opacity={0.6} />)}
					<Whitetip x={2500 + Math.sin(f / 30) * 30} y={760} scale={0.8} lit={0.95} id={seed + 'w'} />
				</g>
			</Cam>
			<Overlay vig={0.55} />
			{kicker && <Kicker x={W / 2} y={1360} text={kicker} anchor="middle" start={6} />}
		</svg>
	);
};
/** Diver and shark: the shark approaches head-on (scale grows) or passes close. */
const DiverShark: React.FC<{len: number; mode: 'approach' | 'pass' | 'pair' | 'splash' | 'vertical'; seed: string; title?: string}> = ({len, mode, seed, title}) => {
	const f = useCurrentFrame();
	const p = interpolate(f, [0, len], [0, 1], clamp);
	const cam = useCam(len, 'push', 0.16);
	return (
		<svg width={W} height={H}>
			<Cam {...cam}>
				<Water {...WATER.mid} keyX={0.5} seed={seed} />
				{(mode === 'splash') && <SurfaceFromBelow y={150} keyX={0.5} seed={seed + 's'} />}
				{mode === 'approach' && <Whitetip x={1500 - p * 300} y={760} scale={0.35 + p * 0.45} lit={0.6 + p * 0.4} id={seed + 'w'} />}
				{mode === 'pass' && <Whitetip x={2300 - p * 2700} y={520} scale={1.15} lit={1} id={seed + 'w'} />}
				{mode === 'splash' && (
					<g>
						<g transform="translate(1100 230) rotate(-90)"><Diver x={0} y={0} scale={0.6} kick={2.5} bubbles={false} id={seed + 'd'} /></g>
						{[0, 1, 2].map((r) => { const q = ((f / 18 + r / 3) % 1); return <circle key={r} cx={1500} cy={220} r={60 + q * 520} fill="none" stroke="#E6F7FA" strokeWidth={6} opacity={0.6 * (1 - q)} />; })}
						<Whitetip x={1900} y={900} scale={0.7} lit={0.8} id={seed + 'w'} />
					</g>
				)}
				{mode === 'vertical' && <Whitetip x={1600 + Math.sin(f / 40) * 120} y={900} scale={0.7} lit={0.9} id={seed + 'w'} />}
				{(mode === 'approach' || mode === 'vertical') && <Diver x={720} y={760} scale={0.95} flip kick={0.4} id={seed + 'd'} />}
				{mode === 'pair' && (
					<g>
						<Diver x={1180} y={760} scale={0.9} kick={0.3} id={seed + 'd1'} />
						<Diver x={1380} y={760} scale={0.9} flip kick={0.3} id={seed + 'd2'} />
						<Whitetip x={1800 - p * 300} y={1100} scale={0.6} lit={0.8} id={seed + 'w'} />
					</g>
				)}
				{mode === 'pass' && <Diver x={700} y={1000} scale={0.7} flip kick={0.3} id={seed + 'd'} />}
			</Cam>
			<Overlay vig={0.55} />
			{title && <Title x={W / 2} y={230} text={title} anchor="middle" start={6} size={92} />}
		</svg>
	);
};
/** Fin breaking the surface seen at the waterline. */
const SurfaceFin: React.FC<{len: number; seed: string}> = ({len, seed}) => {
	const f = useCurrentFrame();
	const cam = useCam(len, 'push', 0.18);
	const line = 760;
	return (
		<svg width={W} height={H}>
			<defs><linearGradient id={seed + 'sk'} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#3D6E8C" /><stop offset="1" stopColor="#B9D7E0" /></linearGradient></defs>
			<Cam {...cam} cy={line}>
				<rect x={-200} y={-200} width={W + 400} height={line + 200} fill={`url(#${seed}sk)`} />
				{/* V2 fix: swimmer's head sits in the water (sea drawn over its lower half), mask on the face, facing the fin */}
				<g transform={`translate(700 ${line + 8 + Math.sin(f / 18) * 4})`}><circle r={46} fill="#1A242A" stroke={C.line} strokeWidth={OUT} /><rect x={4} y={-32} width={40} height={22} rx={7} fill="#9FE6F0" stroke={C.line} strokeWidth={OUT} /></g>
				<rect x={-200} y={line} width={W + 400} height={H} fill="#0F3A46" />
				<g transform={`translate(${1700 - f * 4} ${line + 30})`}>
					<path d="M -120 0 C -100 -90 -60 -230 10 -250 C 60 -260 80 -200 70 -150 C 64 -100 80 -40 120 0 Z" fill="#6B655C" stroke={C.line} strokeWidth={OUT} />
					<path d="M -40 -200 C -10 -250 50 -262 68 -190 C 40 -204 0 -204 -40 -200 Z" fill="#F4F6F1" />
					<path d="M -200 6 Q -60 -20 200 6" stroke="#E9F7FA" strokeWidth={8} fill="none" />
				</g>
				<path d={`M -200 ${line} Q 640 ${line - 10 + Math.sin(f / 10) * 6} 1280 ${line} T ${W + 200} ${line}`} stroke="#E9F7FA" strokeWidth={6} fill="none" opacity={0.7} />
			</Cam>
			<Overlay vig={0.45} />
		</svg>
	);
};
/** Indianapolis survivors at night: heads at the surface from below, fins circling. */
const NightGroup: React.FC<{len: number; seed: string; title?: string}> = ({len, seed, title}) => {
	const f = useCurrentFrame();
	const cam = useCam(len, 'push', 0.14);
	return (
		<svg width={W} height={H}>
			<Cam {...cam}>
				<Water centre="#0C2630" edge="#010304" pool={0.35} rays={0.06} keyX={0.5} seed={seed} />
				<SurfaceFromBelow y={170} keyX={0.5} seed={seed + 's'} />
				{[0, 1, 2, 3, 4, 5, 6].map((i) => <Floater key={i} x={880 + i * 130 + (i % 2) * 20} y={300 + (i % 3) * 18} scale={0.42} />)}
				{[0, 1].map((i) => {
					const a = f / 70 + i * Math.PI;
					return <g key={i} transform={`translate(${1280 + Math.cos(a) * 900} ${900 + Math.sin(a) * 160}) scale(${Math.sin(a) > 0 ? 1 : -1} 1)`}><Whitetip x={-300} y={0} scale={0.55} lit={0.5} id={seed + 'w' + i} /></g>;
				})}
			</Cam>
			<Sepia />
			<Overlay vig={0.65} />
			{title && <Title x={W / 2} y={1250} text={title} anchor="middle" start={6} />}
		</svg>
	);
};
/** Surfaced diver far from the boat (sim set-up). */
const BoatDistance: React.FC<{len: number; seed: string}> = ({len, seed}) => {
	const cam = useCam(len, 'pull', 0.12);
	return (
		<svg width={W} height={H}>
			<Cam {...cam}>
				<Water {...WATER.bright} keyX={0.6} seed={seed} />
				<SurfaceFromBelow y={180} keyX={0.6} seed={seed + 's'} />
				<g transform="translate(560 250) rotate(-90)"><Diver x={0} y={0} scale={0.42} kick={0.6} bubbles={false} id={seed + 'd'} /></g>
				<path d="M 1900 140 L 2500 140 C 2480 230 2420 280 2300 300 L 2020 300 C 1960 280 1920 230 1900 140 Z" fill="#E9EEF0" stroke={C.line} strokeWidth={OUT} />
			</Cam>
			<Measure x1={700} x2={1880} y={620} label="~200 M" start={10} />
			<Overlay vig={0.5} />
			<Kicker x={200} y={1340} text="50 BAR LEFT · MARKER BUOY · CAMERA · ONE BUDDY" start={20} />
		</svg>
	);
};
const QuoteShot: React.FC<{len: number; quote: string[]; source: string; seed: string}> = ({quote, source, seed}) => (
	<svg width={W} height={H}><Water {...WATER.dark} keyX={0.5} seed={seed} /><QuoteCard quote={quote} source={source} start={2} /><Overlay vig={0.6} /></svg>
);
const PolaroidShot: React.FC<{len: number; caption: string; sub: string; seed: string; map?: boolean}> = ({len, caption, sub, seed}) => {
	const cam = useCam(len, 'push', 0.14);
	return <svg width={W} height={H}><Cam {...cam}><Water {...WATER.dark} keyX={0.5} seed={seed} /><Polaroid x={W / 2} y={720} caption={caption} sub={sub} start={-6} rot={-3} s={1.15} /></Cam><Sepia /><Overlay vig={0.6} /></svg>;
};
const StampShot: React.FC<{len: number; text: string; green?: boolean; seed: string}> = ({text, green, seed}) => {
	const f = useCurrentFrame();
	return <svg width={W} height={H}><Water {...WATER.bright} keyX={0.5} seed={seed} /><Whitetip x={900 - f * 1.5} y={760} scale={0.9} lit={1} id={seed + 'w'} /><Overlay vig={0.5} /><Stamp text={text} colour={green ? C.green : C.red} at={8} y={720} size={110} /></svg>;
};
const Dip: React.FC<{children: React.ReactNode; frames?: number}> = ({children, frames = 11}) => {
	const f = useCurrentFrame();
	const o = interpolate(f, [0, frames], [1, 0], clamp);
	return <AbsoluteFill>{children}<AbsoluteFill style={{backgroundColor: '#000', opacity: o}} /></AbsoluteFill>;
};

// ---------------- recipes per paragraph ----------------
type R = (len: number, k: number) => React.ReactNode;
const ch = (shown: number, opts: {focus?: 'a' | 'b' | 'c'; zoom?: boolean; ax?: boolean; bx?: boolean; ct?: boolean; newest?: number}): R => (len) => {
	const L = [-999, -999, -999, -999, 99999, 99999];
	for (let i = 1; i <= 3; i++) L[i] = i <= shown ? (i === opts.newest ? 0 : -999) : 99999;
	if (shown >= 4) L[4] = -999;
	if (opts.ax) L[5] = -30;
	return <Choice len={len} lines={L} zoom={opts.zoom} focus={opts.focus ?? 'a'} bx={opts.bx ? 10 : 99999} ct={opts.ct ? 10 : 99999} />;
};
const P: Record<number, R[]> = {
	0: [(l) => <ShotLookUp len={l} />, (l) => <ShotWide len={l} />, (l) => <ShotWaterline len={l} />, (l) => <ShotMap len={l} />, (l) => <ShotRule len={l} />, (l) => <ShotTiltDown len={l} />],
	1: [(l) => <ShotLegs len={l} />, (l) => <ShotDeep len={l} lightAt={Math.round(l * 0.8)} />, (l) => <ShotBelowYou len={l} />, (l) => <RevealLights len={l} />], // V2: dark -> mid -> dark so every cut registers
	2: [(l) => <RevealSilhouette len={l} />, (l) => <RevealTips len={l} />, (l) => <RevealHead len={l} nameAt={36} />, (l) => <RevealCircle len={l} />, (l) => <ShotWide len={l} />],
	3: [(l) => <SharkPass len={l} seed="p3a" look="dark" title="THE MOST DANGEROUS SHARK?" />, (l) => <TitleShot len={l} text="A GREAT WHITE?" seed="p3g" look="bright" />, (l) => <PolaroidShot len={l} caption="JACQUES COUSTEAU" sub="OCEAN EXPLORER" seed="p3b" />, (l) => <QuoteShot len={l} quote={['The most dangerous', 'of all sharks.']} source="JACQUES COUSTEAU" seed="p3c" />],
	4: [(l) => <SharkPass len={l} seed="p4a" title="NOT THE BIGGEST. NOT THE FASTEST." />, (l) => <SharkPass len={l} seed="p4b" look="bright" dir={-1} scale={0.8} />, (l) => <WorldRange />, (l) => <SharkPass len={l} seed="p4c" look="dark" scale={0.6} y={900} kicker="THE OPEN OCEAN" />, (l) => <TitleShot len={l} text="ALMOST NOTHING TO EAT" seed="p4e" look="mid" />, (l) => <RevealCircle len={l} />, (l) => <HullFollow len={l} seed="p4d" />, (l) => <PilotWhaleScene />, (l) => <ShipSinking len={l} minutes={0} />, (l) => <SurfaceFin len={l} seed="p4f" />], // V2 fix 2: surface view at dawn so the cut into the list registers
	5: [(l) => <StepsList steps={['WHY NOBODY WANTED TO SEE IT', 'WHAT HAPPENED IN 1945', "WHAT YOU'D DO"]} upto={1} />, (l) => <YearCard year="1945" kicker="WHAT HAPPENED IN THE WATER" />, (l) => <StepsList steps={['WHY NOBODY WANTED TO SEE IT', 'WHAT HAPPENED IN 1945', "WHAT YOU'D DO"]} upto={3} />, (l) => <SharkClose len={l} part="head" seed="p5b" title="SO LET'S FIND OUT" />], // V2: title now lands on the promise line
	6: [(l) => <SizeQ len={l} />, (l) => <SizeMeasure len={l} />, (l, k) => <SizeCompare len={l} people={k % 2 === 1} />],
	7: [(l) => <RevealHead len={l} nameAt={9999} />, (l) => <RevealFull len={l} nameAt={9999} />],
	8: [(l) => <SharkClose len={l} part="pect" seed="p8a" />, (l) => <SharkClose len={l} part="pect" seed="p8b" title="LIKE GLIDER WINGS" />, (l) => <SharkClose len={l} part="dorsal" seed="p8c" title="LONGIMANUS" kicker="LONG HANDS" />, (l) => <SharkClose len={l} part="tips" seed="p8d" title="DIPPED IN WHITE" />],
	9: [(l) => <SharkPass len={l} seed="p9a" scale={1.2} />, (l) => <SharkPass len={l} seed="p9b" look="dark" dir={-1} scale={0.9} move="pull" />, (l) => <SharkClose len={l} part="head" seed="p9c" title="THAT'S THE PROBLEM" />],
	10: [(l) => <WorldRange />, (l) => <DepthShot len={l} to={200} max={1200} label="TOP 200 M" seed="p10b" />, (l) => <DepthShot len={l} to={1082} max={1200} label="1,082 M RECORD" seed="p10c" />],
	11: [(l) => <SharkClose len={l} part="head" seed="p11z" />, (l) => <SharkPass len={l} seed="p11a" look="dark" scale={0.35} y={700} title="MOSTLY EMPTY" />, (l) => <TitleShot len={l} text="FOOD COMES IN PATCHES" seed="p11b" look="mid" shark />, (l) => <SharkPass len={l} seed="p11c" look="dark" scale={0.5} dir={-1} />],
	12: [(l) => <Receipt items={['BONY FISH']} />, (l) => <Receipt items={['BONY FISH', 'SQUID']} />, (l) => <Receipt items={['BONY FISH', 'SQUID', 'TUNA', 'MARLIN']} />, (l) => <Receipt items={['TUNA', 'MARLIN', 'SEABIRD', 'TURTLE', 'SHARK', 'WHALE (DEAD)']} />, (l) => <Receipt items={['SEABIRD', 'TURTLE', 'SHARK', 'WHALE (DEAD)', 'GARBAGE']} />],
	13: [(l) => <SharkPass len={l} seed="p13a" title="THE LEAST PICKY EATER" />, (l) => <SharkClose len={l} part="head" seed="p13b" />],
	14: [(l) => <SharkPass len={l} seed="p14a" look="dark" title="HUNTING IN A DESERT" />, (l) => <Tagging mode="tag" />, (l) => <Tagging mode="energy" />, (l) => <BigCounter to={1.5} decimals={1} suffix=" KG" kicker="OF FOOD A DAY (1–1.5 KG)" />, (l) => <BigCounter to={1.5} decimals={1} suffix=" KG" kicker="ABOUT A BAG OF SUGAR" sub="FOR A SHARK LONGER THAN A CAR" />],
	15: [(l) => <SharkPass len={l} seed="p15a" look="dark" surface scale={0.8} />, (l) => <ShotLookUp len={l} />],
	16: [(l) => <PilotWhaleScene />, (l) => <SharkPass len={l} seed="p16b" scale={0.7} kicker="FOLLOWING PILOT WHALES" />, (l) => <PilotWhaleScene />],
	17: [(l) => <SharkClose len={l} part="head" seed="p17a" />, (l) => <SquidScars />, (l) => <TitleShot len={l} text="NOBODY HAS FILMED IT" seed="p17c" look="dark" />],
	18: [(l) => <SharkPass len={l} seed="p18a" look="dark" />, (l) => <HullFollow len={l} seed="p18b" />],
	19: [(l) => <SharkPass len={l} seed="p19a" scale={0.9} dir={-1} />, (l) => <HullFollow len={l} seed="p19b" kicker='OLD SAILORS CALLED IT "SEA DOG"' />],
	20: [(l) => <DiverShark len={l} mode="approach" seed="p20a" />, (l) => <DiverShark len={l} mode="pass" seed="p20b" />, (l) => <DiverShark len={l} mode="vertical" seed="p20c" title="CURIOUS. PERSISTENT." />],
	21: [(l) => <Breach />, (l) => <SharkPass len={l} seed="p21b" look="bright" surface />, (l) => <Breach />],
	22: [(l) => <TitleShot len={l} text="BUILT FOR A SLOW LIFE" seed="p22a" look="mid" shark />, (l) => <BigCounter to={9} prefix="6–" suffix=" YRS" kicker="BEFORE HER FIRST PUPS" />, (l) => <BigCounter to={12} prefix="10–" suffix=" MONTHS" kicker="PREGNANT" />, (l) => <IconGrid n={6} lit={6} icon="pup" cols={6} title="~6 PUPS" kicker="PROBABLY EVERY OTHER YEAR" />],
	23: [(l) => <IconGrid n={30} lit={30} icon="pup" cols={10} title="A FEW DOZEN" kicker="IN A WHOLE LIFETIME" />, (l) => <IconGrid n={30} lit={30} icon="desk" cols={10} title="ONE CLASSROOM" />, (l) => <TitleShot len={l} text="REMEMBER THAT" seed="p23c" look="dark" />],
	24: [(l) => <Dip><ShipSinking len={l} minutes={0} /></Dip>, (l) => <TitleShot len={l} text="WHAT MADE IT FAMOUS" seed="p24b" look="dark" />],
	25: [(l) => <Dip><YearCard year="1942" kicker="NATAL, SOUTH AFRICA · 28 NOVEMBER" sepia /></Dip>, (l) => <MapCard map="natal" marker="wreck" label="NOVA SCOTIA" kicker="TROOPSHIP · 1,052 ON BOARD" others={{durban: 'DURBAN'}} tint="sepia" />, (l) => <TorpedoRun len={l} />, (l) => <ShipSinking len={l} />],
	26: [(l) => <BigCounter to={858} kicker="DIED, OUT OF ~1,050" colour={C.red} />, (l) => <PolaroidShot len={l} caption="SURVIVOR" sub="NOVA SCOTIA · 1942" seed="p26b" />, (l) => <MapCard map="natal" marker="durban" label="DURBAN" kicker="120+ WASHED ASHORE" tint="sepia" />],
	27: [(l) => <Dip><YearCard year="1945" kicker="THE PHILIPPINE SEA · 30 JULY" sepia /></Dip>, (l) => <ShipSailing len={l} hitAt={9999} />, (l) => <TorpedoRun len={l} />, (l) => <ShipSailing len={l} hitAt={6} />, (l) => <ShipSinking len={l} />],
	28: [(l) => <IconGrid n={200} lit={200} icon="sailor" cols={20} title="1,195 ON BOARD" kicker="EACH ICON = 6 MEN" />, (l) => <IconGrid n={200} lit={150} icon="sailor" cols={20} title="~300 WENT DOWN" fadeLit litColour="#E6F2F4" />, (l) => <NightGroup len={l} seed="p28c" title="~900 IN THE WATER" />],
	29: [(l) => <TitleShot len={l} text="NOBODY WAS COMING" seed="p29a" look="dark" />, (l) => <TimeDial days={4} />, (l) => <MapCard map="philsea" marker="sink" label="SPOTTED BY CHANCE" kicker="DAY 4" tint="sepia" />],
	30: [(l) => <NightGroup len={l} seed="p30a" />, (l) => <SharkPass len={l} seed="p30b" look="dark" scale={0.8} kicker="PROBABLY OCEANIC WHITETIPS" />, (l) => <NightGroup len={l} seed="p30c" />, (l) => <SharkPass len={l} seed="p30d" look="dark" dir={-1} scale={0.6} />, (l) => <NightGroup len={l} seed="p30e" title="SAFETY IN NUMBERS" />],
	31: [(l) => <BigCounter to={316} kicker="SURVIVED, OUT OF 1,195" />],
	32: [(l) => <Dip><MythCard myth={['killed by sharks']} mythNum="600" record={[]} reveal={9999} /></Dip>, (l) => <TitleShot len={l} text="A SPEECH IN A MOVIE" seed="p32b" look="dark" />, (l) => <MythCard myth={['killed by sharks']} mythNum="600" record={['impossible to know']} recordNum="?" reveal={4} />, (l) => <MythCard myth={['killed by sharks']} mythNum="600" record={['a few dozen', 'to ~150']} recordNum="~150" reveal={4} />, (l) => <TitleShot len={l} text="EXPOSURE. THIRST. SEAWATER." seed="p32e" look="dark" />, (l) => <PolaroidShot len={l} caption="DR LEWIS HAYNES" sub="SHIP'S DOCTOR" seed="p32f" />],
	33: [(l) => <TitleShot len={l} text="AN HONEST NUMBER" seed="p33a" look="mid" />],
	34: [(l) => <MythCard myth={['more than all', 'other sharks combined']} record={[]} reveal={9999} />, (l) => <MythCard myth={['more than all', 'other sharks combined']} record={['no source exists']} recordNum="0" reveal={4} />, (l) => <SharkPass len={l} seed="p34c" look="dark" scale={0.5} title="NOBODY COUNTS OUT HERE" />, (l) => <WorldRange />, (l) => <NightGroup len={l} seed="p34e" />],
	35: [(l) => <BigCounter to={65} kicker="UNPROVOKED BITES, WHOLE WORLD, 2025" />, (l) => <BigCounter to={9} kicker="FATAL" colour={C.red} />],
	36: [(l) => <Dip><MapCard map="redsea" marker="sharm" label="SHARM EL-SHEIKH" kicker="EGYPT · DECEMBER 2010" others={{hurghada: 'HURGHADA'}} /></Dip>, (l) => <BigCounter to={5} kicker="ATTACKS IN UNDER A WEEK" colour={C.red} />, (l) => <FinIDs mode="compare" />, (l) => <SharkClose len={l} part="tips" seed="p36d" title="ONE NOTCHED TAIL" />],
	37: [(l) => <SharkPass len={l} seed="p37a" look="bright" title="THE CULPRIT?" />, (l) => <FinIDs mode="compare" stamp="WRONG SHARK" />, (l) => <TitleShot len={l} text="THREE DAYS LATER" seed="p37c" look="dark" red />],
	38: [(l) => <MapCard map="redsea" marker="sharm" label="2020" kicker="SAME AREA" />, (l) => <SharkPass len={l} seed="p38b" look="bright" scale={0.8} />],
	39: [(l) => <BoatDistance len={l} seed="p39a" />, (l) => <DiverShark len={l} mode="vertical" seed="p39b" />],
	40: [(l) => <SurfaceFin len={l} seed="p40a" />, (l) => <SharkClose len={l} part="head" seed="p40b" />, (l) => <DiverShark len={l} mode="approach" seed="p40c" />, (l) => <RevealCircle len={l} />, (l) => <DiverShark len={l} mode="splash" seed="p40d" />, (l) => <TitleShot len={l} text="YOU GET TO CHOOSE" seed="p40e" look="mid" />],
	41: [ch(0, {}), ch(1, {zoom: true, focus: 'a', newest: 1}), ch(2, {zoom: true, focus: 'b', newest: 2}), ch(3, {zoom: true, focus: 'c', newest: 3}), ch(4, {})],
	42: [ch(4, {zoom: true, focus: 'a'}), ch(4, {zoom: true, focus: 'a', ax: true}), (l) => <DiverShark len={l} mode="splash" seed="p42c" />, (l) => <SharkPass len={l} seed="p42d" look="mid" scale={0.8} surface />],
	43: [ch(4, {zoom: true, focus: 'b', ax: true, bx: true}), (l) => <DiverShark len={l} mode="splash" seed="p43b" />, (l) => <SharkPass len={l} seed="p43c" surface scale={0.7} />, (l) => <QuoteShot len={l} quote={['Limit time at', 'the surface.']} source="EGYPT DIVE GUIDELINES (CDWS)" seed="p43d" />],
	44: [ch(4, {zoom: true, focus: 'c', ax: true, bx: true, ct: true}), (l) => <DiverShark len={l} mode="vertical" seed="p44b" />],
	45: [(l) => <StepsList steps={['DROP A FEW METRES']} upto={1} />, (l) => <DiverShark len={l} mode="vertical" seed="p45b" />, (l) => <StepsList steps={['DROP A FEW METRES', 'GET VERTICAL']} upto={2} />, (l) => <DiverShark len={l} mode="approach" seed="p45d" />, (l) => <StepsList steps={['DROP A FEW METRES', 'GET VERTICAL', 'FACE IT']} upto={3} />, (l) => <DiverShark len={l} mode="vertical" seed="p45f" />],
	46: [(l) => <StepsList steps={['DROP A FEW METRES', 'GET VERTICAL', 'FACE IT', 'BACK TO BACK']} upto={4} />, (l) => <DiverShark len={l} mode="pair" seed="p46b" />, (l) => <StepsList steps={['DROP A FEW METRES', 'GET VERTICAL', 'FACE IT', 'BACK TO BACK', 'NO SPLASHING']} upto={5} />, (l) => <DiverShark len={l} mode="pair" seed="p46d" />],
	47: [(l) => <DiverShark len={l} mode="pass" seed="p47a" />, (l) => <QuoteShot len={l} quote={['Keep facing the shark.', 'Leave calmly.']} source="DIVERS ALERT NETWORK" seed="p47b" />, (l) => <TitleShot len={l} text="IT CAN'T SWIM BACKWARDS" seed="p47c" look="mid" kicker="SHARKPROJECT" shark />],
	48: [(l) => <BoatLadder />, (l) => <SharkPass len={l} seed="p48b" surface scale={0.6} dir={-1} />, (l) => <BoatLadder />],
	49: [(l) => <NightGroup len={l} seed="p49a" />, (l) => <TitleShot len={l} text="STAY TOGETHER" seed="p49b" look="dark" />, (l) => <NightGroup len={l} seed="p49c" />],
	50: [(l) => <TitleShot len={l} text="THE BOTTOM LINE" seed="p50a" look="mid" />, (l) => <StepsList steps={["CAN'T OUTSWIM IT", "CAN'T HIDE", 'BE CONFUSING. THEN LEAVE.']} upto={3} />],
	51: [(l) => <DiverDeck />],
	52: [(l) => <TitleShot len={l} text="WHERE ARE THEY NOW?" seed="p52a" look="bright" />, (l) => <SharkPass len={l} seed="p52b" look="bright" />, (l) => <FinIDs mode="rig" />],
	53: [(l) => <MapCard map="bahamas" marker="cat" label="CAT ISLAND" kicker="THE BAHAMAS" others={{nassau: 'NASSAU'}} />, (l) => <FinIDs mode="rig" />, (l) => <FinIDs mode="grid" />, (l) => <BigCounter to={50} kicker="DIFFERENT WHITETIPS" sub="2 CAME BACK THE NEXT YEAR" />],
	54: [(l) => <BigCounter to={50} kicker="IN TWO WHOLE SEASONS" />, (l) => <Tagging mode="sat" />],
	55: [(l) => <SharkPass len={l} seed="p55a" look="dark" kicker="PAPAHĀNAUMOKUĀKEA · SEPTEMBER 2026" />, (l) => <TitleShot len={l} text="ONE SIGHTING = ONE PAPER" seed="p55b" look="mid" />],
	56: [(l) => <ShotDeep len={l} lightAt={6} />],
	57: [(l) => <Dip><TitleShot len={l} text="WHO SHOULD BE AFRAID?" seed="p57" look="dark" red /></Dip>],
	58: [(l) => <BigCounter to={98} suffix="%" kicker="DECLINE OVER ~60 YEARS (IUCN)" colour={C.red} />, (l) => <BigCounter to={71} suffix="%" kicker="ALL OPEN-OCEAN SHARKS SINCE 1970 (NATURE)" />, (l) => <StadiumCount />],
	59: [(l) => <Longline />, (l) => <SharkClose len={l} part="pect" seed="p59b" title="FINS ARE WORTH MONEY" />],
	60: [(l) => <FinChart len={l} />, (l) => <FinChart len={l} offset={95} close />, (l) => <Illegal len={l} />],
	61: [(l) => <BigCounter to={36216} kicker="TRADED ILLEGALLY IN 3 YEARS" colour={C.red} />, (l) => <BigCounter to={33} kicker="SHARKS EVERY SINGLE DAY" colour={C.red} />],
	62: [(l) => <StampShot len={l} text="APPENDIX I · 2025" green seed="p62a" />, (l) => <TitleShot len={l} text="CRITICALLY ENDANGERED" seed="p62b" look="mid" shark />, (l) => <IconGrid n={6} lit={6} icon="pup" cols={6} title="6 PUPS, EVERY OTHER YEAR" />, (l) => <TitleShot len={l} text="DECADES TO RECOVER" seed="p62d" look="dark" />],
	63: [(l) => <DNATree />],
	64: [(l) => <Longline />],
	65: [(l) => <Dip><ShotLookUp len={l} /></Dip>, (l) => <SharkPass len={l} seed="p65b" look="mid" />, (l) => <RevealCircle len={l} />],
	66: [(l) => <ShotRule len={l} />, (l) => <ShotWide len={l} />, (l) => <ShotTiltDown len={l} />, (l) => <ShotWaterline len={l} />],
	67: [(l) => <ShotDeep len={l} lightAt={-40} light2={-40} />, (l) => <ShotDeep len={l} lightAt={-40} />, (l) => <SharkClose len={l} part="tips" seed="p67c" />, (l) => <RevealCircle len={l} />, (l) => <ShotWide len={l} />, (l) => <ShotLookUp len={l} />],
	68: [(l) => <EndScreen />],
};


// sentence-specific visuals: if a sentence contains the key, its shots use these recipes (in order)
const KEY: [string, R[]][] = [
	['environment ministry blamed', [(l) => <SharkPass len={l} seed="o5" look="mid" scale={0.9} dir={-1} kicker="BLAMED: A 2-METRE OCEANIC WHITETIP" />]],
	['went for the dead', [(l) => <SharkPass len={l} seed="o2" look="dark" scale={0.7} dir={-1} />]],
	['closer to shore', [(l) => <DiverShark len={l} mode="approach" seed="o3" title="CLOSER TO SHORE" />]],
	["Navy didn", [(l) => <TitleShot len={l} text="NOBODY NOTICED SHE WAS GONE" seed="o4" look="dark" />]],
	['one more thing you need to know', [(l) => <SharkPass len={l} seed="o1" look="dark" scale={0.8} dir={-1} title="ONE MORE THING" />]],
	['Science Advances', [(l) => <BigCounter to={16000} kicker="FIN SAMPLES DNA-TESTED (SCIENCE ADVANCES)" />, (l) => <SharkClose len={l} part="dorsal" seed="s1" title="WHOSE FIN IS IT?" kicker="HONG KONG MARKETS" />]],
	['comes in close and bumps you', [(l) => <DiverShark len={l} mode="approach" seed="q1" />, (l) => <DiverShark len={l} mode="pass" seed="q1b" title="PUSH IT AWAY WITH YOUR GEAR" />]],
	['Divers Alert Network puts it simply', [(l) => <QuoteShot len={l} quote={['Keep facing the shark.', 'Leave calmly.']} source="DIVERS ALERT NETWORK" seed="q2" />, (l) => <DiverShark len={l} mode="vertical" seed="q2b" />]],
	['SharkProject adds one more detail', [(l) => <TitleShot len={l} text="ONE MORE DETAIL" seed="q3" look="dark" kicker="SHARKPROJECT" />]],
	["can't swim backwards", [(l) => <TitleShot len={l} text="IT CAN'T SWIM BACKWARDS" seed="q4" look="mid" shark />, (l) => <DiverShark len={l} mode="approach" seed="q4b" title="SO IT HAS TO TURN FIRST" />]],
	['Then you rise slowly together', [(l) => <DiverShark len={l} mode="pair" seed="q5" />, (l) => <BoatDistance len={l} seed="q5b" />]],
	['this is the most dangerous moment', [(l) => <SharkPass len={l} seed="q6" look="dark" surface scale={0.6} dir={-1} />]],
	['The last few metres at the ladder', [(l) => <BoatLadder />, (l) => <SurfaceFin len={l} seed="q7b" />]],
	['one at a time, while your buddy watches', [(l) => <DiverShark len={l} mode="pair" seed="q8" title="ONE AT A TIME" />, (l) => <BoatDistance len={l} seed="q8b" />]],
	["There's a good reason why", [(l) => <TitleShot len={l} text="THERE'S A REASON" seed="n1" look="dark" />]],
	['Nobody counts deaths', [(l) => <SharkPass len={l} seed="n2" look="dark" scale={0.7} title="NOBODY COUNTS OUT HERE" />]],
	['International Shark Attack File', [(l) => <TitleShot len={l} text="INTERNATIONAL SHARK ATTACK FILE" seed="n3" look="mid" />, (l) => <WorldRange />, (l) => <SharkPass len={l} seed="n3c" look="dark" dir={-1} scale={0.6} />]],
	['a shipwreck can leave hundreds', [(l) => <NightGroup len={l} seed="n4" />, (l) => <SharkPass len={l} seed="n4b" look="dark" scale={0.8} kicker="NO WITNESSES. NO RECORDS." />]],
	['So the honest answer is that nobody knows', [(l) => <TitleShot len={l} text="NOBODY KNOWS" seed="n5" look="dark" />]],
	["We'll come back to it", [(l) => <SharkPass len={l} seed="m0" look="dark" dir={-1} scale={0.75} />]],
	['That diet has left marks', [(l) => <SharkClose len={l} part="pect" seed="m1" title="IT CARRIES SCARS" />]],
	['rows of round sucker scars', [(l) => <SharkPass len={l} seed="m2" look="mid" scale={0.9} kicker="SIX-FOOT MALE · OFF HAWAII" />, (l) => <SquidScars />, (l) => <SharkClose len={l} part="head" seed="m2c" />]],
	['first evidence of a shark fighting', [(l) => <TitleShot len={l} text="SHARK VS GIANT SQUID" kicker="THE FIRST EVIDENCE" seed="m3" look="dark" />]],
	['Nobody has ever filmed that fight', [(l) => <TitleShot len={l} text="NOBODY HAS FILMED IT" seed="m4" look="dark" />]],
	['somebody walked away', [(l) => <SharkPass len={l} seed="m5" look="dark" dir={-1} scale={0.8} />]],
	['Four were badly hurt', [(l) => <BigCounter to={4} kicker="BADLY HURT" />]],
	['seventy-one-year-old German woman', [(l) => <TitleShot len={l} text="THE FIFTH WAS KILLED" seed="m7" look="dark" red />]],
	['That\'s the whole planet, for a whole year', [(l) => <TitleShot len={l} text="THE WHOLE PLANET. ONE YEAR." seed="m8" look="mid" shark />]],
	['Now leave a thousand people in the seats', [(l) => <BigCounter to={1000} kicker="LEFT IN THE SEATS" colour={C.red} />]],
	['fix things quickly', [(l) => <TitleShot len={l} text="A BAN IS NOT A QUICK FIX" seed="m10" look="dark" />]],
	['Preferably next to a very large boat', [(l) => <HullFollow len={l} seed="m11" />]],
	['built for a long, slow life', [(l) => <TitleShot len={l} text="BUILT FOR A SLOW LIFE" seed="k1" look="mid" shark />]],
	["doesn't have her first pups", [(l) => <BigCounter to={9} prefix="6–" suffix=" YRS" kicker="BEFORE HER FIRST PUPS" />]],
	['pregnant for ten to twelve months', [(l) => <BigCounter to={12} prefix="10–" suffix=" MONTHS" kicker="PREGNANT · LONGER THAN A HUMAN" />]],
	['gives birth to about six pups', [(l) => <IconGrid n={6} lit={6} icon="pup" cols={6} title="~6 PUPS" />, (l) => <TitleShot len={l} text="EVERY OTHER YEAR" seed="k4" look="mid" />]],
	['twenty-five-year life', [(l) => <IconGrid n={30} lit={30} icon="pup" cols={10} title="A FEW DOZEN" kicker="IN A WHOLE LIFETIME" />]],
	['one school classroom', [(l) => <IconGrid n={30} lit={30} icon="desk" cols={10} title="ONE CLASSROOM" />]],
	['Remember that.', [(l) => <TitleShot len={l} text="REMEMBER THAT" seed="k7" look="dark" />]],
	['November 1942', [(l) => <Dip><YearCard year="1942" kicker="NATAL, SOUTH AFRICA · 28 NOVEMBER" sepia /></Dip>]],
	['troopship Nova Scotia', [(l) => <MapCard map="natal" marker="wreck" label="NOVA SCOTIA" kicker="TROOPSHIP · OFF NATAL" others={{durban: 'DURBAN'}} tint="sepia" />, (l) => <ShipSailing len={l} hitAt={9999} name="TROOPSHIP NOVA SCOTIA" />, (l) => <SharkPass len={l} seed="k9c" look="dark" scale={0.7} kicker="MOSTLY ITALIAN PRISONERS OF WAR" />]],
	['fires three torpedoes', [(l) => <TorpedoRun len={l} n={3} />]],
	['sinks in about ten minutes', [(l) => <ShipSinking len={l} minutes={10} />]],
	['eight hundred and fifty-eight died', [(l) => <BigCounter to={858} kicker="DIED, OUT OF ~1,050" colour={C.red} />]],
	['six or seven feet swarming', [(l) => <PolaroidShot len={l} caption="SURVIVOR" sub="NOVA SCOTIA · 1942" seed="k12" />]],
	["washed up on Durban", [(l) => <MapCard map="natal" marker="durban" label="DURBAN" kicker="120+ WASHED ASHORE" tint="sepia" />]],
	['Then came the most famous one', [(l) => <Dip><YearCard year="1945" kicker="THE PHILIPPINE SEA · 30 JULY" sepia /></Dip>]],
	['Just after midnight', [(l) => <ShipSailing len={l} hitAt={9999} />, (l) => <TorpedoRun len={l} />, (l) => <ShipSailing len={l} hitAt={6} />]],
	['parts for the atomic bomb', [(l) => <MapCard map="philsea" marker="sink" label="USS INDIANAPOLIS" kicker="AFTER DELIVERING ATOMIC-BOMB PARTS" others={{guam: 'GUAM'}} tint="sepia" />]],
	['She sinks in twelve minutes', [(l) => <ShipSinking len={l} />]],
	['one thousand one hundred and ninety-five men', [(l) => <IconGrid n={200} lit={200} icon="sailor" cols={20} title="1,195 ON BOARD" kicker="EACH ICON = 6 MEN" />]],
	['About three hundred went down', [(l) => <IconGrid n={200} lit={150} icon="sailor" cols={20} title="~300 WENT DOWN" fadeLit />]],
	['nearly nine hundred men', [(l) => <NightGroup len={l} seed="k20" title="~900 IN THE WATER" />]],
	['drifted for four days', [(l) => <TimeDial days={4} />]],
	['Most were probably oceanic whitetips', [(l) => <SharkPass len={l} seed="k22" look="dark" scale={0.8} kicker="PROBABLY OCEANIC WHITETIPS" />]],
	['Only three hundred and sixteen', [(l) => <BigCounter to={316} kicker="SURVIVED, OUT OF 1,195" />]],
	['sharks killed six hundred', [(l) => <Dip><MythCard myth={['killed by sharks']} mythNum="600" record={[]} reveal={9999} /></Dip>]],
	['famous speech in the movie', [(l) => <TitleShot len={l} text="FROM A MOVIE SPEECH" seed="k25" look="dark" />]],
	['real number is impossible to know', [(l) => <MythCard myth={['killed by sharks']} mythNum="600" record={['impossible to know']} recordNum="?" reveal={4} />]],
	['Estimates range from a few dozen', [(l) => <MythCard myth={['killed by sharks']} mythNum="600" record={['a few dozen', 'to ~150']} recordNum="~150" reveal={4} />]],
	['died from injuries, exposure', [(l) => <TitleShot len={l} text="EXPOSURE. THIRST. SEAWATER." seed="k28" look="dark" />]],
	["ship's doctors", [(l) => <PolaroidShot len={l} caption="DR LEWIS HAYNES" sub="SHIP'S DOCTOR · 'ONE SHARK'" seed="k29" />]],
	['every other shark combined', [(l) => <MythCard myth={['more than all', 'other sharks combined']} record={[]} reveal={9999} />]],
	['looking for the source of that number', [(l) => <MythCard myth={['more than all', 'other sharks combined']} record={['no source exists']} recordNum="0" reveal={4} />]],
	['sixty-five unprovoked', [(l) => <BigCounter to={65} kicker="UNPROVOKED BITES, WHOLE WORLD, 2025" />, (l) => <BigCounter to={9} kicker="FATAL" colour={C.red} />]],
	['five swimmers and snorkellers', [(l) => <Dip><MapCard map="redsea" marker="sharm" label="SHARM EL-SHEIKH" kicker="EGYPT · DECEMBER 2010" others={{hurghada: 'HURGHADA'}} /></Dip>, (l) => <BigCounter to={5} kicker="ATTACKS IN UNDER A WEEK" colour={C.red} />]],
	['distinctive notch', [(l) => <SharkClose len={l} part="tips" seed="k34" title="ONE NOTCHED TAIL" />, (l) => <FinIDs mode="grid" />, (l) => <SharkPass len={l} seed="k34c" look="dark" dir={-1} kicker="PLUS A MAKO SHARK" />]],
	['shown to the cameras as the culprit', [(l) => <SharkPass len={l} seed="k35" look="bright" title="THE CULPRIT?" />]],
	['compared it with photos', [(l) => <FinIDs mode="compare" />]],
	["caught the wrong one", [(l) => <FinIDs mode="compare" stamp="WRONG SHARK" />]],
	['Three days later', [(l) => <TitleShot len={l} text="THREE DAYS LATER" seed="k38" look="dark" red />]],
	['twelve-year-old boy', [(l) => <MapCard map="redsea" marker="sharm" label="2020" kicker="SAME AREA" />]],
	['Option A feels right', [ch(4, {zoom: true, focus: 'a', ax: true})]],
	['Option B is wrong too', [ch(4, {zoom: true, focus: 'b', ax: true, bx: true})]],
	['The answer is C', [ch(4, {zoom: true, focus: 'c', ax: true, bx: true, ct: true})]],
	['Drop back down', [(l) => <StepsList steps={['DROP A FEW METRES']} upto={1} />]],
	['Get vertical', [(l) => <StepsList steps={['DROP A FEW METRES', 'GET VERTICAL']} upto={2} />]],
	['Face the shark, and keep facing', [(l) => <StepsList steps={['DROP A FEW METRES', 'GET VERTICAL', 'FACE IT']} upto={3} />]],
	['Get back to back', [(l) => <StepsList steps={['DROP A FEW METRES', 'GET VERTICAL', 'FACE IT', 'BACK TO BACK']} upto={4} />]],
	["Don't splash", [(l) => <StepsList steps={['DROP A FEW METRES', 'GET VERTICAL', 'FACE IT', 'BACK TO BACK', 'NO SPLASHING']} upto={5} />]],
	['fifty different whitetips', [(l) => <BigCounter to={50} kicker="DIFFERENT WHITETIPS · TWO SEASONS" />]],
	['Two of them came back', [(l) => <BigCounter to={2} kicker="CAME BACK THE NEXT YEAR" />]],
	['first-ever satellite tag', [(l) => <Tagging mode="sat" />]],
	['ninety-eight percent', [(l) => <BigCounter to={98} suffix="%" kicker="DECLINE OVER ~60 YEARS (IUCN)" colour={C.red} />, (l) => <SharkPass len={l} seed="k98b" look="dark" scale={0.6} dir={-1} kicker="ONE LEFT, OUT OF EVERY FIFTY" />]],
	['journal Nature', [(l) => <BigCounter to={71} suffix="%" kicker="ALL OPEN-OCEAN SHARKS SINCE 1970 (NATURE)" />, (l) => <SharkPass len={l} seed="k71b" look="mid" scale={0.8} kicker="NATURE · 2021" />]],
	["There's some good news", [(l) => <SharkPass len={l} seed="k70" look="bright" scale={1.1} title="SOME GOOD NEWS" />]],
	['stadium of fifty thousand', [(l) => <StadiumCount />]],
	['seventy times more common', [(l) => <FinChart len={l} />, (l) => <FinChart len={l} offset={95} close />]],
	['ninety-five percent of the trade', [(l) => <Illegal len={l} />]],
	['thirty-six thousand', [(l) => <BigCounter to={36216} kicker="TRADED ILLEGALLY IN 3 YEARS (MALDIVES ANALYSIS)" colour={C.red} />]],
	['thirty-three sharks', [(l) => <BigCounter to={33} kicker="SHARKS, EVERY SINGLE DAY" colour={C.red} />]],
	['highest level of protection', [(l) => <StampShot len={l} text="APPENDIX I · 2025" green seed="k56" />, (l) => <TitleShot len={l} text="NO INTERNATIONAL TRADE" seed="k56b" look="mid" shark />]],
	['Critically Endangered', [(l) => <TitleShot len={l} text="CRITICALLY ENDANGERED" seed="k57" look="mid" shark />, (l) => <SharkPass len={l} seed="k57b" look="bright" dir={-1} kicker="US RECOVERY PLAN · 2024" />]],
	['first pups at six to nine years', [(l) => <IconGrid n={6} lit={6} icon="pup" cols={6} title="6 PUPS, EVERY OTHER YEAR" />]],
	['decades to come back', [(l) => <TitleShot len={l} text="DECADES TO RECOVER" seed="k59" look="dark" />]],
	['one to one and a half kilos', [(l) => <BigCounter to={1.5} decimals={1} suffix=" KG" kicker="OF FOOD A DAY (1–1.5 KG)" />]],
	['bag of sugar', [(l) => <BigCounter to={1.5} decimals={1} suffix=" KG" kicker="ABOUT A BAG OF SUGAR" sub="FOR A SHARK LONGER THAN A CAR" />]],
	['put motion tags', [(l) => <Tagging mode="tag" />]],
	['deceptively slow', [(l) => <Tagging mode="energy" />]],
	['Lord of the Long Hands', [(l) => <SharkClose len={l} part="dorsal" seed="k64" title="LONGIMANUS = LONG HANDS" />, (l) => <SharkClose len={l} part="pect" seed="k64b" title="LORD OF THE LONG HANDS" />]],
	['dipped in white', [(l) => <SharkClose len={l} part="tips" seed="k65" title="DIPPED IN WHITE" />]],
	['Choose now', [ch(4, {})]],
];

// B-roll used whenever a recipe would repeat (a repeated identical shot reads as a stutter, not a cut)
const FILL: R[] = [
	(l, i) => <SharkPass len={l} seed={'fa' + i} look="mid" />,
	(l, i) => <SharkClose len={l} part="head" seed={'fb' + i} />,
	(l, i) => <SharkPass len={l} seed={'fc' + i} look="dark" dir={-1} scale={0.7} move="pull" />,
	(l, i) => <SurfaceFin len={l} seed={'fd' + i} />,
	(l, i) => <SharkPass len={l} seed={'fe' + i} look="bright" scale={1.25} />,
	(l, i) => <SharkClose len={l} part="pect" seed={'ff' + i} />,
	(l, i) => <SharkPass len={l} seed={'fg' + i} look="dark" surface scale={0.85} dir={-1} />,
];
const DFILL: R[] = [
	(l, i) => <DiverShark len={l} mode="approach" seed={'da' + i} />,
	(l, i) => <SurfaceFin len={l} seed={'db' + i} />,
	(l, i) => <DiverShark len={l} mode="vertical" seed={'dc' + i} />,
	(l, i) => <BoatDistance len={l} seed={'dd' + i} />,
	(l, i) => <DiverShark len={l} mode="pass" seed={'de' + i} />,
];
const NFILL: R[] = [(l, i) => <NightGroup len={l} seed={'na' + i} />, (l, i) => <SharkPass len={l} seed={'nb' + i} look="dark" scale={0.7} dir={-1} />];
const keyFor = (text: string) => KEY.find(([k]) => text.includes(k));

// ---------------- edit ----------------
type Shot = {from: number; to: number; el: React.ReactNode; pi: number};
const shots: Shot[] = [];
{
	const byP = new Map<number, number>();
	const starts: {t: number; row: Row; k: number; n: number}[] = [];
	// V2: long sentences split at their comma pauses (seconds from sentence start, 2 frames before the next word)
	const SPLITS: [string, number[]][] = [['When most people picture', [3.40]], ['This one lives out', [2.31]], ['And for most of the twentieth', [2.05]], ['By the end of this', [5.05, 8.63]]];
	for (const r of T) {
		const sp = SPLITS.find(([k]) => r.text.startsWith(k));
		if (sp) { const offs = [0, ...sp[1]]; offs.forEach((o, k) => starts.push({t: r.start + o, row: r, k, n: offs.length})); continue; }
		const d = r.end - r.start;
		const n = d < 4.0 ? 1 : d < 8.5 ? 2 : 3; // V2 clip: split sentences of 4 s+ (pace target ~18 changes/min)
		for (let k = 0; k < n; k++) starts.push({t: r.start + (k * d) / n, row: r, k, n});
	}
	let nFill = 0;
	starts.forEach((s, i) => {
		const from = i === 0 ? 0 : Math.round(s.t * FPS) - (s.k === 0 ? 2 : 0);
		const to = i + 1 < starts.length ? Math.round(starts[i + 1].t * FPS) - (starts[i + 1].k === 0 ? 2 : 0) : FULL_FRAMES;
		const len = Math.max(1, to - from);
		const kf = keyFor(s.row.text);
		const pool = s.row.pi >= 39 && s.row.pi <= 51 && s.row.pi !== 49 ? DFILL : s.row.pi === 49 ? NFILL : FILL;
		const fill = () => pool[nFill++ % pool.length](len, i);
		if (kf) {
			shots.push({from, to, pi: s.row.pi, el: s.k < kf[1].length ? kf[1][s.k](len, s.k) : fill()});
			return;
		}
		const list = P[s.row.pi] ?? [];
		const idx = byP.get(s.row.pi) ?? 0;
		byP.set(s.row.pi, idx + 1);
		shots.push({from, to, pi: s.row.pi, el: idx < list.length ? list[idx](len, idx) : fill()});
	});
}
// the end screen is one continuous shot
{
	const e = shots.filter((s) => s.pi === 68);
	if (e.length > 1) { e[0].to = e[e.length - 1].to; shots.splice(shots.indexOf(e[1]), e.length - 1); }
}
export const SHOTS = shots.map((s) => ({from: s.from, to: s.to, pi: s.pi}));

const FadeOut: React.FC = () => {
	const f = useCurrentFrame();
	return <AbsoluteFill style={{backgroundColor: '#000', opacity: interpolate(f, [FULL_FRAMES - FADE_OUT, FULL_FRAMES - 4], [0, 1], clamp)}} />;
};
// saturate(0.97): Chrome on Windows draws ~0.01 more saturated than Linux; this keeps whole-video saturation under 0.72 everywhere.
export const Full: React.FC = () => (
	<AbsoluteFill style={{backgroundColor: '#000', filter: 'saturate(0.97)'}}>
		<Fonts />
		{shots.map((s, i) => (
			<Sequence key={i} from={s.from} durationInFrames={Math.max(1, s.to - s.from)}>
				{s.el}
			</Sequence>
		))}
		<FadeOut />
		<Audio src={staticFile('full_mix.wav')} />
	</AbsoluteFill>
);
