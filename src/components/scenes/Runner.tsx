type Point = readonly [x: number, y: number];

const INK = '#4a2f18';
const CLOTH = '#8f3f3a';
const SKIN = '#e5d3a8';
const GOLD = '#d9a93c';

interface Stride {
  /** Degrees the body leans forward. */
  lean: number;
  /** Each limb's upper and lower half, in degrees from straight down, forward being positive. */
  frontLeg: Point;
  backLeg: Point;
  frontArm: Point;
  backArm: Point;
  /** How far both feet are off the ground. */
  lift: number;
}

/** A walk, then one longer stride for every time beaten, up to a full sprint. */
const STRIDES: readonly Stride[] = [
  { lean: 0, frontLeg: [22, 8], backLeg: [-18, -30], frontArm: [22, 45], backArm: [-24, -6], lift: 0 },
  { lean: 7, frontLeg: [44, -4], backLeg: [-18, -62], frontArm: [38, 105], backArm: [-42, 18], lift: 0 },
  { lean: 11, frontLeg: [56, 2], backLeg: [-28, -78], frontArm: [46, 118], backArm: [-52, 24], lift: 2 },
  { lean: 15, frontLeg: [68, 8], backLeg: [-40, -84], frontArm: [54, 126], backArm: [-62, 22], lift: 4 },
  { lean: 19, frontLeg: [76, 22], backLeg: [-52, -82], frontArm: [60, 130], backArm: [-70, 18], lift: 6 },
  { lean: 23, frontLeg: [84, 42], backLeg: [-62, -78], frontArm: [66, 134], backArm: [-78, 14], lift: 10 },
];

/** Where a bone of this length ends. */
const reach = ([x, y]: Point, degrees: number, length: number): Point => {
  const a = (degrees * Math.PI) / 180;
  return [x + Math.sin(a) * length, y + Math.cos(a) * length];
};

/** Rounded, so server and browser write the same digits. */
const n = (v: number) => Math.round(v * 10) / 10;
const line = (points: readonly Point[]) => `M${points.map(([x, y]) => `${n(x)} ${n(y)}`).join('L')}`;

function Limb({ points, width, colour }: { points: readonly Point[]; width: number; colour: string }) {
  return (
    <g fill="none">
      <path d={line(points)} strokeWidth={width + 2} />
      <path d={line(points)} stroke={colour} strokeWidth={width} />
    </g>
  );
}

function Wing({ at: [x, y], turn, size }: { at: Point; turn: number; size: number }) {
  return (
    <g transform={`translate(${n(x)} ${n(y)}) rotate(${turn}) scale(${size})`}>
      <path d="M0 0Q-5 -12 -20 -15Q-17 -11 -19 -9Q-15 -8 -16 -4Q-11 -4 -11 0Q-6 2 0 0Z" fill="#f6ead0" strokeWidth={n(1 / size)} />
      <path d="M-4 -3Q-9 -8 -15 -10M-4 -1Q-8 -4 -12 -5" fill="none" strokeWidth={n(0.7 / size)} />
    </g>
  );
}

/**
 * Running's courier, who gets faster with every time beaten on the Speed path (the owner's pick, 16 Dec): he walks,
 * then jogs in a cape, runs in a feathered hat, gets winged boots, sprints with a banner, and ends as a winged
 * messenger in gold. Drawn joint by joint, feet at the origin, facing the town.
 */
