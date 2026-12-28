// The structure of PyNOL, redrawn from the figure in its documentation (public/research/SOURCES.md).
const learner = ["base", "meta", "schedule", "specification"], environment = ["domain", "loss function"];
const row = (i: number) => 14 + i * 25;
const apart = 18; // between the parts of the learner and those of the environment
const at = [...learner.map((_, i) => row(i)), ...environment.map((_, i) => row(learner.length + i) + apart)];
const middle = (from: number, to: number) => (at[from] + at[to]) / 2;
const [upper, lower] = [middle(0, 3), middle(4, 5)], root = (upper + lower) / 2;

// A hairline that leaves one name and bends into the next.
const branch = (x: number, y: number, to: number, end: number) => `M${x} ${y}C${(x + to) / 2} ${y} ${(x + to) / 2} ${end} ${to} ${end}`;

export default function PynolDiagram() {
  return (
    <figure className="diagram">
      <svg viewBox="0 0 374 172" role="img" aria-label="PyNOL consists of a learner, built from base, meta, schedule and specification modules, which together give algorithms such as Ader, Sword and AFLH, and an environment, built from a domain and a loss function.">
        <path d={[
          branch(59, root, 81, upper), branch(59, root, 81, lower),
          ...learner.map((_, i) => branch(144, upper, 200, at[i])),
          ...environment.map((_, i) => branch(181, lower, 200, at[4 + i])),
          `M295 ${at[0]}q9 0 9 9V${upper - 7}q0 7 7 7q-7 0 -7 7V${at[3] - 9}q0 9 -9 9`,
        ].join("")} />
        <g dominantBaseline="central">
          <text className="root" x="0" y={root}>PyNOL</text>
          <text className="branch" x="87" y={upper}>Learner</text>
          <text className="branch" x="87" y={lower}>Environment</text>
          {[...learner, ...environment].map((name, i) => <text key={name} x="206" y={at[i]}>{name}</text>)}
          {["Ader,", "Sword,", "AFLH …"].map((name, i) => <text key={name} className="built" x="318" y={upper + (i - 1) * 19}>{name}</text>)}
        </g>
      </svg>
    </figure>
  );
}
