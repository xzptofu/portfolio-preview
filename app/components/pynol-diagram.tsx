import type { ReactNode } from "react";

// How PyNOL works, for a reader who knows gradient descent: base learners with a small, a good and a
// large step size run at once, the meta learner averages them by weight, and the loss comes back.
const At = ({ x, y, children }: { x: number; y: number; children: ReactNode }) => <g transform={`translate(${x} ${y})`}>{children}</g>;

const steps = [[-28, -23.5, -19.5, -16], [-28, -14, -5, 0], [-28, 24, -20, 16.5]];
const weights = [0.1, 0.7, 0.2];
const height = (x: number) => 15 - 0.034 * x * x;
const Learner = ({ of }: { of: number[] }) => (
  <g className="descent" transform="scale(1.2)">
    <path d={`M-31 ${height(31)}Q0 ${30 - height(31)} 31 ${height(31)}`} />
    <path className="steps" d={"M" + of.map((x) => `${x} ${height(x)}`).join("L")} />
    {of.map((x, i) => <circle key={x} cx={x} cy={height(x)} r={i === of.length - 1 ? 4 : 2.3} />)}
  </g>
);
const Domain = () => <g className="domain"><path d="M-24 5L-16 -15L9 -18L25 -3L16 16L-11 18Z" /><circle cx="3" r="3.4" /></g>;
const Losses = () => <g className="losses"><path className="first" d="M-34 -11C-28 17 -13 17 -7 -11" /><path className="next" d="M-19 -15C-11 22 6 22 14 -15" /><path d="M0 -18C9 24 25 24 34 -18" /></g>;
const Specification = ({ x, y }: { x: number; y: number }) => <At x={x} y={y}><rect className="step" x="-53" y="-14" width="106" height="28" rx="14" /><text className="middle" y="5">specification</text></At>;
const Exchange = ({ x, y, word, name, middle }: { x: number; y: number; word: string; name: string; middle?: boolean }) => <text className={middle ? "middle" : undefined} x={x} y={y}>{word} <tspan className="symbol">{name}</tspan><tspan className="index" dy="3">t</tspan></text>;

const Along = () => {
  const rows = [82, 130, 178];
  return (
    <svg viewBox="0 0 720 272">
      <rect className="learner" width="494" height="272" rx="10" /><rect className="environment" x="592" width="128" height="272" rx="10" />
      <text className="title" x="18" y="28">Learner</text><text className="quiet end" x="476" y="28">Ader, Sword, AFLH …</text>
      <path className="way" d="M592 248H34Q26 248 26 240V138Q26 130 34 130H66m-6 -5l6 5l-6 5" />
      <rect className="schedule" x="72" y="48" width="150" height="176" rx="8" /><text className="middle framed" x="147" y="53">schedule</text>
      {rows.map((y, i) => (
        <g key={y}>
          <At x={147} y={y}><Learner of={steps[i]} /></At>
          <path className="weight" style={{ strokeWidth: 1 + 9 * weights[i] }} d={`M222 ${y}C300 ${y} 290 130 366 130`} />
          <text className="quiet middle" x="250" y={y - 9}>{weights[i]}</text>
        </g>
      ))}
      <text className="middle" x="147" y="214">base learners</text>
      <circle className="meta" cx="366" cy="130" r="12" /><text className="middle" x="366" y="106">meta learner</text>
      <path className="way decision" d="M378 130H584m-7 -6l7 6l-7 6" />
      <Specification x={366} y={248} />
      <text className="title middle" x="656" y="28">Environment</text>
      <At x={656} y={100}><Domain /></At><text className="middle" x="656" y="139">domain</text>
      <At x={656} y={206}><Losses /></At><text className="middle" x="656" y="244">loss function</text>
      <Exchange x={543} y={117} word="decision" name="x" middle /><Exchange x={543} y={237} word="loss" name="f" middle />
    </svg>
  );
};

const Upright = () => {
  const columns = [88, 187, 286];
  return (
    <svg className="upright" viewBox="0 0 350 490">
      <rect className="learner" width="350" height="302" rx="10" /><rect className="environment" y="362" width="350" height="128" rx="10" />
      <text className="title" x="16" y="28">Learner</text><text className="quiet end" x="334" y="28">Ader, Sword, AFLH …</text>
      <path className="way" d="M66 362V222Q66 214 58 214H28Q20 214 20 206V114Q20 106 28 106H35m-6 -5l6 5l-6 5" />
      <rect className="schedule" x="40" y="52" width="294" height="108" rx="8" /><text className="middle framed" x="187" y="57">schedule</text>
      {columns.map((x, i) => (
        <g key={x}>
          <At x={x} y={95}><Learner of={steps[i]} /></At>
          <path className="weight" style={{ strokeWidth: 1 + 9 * weights[i] }} d={`M${x} 160C${x} 208 187 192 187 238`} />
          <text className="quiet" x={x + 9} y="179">{weights[i]}</text>
        </g>
      ))}
      <text className="middle" x="187" y="149">base learners</text>
      <circle className="meta" cx="187" cy="238" r="12" /><text x="207" y="243">meta learner</text>
      <path className="way decision" d="M187 250V354m-6 -7l6 7l6 -7" />
      <Specification x={66} y={268} />
      <text className="title middle" x="175" y="388">Environment</text>
      <At x={92} y={432}><Losses /></At><text className="middle" x="92" y="472">loss function</text>
      <At x={262} y={432}><Domain /></At><text className="middle" x="262" y="472">domain</text>
      <Exchange x={77} y={337} word="loss" name="f" /><Exchange x={199} y={337} word="decision" name="x" />
    </svg>
  );
};

export default function PynolDiagram() {
  return (
    <figure>
      <div className="diagram" role="img" aria-label="How PyNOL works. In the learner, a schedule runs several base learners at once, here with a small, a good and a large step size. The meta learner averages them by weight into one decision, and the best one counts most. The environment, a domain and a loss function that changes, takes the decision and returns a loss, which passes the specification on its way back to the base learners. Algorithms such as Ader, Sword and AFLH are built this way.">
        <Along /><Upright />
      </div>
    </figure>
  );
}
