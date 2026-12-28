import type { ReactNode } from "react";

// What PyNOL is made of, after its documentation: a learner of four modules, which combine into the
// algorithms, and an environment of two. Every module has a small picture of what it does.
const wide = (width: number) => ({ strokeWidth: width });
const pictures: Record<string, ReactNode> = {
  base: <><ellipse className="pale" rx="35" ry="19" /><ellipse className="tint" rx="20" ry="10.5" /><path className="main" d="M-33 -15L-19 7L-9 -5L-3 2" /><g className="dots"><circle cx="-33" cy="-15" r="2.6" /><circle cx="-19" cy="7" r="2.6" /><circle cx="-9" cy="-5" r="2.6" /><circle cx="-1" cy="1" r="3.4" /></g></>,
  meta: <><path className="soft" style={wide(2)} d="M-32 -17C-8 -17 -8 0 14 0" /><path className="soft" style={wide(3.4)} d="M-32 17C-8 17 -8 0 14 0" /><path className="main" style={wide(5)} d="M-32 0H14" /><path className="main" d="M14 0H35m-5 -4.5l5 4.5l-5 4.5" /><g className="dots"><circle cx="-34" cy="-17" r="3.4" /><circle cx="-34" cy="0" r="3.4" /><circle cx="-34" cy="17" r="3.4" /><circle cx="14" cy="0" r="7" /></g></>,
  schedule: <><path className="soft" style={wide(5)} d="M-33 -15h12M-15 -15h12M3 -15h12M21 -15h12" /><path className="mid" style={wide(5)} d="M-33 -4h30M3 -4h30" /><path className="main" style={wide(5)} d="M-33 7h66" /><path className="axis" d="M-36 18H37m-4 -3.5l4 3.5l-4 3.5" /></>,
  specification: <><path className="main" d="M-30 -20C-16 24 16 24 30 -20" /><path className="cut" d="M-6 24L36 -7" /><g className="dots"><circle cx="13.5" cy="9.5" r="3.4" /></g></>,
  domain: <><path className="tint" d="M-26 6L-17 -16L10 -20L28 -3L17 18L-12 20Z" /><g className="dots"><circle cx="4" cy="0" r="3.4" /></g></>,
  "loss function": <><path className="soft" d="M-36 -12C-30 18 -14 18 -8 -12" /><path className="mid" d="M-20 -16C-12 24 6 24 14 -16" /><path className="main" d="M0 -20C10 26 26 26 36 -20" /></>,
};

type Place = [name: string, first: string, second: string, x: number, y: number];
const Modules = ({ places }: { places: Place[] }) => places.map(([name, first, second, x, y]) => (
  <g key={name} transform={`translate(${x} ${y})`}>
    <g className="picture">{pictures[name]}</g>
    <text className="term" y="50">{name}</text><text y="69">{first}</text><text y="86">{second}</text>
  </g>
));
const Exchange = ({ x, y, name, word, anchor }: { x: number; y: number; name: string; word: string; anchor?: "start" | "end" }) => (
  <text x={x} y={y} style={{ textAnchor: anchor }}>{word} <tspan className="symbol">{name}</tspan><tspan className="symbol index" dy="3">t</tspan></text>
);

const Brace = ({ from, to, y }: { from: number; to: number; y: number }) => {
  const middle = (from + to) / 2;
  return <path className="brace" d={`M${from} ${y}q0 8 8 8H${middle - 8}q8 0 8 8q0 -8 8 -8H${to - 8}q8 0 8 -8`} />;
};

const Along = () => (
  <svg viewBox="0 0 720 224">
    <rect className="learner" width="440" height="176" rx="10" /><rect className="environment" x="520" width="200" height="176" rx="10" />
    <text className="title" x="18" y="29">Learner</text><text className="title" x="538" y="29">Environment</text>
    <Modules places={[["base", "algorithms", "such as OGD", 60, 73], ["meta", "combines their", "decisions", 166, 73], ["schedule", "sets step sizes", "and intervals", 272, 73], ["specification", "surrogate losses", "and optimism", 380, 73], ["domain", "the feasible", "decisions", 570, 73], ["loss function", "revealed in", "every round", 666, 73]]} />
    <Brace from={18} to={422} y={184} /><text x="220" y="219">combined into <tspan className="term">Ader, Sword, AFLH …</tspan></text>
    <path className="arrow" d="M449 80H511m-6 -5l6 5l-6 5M511 106H449m6 -5l-6 5l6 5" />
    <Exchange x={480} y={68} word="decision" name="x" /><Exchange x={480} y={128} word="loss" name="f" />
  </svg>
);

const Upright = () => (
  <svg className="upright" viewBox="0 0 350 566">
    <rect className="learner" width="350" height="346" rx="10" /><rect className="environment" y="398" width="350" height="168" rx="10" />
    <text className="title" x="18" y="30">Learner</text><text className="title" x="18" y="428">Environment</text>
    <Modules places={[["base", "algorithms", "such as OGD", 92, 75], ["meta", "combines their", "decisions", 258, 75], ["schedule", "sets step sizes", "and intervals", 92, 201], ["specification", "surrogate losses", "and optimism", 258, 201], ["domain", "the feasible", "decisions", 92, 465], ["loss function", "revealed in", "every round", 258, 465]]} />
    <Brace from={28} to={322} y={298} /><text x="175" y="332">combined into <tspan className="term">Ader, Sword, AFLH …</tspan></text>
    <path className="arrow" d="M161 354V390m-5 -6l5 6l5 -6M189 390V354m-5 6l5 -6l5 6" />
    <Exchange x={148} y={377} word="decision" name="x" anchor="end" /><Exchange x={202} y={377} word="loss" name="f" anchor="start" />
  </svg>
);

export default function PynolDiagram() {
  return (
    <figure>
      <div className="diagram" role="img" aria-label="The structure of PyNOL. The learner has four modules: base, online algorithms such as OGD; meta, which combines their decisions; schedule, which sets their step sizes and intervals; and specification, for surrogate losses and optimism. Together they make up algorithms such as Ader, Sword and AFLH. The environment has a domain, the feasible decisions, and a loss function, revealed in every round. In round t the learner gives a decision and the environment returns a loss.">
        <Along /><Upright />
      </div>
    </figure>
  );
}
