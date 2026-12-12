import React from 'react';
import {AbsoluteFill, Sequence, Audio, staticFile, useCurrentFrame, interpolate, random} from 'remotion';
import tl from './timeline.json';
import {W, H, C, OUT, Fonts, Water, Overlay, SurfaceFromBelow, Floater, Title, Kicker, Measure, DepthRuler, DeepLight, useCam, Cam, ease} from './kit';

const FPS = 30;
export const COLD_FRAMES = 735; // 24.5 s

// ---------- shots (one per sentence) ----------
export const ShotLookUp: React.FC<{len: number}> = ({len}) => {
	const f = useCurrentFrame();
	const cam = useCam(len, 'pull', 0.1);
	const dip = interpolate(f, [0, 14], [1, 0], {extrapolateRight: 'clamp'});
	return (
		<svg width={W} height={H}>
			<Cam {...cam}>
				<Water cy={0.0} keyX={0.6} seed="a" rays={0.2} pool={0.45} />
				<SurfaceFromBelow y={250} keyX={0.6} />
				<Floater x={1280} y={420} scale={1.25} rimSide={1} />
			</Cam>
			<Overlay />
			<rect width={W} height={H} fill="#000" opacity={dip} />
		</svg>
	);
};

export const ShotWide: React.FC<{len: number}> = ({len}) => {
	const cam = useCam(len, 'pull', 0.1);
	return (
		<svg width={W} height={H}>
			<Cam {...cam}>
				<Water cy={0.0} keyX={0.68} seed="b" rays={0.24} pool={0.62} />
				<SurfaceFromBelow y={110} keyX={0.68} seed="sb" />
				<Floater x={1180} y={280} scale={0.72} rimSide={1} />
			</Cam>
			<Overlay vig={0.55} />
		</svg>
	);
};

export const ShotWaterline: React.FC<{len: number}> = ({len}) => {
	const f = useCurrentFrame();
	const cam = useCam(len, 'push', 0.14);
	const line = 800;
	const pts: string[] = [];
	for (let i = 0; i <= 48; i++) pts.push(`${-300 + (i / 48) * (W + 600)},${line + Math.sin(i * 0.8 + f / 14) * 8}`);
	const sea = `-300,${H + 300} ${W + 300},${H + 300} ${pts.slice().reverse().join(' ')}`;
	return (
		<svg width={W} height={H}>
			<defs>
				<linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
					<stop offset="0" stopColor="#040914" />
					<stop offset="0.55" stopColor="#0E2236" />
					<stop offset="0.85" stopColor="#24465A" />
					<stop offset="1" stopColor="#E07A3E" />
				</linearGradient>
				<linearGradient id="sea" x1="0" y1="0" x2="0" y2="1">
					<stop offset="0" stopColor="#0E3540" />
					<stop offset="1" stopColor="#020A0E" />
				</linearGradient>
				<radialGradient id="sun">
					<stop offset="0" stopColor="#FFD39A" />
					<stop offset="0.25" stopColor="#F08A45" stopOpacity={0.6} />
					<stop offset="1" stopColor="#F08A45" stopOpacity={0} />
				</radialGradient>
				<linearGradient id="oil" x1="0" y1="0" x2="1" y2="0">
					<stop offset="0" stopColor="#9A6CE0" /><stop offset="0.35" stopColor="#3FD6A8" /><stop offset="0.7" stopColor="#F2C94C" /><stop offset="1" stopColor="#E0609B" />
				</linearGradient>
			</defs>
			<Cam {...cam} cy={line}>
				<rect x={-300} y={-300} width={W + 600} height={line + 300} fill="url(#sky)" />
				<circle cx={2000} cy={line + 30} r={520} fill="url(#sun)" />
				{new Array(40).fill(0).map((_, i) => <circle key={i} cx={random('st' + i) * W} cy={random('sy' + i) * line * 0.6} r={1.5 + random('sr' + i) * 2} fill="#FFFFFF" opacity={0.25 + 0.35 * random('so' + i)} />)}
				<Floater x={1080} y={line + 120} scale={1.75} view="front" rimSide={1} />
				<polygon points={sea} fill="url(#sea)" opacity={0.9} />
				{[0, 1, 2].map((i) => <ellipse key={i} cx={640 + i * 620 + Math.sin(f / 40 + i) * 30} cy={line + 8} rx={200 + i * 40} ry={12} fill="url(#oil)" opacity={0.35} />)}
				<polyline points={pts.join(' ')} fill="none" stroke="#FFC48A" strokeWidth={4} opacity={0.6} />
			</Cam>
			<Overlay vig={0.6} />
		</svg>
	);
};

