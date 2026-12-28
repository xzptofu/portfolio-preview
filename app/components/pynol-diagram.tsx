import type { ReactNode } from "react";

// PyNOL at a glance, after its code. A loss that changes from round to round goes to several base
// learners at once, a meta-algorithm weighs them, and one decision goes back to the environment.
// The drawing lies along the page, or stands upright where the page is narrow.
const weights = [2.5, 5, 9, 15, 4], paces = [2, 3, 4.2, 5.4, 6.6]; // how much each learner counts, and its step size
const total = weights.reduce((a, b) => a + b);
const before = (i: number) => weights.slice(0, i).reduce((a, b) => a + b, 0) - total / 2;
const lows = [[-24, 15], [-3, 21], [21, 13]]; // the lowest point of the loss, two rounds ago to now

function Drawing({ upright = false }) {
  const [width, height, middle, apart] = upright ? [350, 516, 246, 27] : [720, 278, 124, 29];
  const at = upright ? { from: 104, gate: 206, base: 298, meta: 396, to: 474 } : { from: 118, gate: 206, base: 352, meta: 516, to: 664 };
  const x = (along: number, across: number) => +(upright ? middle + across : along).toFixed(1);
  const y = (along: number, across: number) => +(upright ? along : middle + across).toFixed(1);
  const point = (along: number, across: number) => `${x(along, across)} ${y(along, across)}`;
  const stream = (a: number, from: number, b: number, to: number) => `M${point(a, from)}C${point((a + b) / 2, from)} ${point((a + b) / 2, to)} ${point(b, to)}`;
  const learners = weights.map((_, i) => (i - 2) * apart);
  const [left, top] = upright ? [middle, 50] : [62, middle]; // the environment
  const id = upright ? "loss-upright" : "loss";
  const name = (px: number, py: number, title: string, text?: ReactNode) => (
    <text x={px} y={py}><tspan className="term">{title}</tspan>{text && <tspan x={px} dy="19">{text}</tspan>}</text>
  );
  return (
    <svg className={upright ? "upright" : undefined} viewBox={`0 0 ${width} ${height}`}>
      <linearGradient id={id} gradientUnits="userSpaceOnUse" x1={x(at.from, 0)} y1={y(at.from, 0)} x2={x(at.gate, 0)} y2={y(at.gate, 0)}>
        <stop stopOpacity="0" /><stop offset=".45" />
      </linearGradient>
      {upright ? <rect className="ground" y="128" width="322" height="312" rx="12" /> : <rect className="ground" x="148" y="8" width="452" height="238" rx="12" />}

      <g className="stream">
        {learners.map((across, i) => <path key={i} strokeWidth="1.8" strokeOpacity=".5" d={stream(at.gate, (i - 2) * 2.6, at.base, across)} />)}
        {learners.map((across, i) => <path key={i} strokeWidth={weights[i]} strokeOpacity={.25 + weights[i] / 20} d={stream(at.base, across, at.meta - 6, before(i) + weights[i] / 2)} />)}
      </g>
      <path d={`M${point(at.from, 0)}L${point(at.gate, 0)}`} stroke={`url(#${id})`} strokeWidth="13" />
      <path className="gate" d={`M${point(at.gate, -32)}L${point(at.gate, 32)}`} />
      {learners.map((across, i) => (
        <g key={i} className="base"><circle cx={x(at.base, across)} cy={y(at.base, across)} r="11.5" /><circle cx={x(at.base, across)} cy={y(at.base, across)} r={paces[i]} /></g>
      ))}
      <g className="sum">
        <path d={`M${point(at.meta, -6.5)}L${point(at.to - 16, -6.5)}L${point(at.to - 16, -13)}L${point(at.to, 0)}L${point(at.to - 16, 13)}L${point(at.to - 16, 6.5)}L${point(at.meta, 6.5)}Z`} />
        <circle cx={x(at.meta, 0)} cy={y(at.meta, 0)} r="21" />
        <text x={x(at.meta, 0)} y={y(at.meta, 0) + 8}>Σ</text>
      </g>

      <path className="line" d={`M${left - 48} ${top + 34}h96m-96 -4v8m96 -8v8`} />
      <text x={upright ? left - 56 : left} y={top + (upright ? 38 : 51)} textAnchor={upright ? "end" : "middle"}>domain</text>
      {lows.map(([across, low], i) => (
        <g key={i} className="loss" opacity={[.35, .6, 1][i]}>
          <path strokeWidth={1.6 + i * .5} d={`M${left + across - 23} ${top + low - 40}Q${left + across} ${top + low + 40} ${left + across + 23} ${top + low - 40}`} />
          <circle cx={left + across} cy={top + low} r={2.4 + i * .8} />
        </g>
      ))}
      <path className="line" d={upright
        ? `M${middle} 482V496Q${middle} 504 ${middle + 8} 504H332Q340 504 340 496V${top + 8}Q340 ${top} 332 ${top}H${left + 62}m5 -5l-6 5l6 5`
        : `M672 ${middle}H688Q696 ${middle} 696 ${middle + 8}V258Q696 266 688 266H${left + 8}Q${left} 266 ${left} 258V${top + 64}m-5 5l5 -6l5 6`} />

      {upright ? <>
        {name(0, 46, "Environment", "a changing loss")}
        {name(16, 154, "Learner", "Ader, Sword, AFLH …")}
        {name(16, 203, "specification", "shapes the loss")}
        {name(16, 294, "schedule", "runs base learners")}
        {name(16, 392, "meta", "weighs them")}
        {name(0, 472, "Decision")}
        <text x={middle - 12} y="506" textAnchor="end">next round</text>
      </> : <>
        <g textAnchor="middle">
          {name(62, 34, "Environment", "a changing loss")}
          {name(656, 34, "Decision", "for this round")}
          {name(at.gate, 212, "specification", "shapes the loss")}
          {name(at.base, 212, "schedule", "runs base learners")}
          {name(at.meta, 212, "meta", "weighs them")}
          <rect className="gap" x="331" y="258" width="86" height="16" /><text x="374" y="270.5">next round</text>
        </g>
        {name(164, 34, "Learner")}
        <text x="584" y="34" textAnchor="end">Ader, Sword, AFLH …</text>
      </>}
      <text className="symbol" x={upright ? middle - 26 : 126} y={upright ? 118 : middle - 14}>f<tspan dy="3">t</tspan></text>
      <text className="symbol" x={upright ? middle + 18 : 614} y={upright ? 456 : middle - 14}>x<tspan dy="3">t</tspan></text>
    </svg>
  );
}

export default function PynolDiagram() {
  return (
    <figure>
      <div className="diagram" role="img" aria-label="The architecture of PyNOL. In every round the environment, a loss function over a domain, gives the learner a loss. In the learner, a specification shapes that loss, a schedule runs several base learners on it, and a meta-algorithm weighs them into one decision, which goes back to the environment for the next round. Algorithms such as Ader, Sword and AFLH are built this way.">
        <Drawing /><Drawing upright />
      </div>
    </figure>
  );
}
