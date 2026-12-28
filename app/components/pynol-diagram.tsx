import type { ReactNode } from "react";
import math from "./pynol-math.json";

// How PyNOL works, drawn the way online-learning papers draw: the schedule runs base learners that differ
// in step size, meta averages their decisions by weight, and the specification shapes the loss for both.
const At = ({ x, y, children }: { x: number; y: number; children: ReactNode }) => <g transform={`translate(${x} ${y})`}>{children}</g>;
const Tex = ({ of, x, y, size = 17, start }: { of: keyof typeof math.layout; x: number; y: number; size?: number; start?: boolean }) => {
  const { width, marks } = math.layout[of], k = size / 1000;
  return <g className="tex" transform={`translate(${start ? x : +(x - width * k / 2).toFixed(1)} ${y}) scale(${k})`}>{marks.map(([glyph, dx, dy, scale], i) => <use key={i} href={`#tex-${glyph}`} transform={`translate(${dx} ${-Number(dy)}) scale(${scale} -${scale})`} />)}</g>;
};

const learners = [
  { size: "slow", out: "first", weight: 1.3, steps: [-28, -23.5, -19.5, -16] },
  { size: "good", out: "second", weight: 4.5, steps: [-28, -14, -5, 0] },
  { size: "fast", out: "last", weight: 2.2, steps: [-28, 24, -20, 16.5] },
] as const;
const height = (x: number) => 15 - 0.034 * x * x;
const Descent = ({ steps }: { steps: readonly number[] }) => (
  <g className="descent">
    <path d={`M-31 ${height(31)}Q0 ${30 - height(31)} 31 ${height(31)}`} />
    <path className="steps" d={"M" + steps.map((x) => `${x} ${height(x)}`).join("L")} />
    {steps.map((x, i) => <circle key={x} cx={x} cy={height(x)} r={i === steps.length - 1 ? 3.6 : 2.1} />)}
  </g>
);
const Domain = () => <g className="domain"><path d="M-26 5L-18 -16L9 -19L27 -3L17 17L-12 19Z" /><circle cx="3" r="3" /></g>;
const Losses = () => <g className="losses"><path className="first" d="M-36 -13C-30 17 -15 17 -9 -13" /><path className="next" d="M-20 -16C-12 23 6 23 14 -16" /><path d="M0 -19C9 26 26 26 35 -19" /></g>;
const Dots = ({ x, y, across }: { x: number; y: number; across?: boolean }) => <g className="dots">{[-6, 0, 6].map((d) => <circle key={d} cx={across ? x + d : x} cy={across ? y : y + d} r="1.3" />)}</g>;
const Specification = ({ x, y }: { x: number; y: number }) => <At x={x} y={y}><rect className="box" x="-54" y="-14" width="108" height="28" rx="3" /><text className="middle" y="5">specification</text></At>;
const Meta = ({ x, y }: { x: number; y: number }) => <At x={x} y={y}><rect className="box" x="-64" y="-31" width="128" height="62" rx="3" /><text className="middle" y="-11">meta</text><Tex of="average" x={0} y={14} size={18} /></At>;