export const ShotMap: React.FC<{len: number}> = () => {
	const f = useCurrentFrame();
	const you = {x: 2140, y: 720};
	const p = interpolate(f, [0, 120], [0, 1], {extrapolateRight: 'clamp', easing: ease});
	const s = 1 + 0.004 * 120 * (1 - p);
	const coast = 'M -200 -200 L 300 -200 C 260 120, 330 260, 270 420 C 220 560, 300 700, 250 860 C 210 1000, 300 1180, 240 1640 L -200 1640 Z';
	return (
		<svg width={W} height={H}>
			<defs>
				<radialGradient id="mapsea" cx="0.75" cy="0.5" r="0.85">
					<stop offset="0" stopColor="#0F3B47" />
					<stop offset="1" stopColor="#020A0E" />
				</radialGradient>
				<pattern id="waves" width="90" height="46" patternUnits="userSpaceOnUse">
					<path d="M0 23 Q 22 13 45 23 T 90 23" fill="none" stroke="#5FB7C3" strokeWidth={2} opacity={0.14} />
				</pattern>
				<radialGradient id="youglow"><stop offset="0" stopColor={C.red} stopOpacity={0.6} /><stop offset="1" stopColor={C.red} stopOpacity={0} /></radialGradient>
			</defs>
			<Cam s={s} x={0} y={0} cx={you.x} cy={you.y}>
				<rect x={-400} y={-400} width={W + 800} height={H + 800} fill="url(#mapsea)" />
				<rect x={-400} y={-400} width={W + 800} height={H + 800} fill="url(#waves)" />
				<path d={coast} fill={C.tan} stroke={C.line} strokeWidth={OUT} />
				<circle cx={you.x} cy={you.y} r={150} fill="url(#youglow)" />
				{[0, 1, 2].map((i) => {
					const q = ((f + i * 20) % 60) / 60;
					return <circle key={i} cx={you.x} cy={you.y} r={20 + q * 110} fill="none" stroke={C.red} strokeWidth={4} opacity={0.7 * (1 - q)} />;
				})}
				<circle cx={you.x} cy={you.y} r={18} fill={C.red} stroke={C.line} strokeWidth={OUT} />
			</Cam>
			<Measure x1={300} x2={you.x - 40} y={900} label="400 KM" start={70} />
			<Kicker x={360} y={330} text="NEAREST LAND" start={30} />
			<Kicker x={you.x} y={you.y - 70} text="YOU" start={20} anchor="middle" />
			<Overlay vig={0.55} />
		</svg>
	);
};

export const ShotRule: React.FC<{len: number}> = () => (
	<svg width={W} height={H}>
		<Water cy={0.0} keyX={0.6} seed="e" rays={0.2} pool={0.45} />
		<SurfaceFromBelow y={170} keyX={0.6} seed="se" />
		<Floater x={1560} y={360} scale={0.95} rimSide={-1} />
		<Overlay />
		<Title x={240} y={1150} lead="THE RULE:" text="STAY AFLOAT. WAIT." start={6} />
	</svg>
);

export const ShotTiltDown: React.FC<{len: number}> = ({len}) => {
	const f = useCurrentFrame();
	const p = interpolate(f, [len * 0.3, len], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: ease});
	const y = -820 * p;
	const depth = interpolate(f, [len * 0.3, len - 6], [0, 4000], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: ease});
	return (
		<svg width={W} height={H}>
			<defs>
				<linearGradient id="col" x1="0" y1="0" x2="0" y2="1">
					<stop offset="0" stopColor="#2A6B78" />
					<stop offset="0.2" stopColor="#0E3440" />
					<stop offset="0.48" stopColor="#04141A" />
					<stop offset="1" stopColor="#010406" />
				</linearGradient>
			</defs>
			<g transform={`translate(0 ${y})`}>
				<rect x={-200} y={-200} width={W + 400} height={H * 2.4} fill="url(#col)" />
				<Water bg={false} rays={0.26} snow={0} bokeh={0} seed="tr" keyX={0.5} />
				<SurfaceFromBelow y={90} keyX={0.5} seed="st" />
				<Floater x={1280} y={260} scale={0.75} />
			</g>
			<Water bg={false} rays={0} snow={110} bokeh={16} seed="t" />
			<Overlay vig={0.6} />
			<DepthRuler depth={depth} />
		</svg>
	);
};