export function Runner({ speed }: { /** Times beaten, 0 to 5. */ speed: number }) {
  const { lean, frontLeg, backLeg, frontArm, backArm, lift } = STRIDES[speed];
  const winged = speed === STRIDES.length - 1;

  const hip: Point = [0, 0];
  const shoulder = reach(hip, 180 - lean, 21);
  const head = reach(hip, 180 - lean, 31);
  const limb = (from: Point, [upper, lower]: Point, a: number, b: number) => {
    const joint = reach(from, upper, a);
    return [from, joint, reach(joint, lower, b)] as const;
  };
  const legs = { front: limb(hip, frontLeg, 12, 13), back: limb(hip, backLeg, 12, 13) };
  const arms = { front: limb(shoulder, frontArm, 9, 9), back: limb(shoulder, backArm, 9, 9) };
  const ground = Math.max(legs.front[2][1], legs.back[2][1]) + 3 + lift;

  const boot = (foot: Point, shin: number) => <Limb points={[foot, reach(foot, shin + 90, 5)]} width={3.2} colour={winged ? '#c9962e' : '#3a2a1c'} />;
  const ankle = ([x, y]: Point): Point => [x - 1, y - 2];
  const wingSize = winged ? 0.95 : 0.72;

  const [sx, sy] = shoulder;
  const cape = 14 + speed * 6;
  const [hx, hy] = arms.back[2];
  const [fx, fy] = [hx - 10, hy - 44]; // the top of the banner's pole

  return (
    <g stroke={INK} strokeWidth="1.1" strokeLinejoin="round" strokeLinecap="round">
      <ellipse cx="2" cy="1" rx={20 - lift * 0.6} ry="4" fill="#000" opacity=".22" stroke="none" />
      {Array.from({ length: Math.max(0, speed - 1) }, (_, i) => (
        <path
          key={i}
          transform={`translate(${-22 - i * 14} 0) scale(${n(1 - i * 0.16)})`}
          d="M0 0Q-8 1 -9 -5Q-6 -11 0 -8Q6 -8 4 0Z"
          fill="#f3e6c4"
          stroke="#a98a58"
          strokeWidth=".7"
          opacity=".7"
        />
      ))}
      {speed > 2 && (
        <path
          d={[[-34, -38, 16], [-40, -24, 22], [-32, -12, 14]].slice(0, speed - 2).map(([x, y, l]) => `M${x} ${y}h${-l - speed * 3}`).join('')}
          fill="none"
          strokeWidth="1.5"
          opacity=".6"
        />
      )}
      <g transform={`translate(0 ${n(-ground)})`}>
        {speed > 0 && (
          <path
            d={`M${n(sx + 1)} ${n(sy - 1)}Q${n(sx - cape / 2)} ${n(sy - 2)} ${n(sx - cape)} ${n(sy + 12 - speed * 2)}Q${n(sx - cape * 0.9)} ${n(sy + 16 - speed)} ${n(sx - cape - 4)} ${n(sy + 22 - speed * 2)}Q${n(sx - cape / 2)} ${n(sy + 20 + speed * 0.6)} -4 -3Z`}
            fill={winged ? GOLD : '#b5442f'}
          />
        )}
        <Limb points={arms.back} width={3.6} colour={CLOTH} />
        <Limb points={legs.back} width={4.6} colour="#3a2a1c" />
        {boot(legs.back[2], backLeg[1])}
        {speed > 2 && <Wing at={ankle(legs.back[2])} turn={-40} size={wingSize} />}
        {speed > 3 && (
          <>
            <path d={line([[hx + 3, hy + 12], [fx, fy]])} fill="none" strokeWidth="2" />
            <path transform={`translate(${n(fx)} ${n(fy)})`} d="M0 0Q-12 -6 -22 1T-42 0L-34 8L-40 17Q-28 21 -18 15T4 16Z" fill="#8e2f25" />
          </>
        )}
        <Limb points={legs.front} width={4.6} colour="#4a3623" />
        {boot(legs.front[2], frontLeg[1])}
        {speed > 2 && <Wing at={ankle(legs.front[2])} turn={8} size={wingSize} />}
        <g transform={`rotate(${lean})`}>
          <path d="M-7 3Q-9 -12 -5 -22H5Q9 -12 7 3Z" fill={CLOTH} />
          <path d="M-7 -5H7.4" stroke="#3a2a1c" strokeWidth="2.2" />
        </g>
        <Limb points={arms.front} width={3.8} colour={CLOTH} />
        <circle cx={n(arms.front[2][0])} cy={n(arms.front[2][1])} r="2.2" fill={SKIN} />
        <g transform={`translate(${n(head[0])} ${n(head[1])}) rotate(${n(lean * 0.6)})`}>
          <circle r="5.4" fill={SKIN} />
          {winged ? (
            <>
              <path d="M-6.5 -1Q-6 -9 1 -9Q7 -8 7 -1Z" fill={GOLD} />
              <Wing at={[-3, -5]} turn={18} size={0.8} />
            </>
          ) : (
            <>
              <path d="M-6.5 -2Q0 -10 7 -2L5 -.5H-5Z" fill="#5a3d1f" />
              {speed > 1 && <path d="M-1 -6Q-8 -17 -21 -16Q-16 -7 -3 -5Z" fill="#f1e2bd" />}
            </>
          )}
        </g>
      </g>
    </g>
  );
}