const Along = () => {
  const rows = [81, 128, 201], middle = 141;
  return (
    <svg viewBox="0 0 720 290">
      <rect className="outline" x=".6" y=".6" width="508" height="288.8" rx="4" /><rect className="outline" x="585.4" y=".6" width="134" height="288.8" rx="4" />
      <text className="title" x="16" y="27">Learner</text><text className="quiet end" x="493" y="27">Ader, Sword, AFLH …</text>
      <rect className="schedule" x="52" y="50" width="176" height="180" rx="4" /><text className="middle framed" x="140" y="55">schedule</text>
      {rows.map((y, i) => (
        <g key={y}>
          <path className="out" style={{ strokeWidth: learners[i].weight }} d={`M214 ${y}C292 ${y} 272 ${middle} 344 ${middle}`} />
          <rect className="box" x="66" y={y - 20} width="148" height="40" rx="3" />
          <text x="78" y={y + 5}>base</text><Tex of={learners[i].size} x={125} y={y + 5} /><At x={175} y={y}><Descent steps={learners[i].steps} /></At>
          <Tex of={learners[i].out} x={252} y={i === 2 ? y + 19 : y - 11} size={15} />
        </g>
      ))}
      <Dots x={140} y={164.5} />
      <Meta x={408} y={middle} />
      <path className="strong" d={`M472 ${middle}H576`} /><path className="head" d={`M583 ${middle}l-10 -5v10z`} />
      <path className="way" d={`M585 260H34Q26 260 26 252V${middle + 6}Q26 ${middle - 2} 34 ${middle - 2}H46M408 260V181`} /><path className="tip" d={`M52 ${middle - 2}l-9 -4v8zM408 173l-4 9h8z`} />
      <Specification x={408} y={260} />
      <Tex of="decision" x={546} y={middle - 11} /><Tex of="loss" x={546} y={249} />
      <text className="title middle" x="652" y="27">Environment</text>
      <At x={652} y={100}><Domain /></At><text x="607" y="147">domain</text><Tex of="domain" x={664} y={147} start />
      <At x={652} y={200}><Losses /></At><text className="middle" x="652" y="244">loss function</text>
    </svg>
  );
};

const Upright = () => {
  const columns = [80, 163, 279], middle = 187;
  return (
    <svg className="upright" viewBox="0 0 350 528">
      <rect className="outline" x=".6" y=".6" width="348.8" height="344" rx="4" /><rect className="outline" x=".6" y="400" width="348.8" height="127" rx="4" />
      <text className="title" x="14" y="27">Learner</text><text className="quiet end" x="336" y="27">Ader, Sword, AFLH …</text>
      <rect className="schedule" x="32" y="50" width="304" height="106" rx="4" /><text className="middle framed" x="184" y="55">schedule</text>
      {columns.map((x, i) => (
        <g key={x}>
          <path className="out" style={{ strokeWidth: learners[i].weight }} d={`M${x} 146C${x} 196 ${middle} 180 ${middle} 214`} />
          <rect className="box" x={x - 38} y="68" width="76" height="78" rx="3" />
          <text x={x - 27} y="90">base</text><Tex of={learners[i].size} x={x + 17} y={90} /><At x={x} y={120}><Descent steps={learners[i].steps} /></At>
          <Tex of={learners[i].out} x={i === 2 ? x + 19 : x - 20} y={171} size={15} />
        </g>
      ))}
      <Dots x={221} y={107} across />
      <Meta x={middle} y={245} />
      <path className="strong" d={`M${middle} 276V391`} /><path className="head" d={`M${middle} 398l-5 -10h10z`} />
      <path className="way" d="M66 400V206Q66 198 58 198H24Q16 198 16 190V111Q16 103 24 103H26M66 245H115" /><path className="tip" d="M32 103l-9 -4v8zM123 245l-9 -4v8z" />
      <Specification x={66} y={310} />
      <Tex of="loss" x={82} y={377} /><Tex of="decision" x={204} y={377} />
      <text className="title middle" x="175" y="426">Environment</text>
      <At x={88} y={468}><Losses /></At><text className="middle" x="88" y="511">loss function</text>
      <At x={262} y={468}><Domain /></At><text x="224" y="511">domain</text><Tex of="domain" x={281} y={511} start />
    </svg>
  );
};

export default function PynolDiagram() {
  return (
    <figure>
      <div className="diagram" role="img" aria-label="How PyNOL works. In the learner, a schedule runs base learners that differ in step size. Meta averages their decisions by weight into the decision x of round t. The environment, a domain and a loss function that changes, takes the decision and returns the loss f of round t, which passes the specification on its way back to the base learners and to meta. Algorithms such as Ader, Sword and AFLH are built this way.">
        <svg className="glyphs" width="0" height="0"><defs>{Object.entries(math.glyphs).map(([glyph, d]) => <path key={glyph} id={`tex-${glyph}`} d={d} />)}</defs></svg>
        <Along /><Upright />
      </div>
    </figure>
  );
}