export const ShotLegs: React.FC<{len: number}> = ({len}) => {
	const f = useCurrentFrame();
	const cam = useCam(len, 'push', 0.14);
	const k1 = Math.sin(f / 20) * 4, k2 = Math.sin(f / 20 + 2.2) * 4;
	const st = {stroke: C.line, strokeWidth: OUT};
	return (
		<svg width={W} height={H}>
			<Cam {...cam}>
				<Water centre="#2E7686" edge="#06141A" cy={0.32} keyX={0.5} rays={0.3} seed="g" snow={70} pool={0.95} />{/* V2 fix 3: clearly brighter than the dark shots either side */}
				<SurfaceFromBelow y={-30} keyX={0.5} seed="sg" />
				<g transform={`rotate(${k1} 1110 -40)`}>
					<path d="M 1030 -60 L 1190 -60 L 1165 330 Q 1160 380 1150 420 L 1140 560 Q 1130 640 1070 630 Q 1040 600 1050 540 L 1055 400 Q 1040 340 1045 300 Z" fill="#1B2A32" {...st} />
					<ellipse cx={1098} cy={655} rx={34} ry={22} fill="#3A2A22" {...st} />
					<path d="M 1190 -60 L 1165 330 Q 1160 380 1150 420 L 1140 560" fill="none" stroke={C.rim} strokeWidth={5} opacity={0.35} />
				</g>
				<g transform={`rotate(${k2} 1450 -40)`}>
					<path d="M 1370 -60 L 1530 -60 L 1510 320 Q 1505 370 1495 410 L 1480 540 Q 1470 620 1410 612 Q 1382 585 1392 525 L 1398 390 Q 1384 330 1390 290 Z" fill="#1B2A32" {...st} />
					<ellipse cx={1438} cy={636} rx={34} ry={22} fill="#3A2A22" {...st} />
					<path d="M 1530 -60 L 1510 320 Q 1505 370 1495 410 L 1480 540" fill="none" stroke={C.rim} strokeWidth={5} opacity={0.35} />
				</g>
				<path d="M 900 -200 L 1660 -200 L 1640 40 Q 1280 110 920 40 Z" fill={C.vestDark} {...st} />
				<rect x={960} y={-20} width={640} height={16} fill="#D9DEE0" opacity={0.5} />
			</Cam>
			<Overlay vig={0.58} />
		</svg>
	);
};

export const ShotDeep: React.FC<{len: number; lightAt: number; light2?: number}> = ({len, lightAt, light2}) => {
	const cam = useCam(len, 'push', 0.14);
	return (
		<svg width={W} height={H}>
			<Cam {...cam}>
				<Water centre="#0A1E25" edge="#000203" cy={0.62} rays={0.12} seed="h" snow={80} bokeh={12} pool={0.2} />{/* V2 fix 2: faint key light so the shot is dark, not black */}
				<DeepLight x={1340} y={880} start={lightAt} />
				{light2 !== undefined && <DeepLight x={1180} y={960} start={light2} r={8} />}
			</Cam>
			<Overlay vig={0.7} />
		</svg>
	);
};

/** V2: wide view straight down from just under the floater; lit surface band on top, two lights far below. */
export const ShotBelowYou: React.FC<{len: number}> = ({len}) => {
	const cam = useCam(len, 'push', 0.12);
	return (
		<svg width={W} height={H}>
			<defs>
				<linearGradient id="belowfade" x1="0" y1="0" x2="0" y2="1">
					<stop offset="0" stopColor="#000" stopOpacity={0} />
					<stop offset="0.32" stopColor="#000" stopOpacity={0.1} />
					<stop offset="0.62" stopColor="#000" stopOpacity={0.72} />
					<stop offset="1" stopColor="#000" stopOpacity={0.9} />
				</linearGradient>
			</defs>
			<Cam {...cam}>
				<Water centre="#1A4A57" edge="#020709" cy={0.02} keyX={0.42} rays={0.26} seed="by" snow={90} pool={0.62} />
				<SurfaceFromBelow y={70} keyX={0.42} seed="sby" />
				<Floater x={1060} y={210} scale={0.5} rimSide={1} />
				<rect x={-300} y={-300} width={W + 600} height={H + 600} fill="url(#belowfade)" />
				<DeepLight x={1520} y={1130} start={-40} />
				<DeepLight x={1330} y={1230} start={8} r={8} />
			</Cam>
			<Overlay vig={0.6} />
		</svg>
	);
};

// ---------- edit ----------
const starts = (tl as {start: number; text: string}[]).map((s, i) => (i === 0 ? 0 : Math.round(s.start * FPS) - 2));
const shotFor = (i: number, len: number) => {
	switch (i) {
		case 0: return <ShotLookUp len={len} />;
		case 1: return <ShotWide len={len} />;
		case 2: return <ShotWaterline len={len} />;
		case 3: return <ShotMap len={len} />;
		case 4: return <ShotRule len={len} />;
		case 5: return <ShotTiltDown len={len} />;
		case 6: return <ShotLegs len={len} />;
		default: {
			// light appears on the word "light": ~0.9 of the sentence
			const s = (tl as any)[i];
			const at = Math.round((s.end - s.start) * FPS * 0.88) + 2;
			const n = (tl as any)[i + 1];
			const l2 = n ? Math.round((n.start - s.start) * FPS) + 12 : undefined;
			return <ShotDeep len={len} lightAt={at} light2={l2} />;
		}
	}
};

export const ColdOpen: React.FC = () => (
	<AbsoluteFill style={{backgroundColor: '#000'}}>
		<Fonts />
		{starts.map((st, i) => {
			const end = i + 1 < starts.length ? starts[i + 1] : COLD_FRAMES;
			if (i > 7) return null;
			const e = i === 7 ? COLD_FRAMES : end;
			return (
				<Sequence key={i} from={st} durationInFrames={e - st}>
					{shotFor(i, e - st)}
				</Sequence>
			);
		})}
		<Audio src={staticFile('cold_mix.wav')} />
	</AbsoluteFill>
);
