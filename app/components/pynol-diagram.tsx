// How PyNOL works, after its code: a loss goes to several base learners, a meta-algorithm combines
// them, and one decision goes back. The drawing lies along the page, or stands where it is narrow.
const Module = ({ x, y, width, name }: { x: number; y: number; width: number; name: string }) => (
  <g className="module"><rect x={x - width / 2} y={y - 17} width={width} height="34" rx="5" /><text x={x} y={y + 5}>{name}</text></g>
);
const Symbol = ({ x, y, name }: { x: number; y: number; name: string }) => <text className="symbol" x={x} y={y}>{name}<tspan dy="3">t</tspan></text>;

function Along() {
  const rows = [68, 110, 152];
  return (
    <svg viewBox="0 0 720 240">
      <rect className="group" x="1" y="82" width="158" height="56" rx="8" />
      <rect className="group" x="212" y="1" width="507" height="206" rx="8" />
      <rect className="group part-of" x="424" y="40" width="112" height="156" rx="7" />
      <path d="M159 110H232m-7 -5l7 5l-7 5M348 110H440M520 110H612m-7 -5l7 5l-7 5" />
      {[rows[0], rows[2]].map((y) => <path key={y} d={`M348 110C386 110 386 ${y} 424 ${y}H440M520 ${y}H536C574 ${y} 574 110 611 110`} />)}
      <path d="M655 127V222Q655 230 647 230H88Q80 230 80 222V139m-5 7l5 -7l5 7" />
      <Module x={290} y={110} width={116} name="specification" />
      {rows.map((y) => <Module key={y} x={480} y={y} width={80} name="base" />)}
      <Module x={655} y={110} width={86} name="meta" />
      <text className="term" x="80" y="106">Environment</text><text x="80" y="125">domain, loss function</text>
      <text className="term" x="258" y="27">Learner</text><text x="698" y="27" textAnchor="end">Ader, Sword, AFLH …</text>
      <text x="480" y="188">schedule</text>
      <Symbol x={186} y={101} name="f" /><Symbol x={671} y={225} name="x" />
    </svg>
  );
}

function Upright() {
  const columns = [66, 158, 250];
  return (
    <svg className="upright" viewBox="0 0 350 374">
      <rect className="group" x="79" y="1" width="158" height="56" rx="8" />
      <rect className="group" x="1" y="92" width="314" height="281" rx="8" />
      <rect className="group part-of" x="15" y="199" width="286" height="76" rx="7" />
      <path d="M158 57V130m-5 -7l5 7l5 -7M158 164V212M158 246V319m-5 -7l5 7l5 -7" />
      {[columns[0], columns[2]].map((x) => <path key={x} d={`M158 164C158 184 ${x} 178 ${x} 199V212M${x} 246V275C${x} 298 158 292 158 318`} />)}
      <path d="M198 337H330Q338 337 338 329V37Q338 29 330 29H238m7 -5l-7 5l7 5" />
      <Module x={158} y={147} width={116} name="specification" />
      {columns.map((x) => <Module key={x} x={x} y={229} width={74} name="base" />)}
      <Module x={158} y={337} width={80} name="meta" />
      <text className="term" x="158" y="25">Environment</text><text x="158" y="44">domain, loss function</text>
      <text className="term" x="16" y="116" textAnchor="start">Learner</text><text x="300" y="116" textAnchor="end">Ader, Sword, AFLH …</text>
      <text x="112" y="265">schedule</text>
      <Symbol x={174} y={80} name="f" /><Symbol x={258} y={328} name="x" />
    </svg>
  );
}

export default function PynolDiagram() {
  return (
    <figure>
      <div className="diagram" role="img" aria-label="The architecture of PyNOL. In every round t the environment, built from a domain and a loss function, gives the learner a loss. In the learner, the loss passes a specification, a schedule runs several base learners on it, and a meta-algorithm combines them into one decision, which goes back to the environment. Algorithms such as Ader, Sword and AFLH are built this way.">
        <Along /><Upright />
      </div>
    </figure>
  );
}
