import type { ReactNode } from "react";

// PyNOL by its parts: the learner's four modules, the same four put together as one algorithm, and the
// environment it plays against. Base learners fill the schedule, meta merges them into the decision,
// and the specification shapes the loss that comes back.
const rows = [[-55, -19], [-22, 0], [11, 19]];
const Bars = () => rows.map(([x, y], i) => <rect key={y} className={`bar shade-${i}`} x={x} y={y - 5.5} width={55 - x} height="11" rx="3" />);
const Slots = () => <><path className="thin" d="M-60 35H60m-5 -4l5 4l-5 4" />{rows.map(([x, y]) => <rect key={y} className="slot" x={x - 2.5} y={y - 8} width={60 - x} height="16" rx="5" />)}</>;
const Merge = () => <g className="merge"><path strokeWidth="1.8" d="M0 -19C22 -19 20 0 44 0" /><path strokeWidth="5" d="M0 0H44" /><path strokeWidth="3" d="M0 19C22 19 20 0 44 0" /><circle cx="46" r="8.5" /></g>;
const Lens = () => <g className="lens"><circle r="17" /><path d="M-9.5 -8C-5 11 5 11 9.5 -8" /><path className="cut" d="M-6 10.5L13 -4" /></g>;
const Domain = () => <g className="domain"><path d="M-24 5L-16 -15L9 -18L25 -3L16 16L-11 18Z" /><circle cx="3" r="3.4" /></g>;
const Loss = () => <g className="losses"><path className="shade-2" d="M-34 -11C-28 17 -13 17 -7 -11" /><path className="shade-1" d="M-19 -15C-11 22 6 22 14 -15" /><path d="M0 -18C9 24 25 24 34 -18" /></g>;

const At = ({ x, y, k = 1, children }: { x: number; y: number; k?: number; children: ReactNode }) => <g transform={`translate(${x} ${y}) scale(${k})`}>{children}</g>;
const Symbol = ({ x, y, name }: { x: number; y: number; name: string }) => <text className="symbol" x={x} y={y}>{name}<tspan dy="3">t</tspan></text>;
const parts: [string, ReactNode][] = [["base", <Bars key="b" />], ["schedule", <At key="s" x={0} y={-6}><Slots /></At>], ["meta", <At key="m" x={-22} y={0}><Merge /></At>], ["specification", <Lens key="l" />]];
const Assembly = ({ x, y }: { x: number; y: number }) => <At x={x} y={y} k={1.15}><Slots /><Bars /><At x={60} y={0}><Merge /></At><text className="symbol time" x="70" y="39">t</text></At>;

const Along = () => (
  <svg viewBox="0 0 720 224">
    <text className="title" x="0" y="17">Learner</text>
    {parts.map(([name, part], i) => <g key={name}><text className="module" x="0" y={57 + i * 51}>{name}</text><At x={150} y={52 + i * 51} k={i < 2 ? 0.62 : 0.82}>{part}</At></g>)}
    <path className="thin" d="M200 32q8 0 8 8V116q0 8 8 8q-8 0 -8 8V214q0 8 -8 8" />
    <rect className="algorithm" x="230" y="1" width="296" height="222" rx="10" />
    <text className="title" x="378" y="28" textAnchor="middle">Ader, Sword, AFLH …</text>
    <path className="way" d="M596 184H256Q248 184 248 176V96Q248 88 256 88H272m-6 -5l6 5l-6 5" />
    <Assembly x={342} y={88} />
    <path className="way strong" d="M464 88H589m-7 -6l7 6l-7 6" />
    <At x={342} y={184}><Lens /></At>
    <rect className="environment" x="596" y="1" width="124" height="222" rx="10" />
    <text className="title" x="658" y="28" textAnchor="middle">Environment</text>
    <At x={658} y={78}><Domain /></At><text className="module" x="658" y="116" textAnchor="middle">domain</text>
    <At x={658} y={168}><Loss /></At><text className="module" x="658" y="205" textAnchor="middle">loss function</text>
    <Symbol x={560} y={76} name="x" /><Symbol x={560} y={173} name="f" />
  </svg>
);

const Upright = () => (
  <svg className="upright" viewBox="0 0 350 580">
    <text className="title" x="0" y="17">Learner</text>
    {parts.map(([name, part], i) => { const x = i % 2 ? 262 : 88, y = i < 2 ? 54 : 136; return <g key={name}><At x={x} y={y} k={i < 2 ? 0.74 : 0.95}>{part}</At><text className="module" x={x} y={y + 40} textAnchor="middle">{name}</text></g>; })}
    <path className="thin" d="M16 190q0 8 8 8H167q8 0 8 8q0 -8 8 -8H326q8 0 8 -8" />
    <rect className="algorithm" x="1" y="220" width="348" height="184" rx="10" />
    <text className="title" x="175" y="246" textAnchor="middle">Ader, Sword, AFLH …</text>
    <path className="way" d="M88 466V360Q88 352 80 352H36Q28 352 28 344V306Q28 298 36 298H54m-6 -5l6 5l-6 5" />
    <Assembly x={126} y={298} />
    <path className="way strong" d="M248 298H268Q276 298 276 306V459m-6 -7l6 7l6 -7" />
    <At x={88} y={379}><Lens /></At>
    <rect className="environment" x="1" y="466" width="348" height="113" rx="10" />
    <text className="title" x="175" y="490" textAnchor="middle">Environment</text>
    <At x={88} y={526}><Loss /></At><text className="module" x="88" y="566" textAnchor="middle">loss function</text>
    <At x={276} y={526}><Domain /></At><text className="module" x="276" y="566" textAnchor="middle">domain</text>
    <Symbol x={106} y={441} name="f" /><Symbol x={295} y={441} name="x" />
  </svg>
);

export default function PynolDiagram() {
  return (
    <figure>
      <div className="diagram" role="img" aria-label="The structure of PyNOL. The learner has four modules: base, meta, schedule and specification. Put together they make up algorithms such as Ader, Sword and AFLH: base learners fill the schedule, meta merges them into one decision, and the specification shapes the loss that comes back. The environment has a domain, which takes the decision, and a loss function, which returns the loss.">
        <Along /><Upright />
      </div>
    </figure>
  );
}
