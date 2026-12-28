import type { ReactNode } from "react";
import math from "./pynol-math.json";

// How PyNOL works, drawn the way online-learning papers draw: the schedule runs base learners that differ
// in step size, meta averages their decisions by weight, and the specification shapes the loss for both.
// Whatever is a decision is blue, whatever is a loss is warm.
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
const Dots = ({ x, y, across }: { x: number; y: number; across?: boolean }) => <g className="dots">{[-5.5, 0, 5.5].map((d) => <circle key={d} cx={across ? x + d : x} cy={across ? y : y + d} r="1.3" />)}</g>;
const Specification = ({ x, y }: { x: number; y: number }) => <At x={x} y={y}><rect className="box" x="-54" y="-14" width="108" height="28" rx="3" /><text className="middle" y="5">specification</text></At>;
const Meta = ({ x, y }: { x: number; y: number }) => <At x={x} y={y}><rect className="box" x="-64" y="-31" width="128" height="62" rx="3" /><text className="middle" y="-10">meta</text><Tex of="average" x={0} y={15} size={18} /></At>;

const Along = () => {
  const rows = [77, 132, 187], middle = rows[1];
  return (
    <svg viewBox="0 0 720 264">
      <rect className="outline" x=".6" y=".6" width="490" height="262.8" rx="4" /><rect className="outline" x="589.4" y=".6" width="130" height="262.8" rx="4" />
      <text className="title" x="16" y="27">Learner</text><text className="quiet end" x="475" y="27">Ader, Sword, AFLH …</text>
      <path className="way" d={`M589 234H34Q26 234 26 226V${middle + 8}Q26 ${middle} 34 ${middle}H44M398 234V172`} /><path className="tip" d={`M52 ${middle}l-10 -4.5v9zM398 164l-4.5 10h9z`} />
      <rect className="schedule" x="52" y="48" width="170" height="166" rx="4" /><text className="middle framed" x="137" y="53">schedule</text>
      {rows.map((y, i) => (
        <g key={y}>
          <text className="end" x="101" y={y + 5}>base</text><Tex of={learners[i].size} x={107} y={y + 5} start /><At x={176} y={y - 1}><Descent steps={learners[i].steps} /></At>
          <path className="out" style={{ strokeWidth: learners[i].weight }} d={`M222 ${y}C290 ${y} 268 ${middle} 334 ${middle}`} />
          <Tex of={learners[i].out} x={250} y={i === 2 ? y + 21 : y - 10} size={16} />
        </g>
      ))}
      <Dots x={95} y={104.5} /><Dots x={95} y={159.5} />
      <Meta x={398} y={middle} /><Specification x={398} y={234} />
      <path className="strong" d={`M462 ${middle}H580`} /><path className="head" d={`M588 ${middle}l-11 -5.5v11z`} />
      <text className="end" x="558" y={middle - 11}>decision</text><Tex of="decision" x={563} y={middle - 11} start />
      <text className="end" x="548" y="223">loss</text><Tex of="loss" x={553} y={223} start />
      <text className="title middle" x="654" y="27">Environment</text>
      <At x={654} y={110}><Domain /></At><text x="609" y="151">domain</text><Tex of="domain" x={666} y={151} start />
      <At x={654} y={202}><Losses /></At><text className="middle" x="654" y="242">loss function</text>
    </svg>
  );
};

const Upright = () => {
  const columns = [86, 186, 286], middle = columns[1];
  return (
    <svg className="upright" viewBox="0 0 350 502">
      <rect className="outline" x=".6" y=".6" width="348.8" height="332" rx="4" /><rect className="outline" x=".6" y="389" width="348.8" height="112.4" rx="4" />
      <text className="title" x="14" y="27">Learner</text><text className="quiet end" x="336" y="27">Ader, Sword, AFLH …</text>
      <path className="way" d="M88 389V206Q88 198 80 198H24Q16 198 16 190V109Q16 101 24 101H28M88 237H114" /><path className="tip" d="M36 101l-10 -4.5v9zM122 237l-10 -4.5v9z" />
      <rect className="schedule" x="36" y="50" width="300" height="98" rx="4" /><text className="middle framed" x={middle} y="55">schedule</text>
      {columns.map((x, i) => (
        <g key={x}>
          <text className="end" x={x + 5} y="82">base</text><Tex of={learners[i].size} x={x + 11} y={82} start /><At x={x} y={114}><Descent steps={learners[i].steps} /></At>
          <path className="out" style={{ strokeWidth: learners[i].weight }} d={`M${x} 148C${x} 192 ${middle} 172 ${middle} 206`} />
          <Tex of={learners[i].out} x={i === 2 ? x + 21 : x - 20} y={171} size={16} />
        </g>
      ))}
      <Dots x={136} y={106} across /><Dots x={236} y={106} across />
      <Meta x={middle} y={237} /><Specification x={88} y={301} />
      <path className="strong" d={`M${middle} 268V380`} /><path className="head" d={`M${middle} 388l-5.5 -11h11z`} />
      <text x="99" y="366">loss</text><Tex of="loss" x={129} y={366} start /><text x="198" y="366">decision</text><Tex of="decision" x={255} y={366} start />
      <text className="title middle" x="175" y="414">Environment</text>
      <At x={88} y={450}><Losses /></At><text className="middle" x="88" y="489">loss function</text>
      <At x={262} y={450}><Domain /></At><text x="224" y="489">domain</text><Tex of="domain" x={281} y={489} start />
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
