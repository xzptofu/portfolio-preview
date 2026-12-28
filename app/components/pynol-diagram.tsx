// PyNOL's own structure diagram (PyNOL_structure.png in its repository), redrawn: the same tree and the
// same words. On a narrow page the columns move together and the root stands on end.
type Column = { x: number; width: number };
type Layout = { name: string; view: string; root: Column; parts: Column; modules: Column; brace: number; words: string[]; row: number; tall: number; low: number };

const learner = ["base", "meta", "schedule", "specification"], environment = ["domain", "loss function"];
const wide: Layout = { name: "along", view: "0 0 660 290", root: { x: 0, width: 112 }, parts: { x: 176, width: 130 }, modules: { x: 368, width: 142 }, brace: 520, words: ["Ader, Sword,", "AFLH …"], row: 46, low: 34, tall: 48 };
const narrow: Layout = { name: "upright", view: "0 0 344 274", root: { x: 0, width: 28 }, parts: { x: 43, width: 99 }, modules: { x: 158, width: 104 }, brace: 267, words: ["Ader,", "Sword,", "AFLH …"], row: 43, low: 32, tall: 42 };

function Tree({ name, view, root, parts, modules, brace, words, row, low, tall }: Layout) {
  const top = low / 2 + 1, rows = [...learner.map((_, i) => top + i * row), ...environment.map((_, i) => top + (i + 4) * row + 16)];
  const centres = [(rows[0] + rows[3]) / 2, (rows[4] + rows[5]) / 2], middle = (centres[0] + centres[1]) / 2, onEnd = root.width < tall;
  const box = (kind: string, text: string, { x, width }: Column, y: number, height: number) => (
    <g key={text} className={kind}><rect x={x} y={y - height / 2} width={width} height={height} rx="7" /><text x={x + width / 2} y={y} dy=".33em">{text}</text></g>
  );
  const link = (from: Column, a: number, to: Column, b: number) => { const x = from.x + from.width, half = (x + to.x) / 2; return <path key={b} d={`M${x} ${a}C${half} ${a} ${half} ${b} ${to.x} ${b}`} />; };
  return (
    <svg className={name} viewBox={view}>
      {centres.map((y) => link(root, middle, parts, y))}
      {rows.map((y, i) => link(parts, centres[i < 4 ? 0 : 1], modules, y))}
      <path d={`M${brace} ${rows[0] - low / 2}q8 0 8 8V${centres[0] - 8}q0 8 8 8q-8 0 -8 8V${rows[3] + low / 2 - 8}q0 8 -8 8`} />
      {onEnd
        ? <g className="large"><rect x={root.x} y={middle - 46} width={root.width} height="92" rx="7" /><text transform={`translate(${root.width / 2} ${middle}) rotate(-90)`} dy=".33em">PyNOL</text></g>
        : box("large", "PyNOL", root, middle, tall)}
      {["Learner", "Environment"].map((text, i) => box("large", text, parts, centres[i], tall))}
      {[...learner, ...environment].map((text, i) => box("module", text, modules, rows[i], low))}
      {words.map((text, i) => <text key={text} className="made" x={brace + (onEnd ? 21 : 28)} y={centres[0] + (i - (words.length - 1) / 2) * 23} dy=".33em">{text}</text>)}
    </svg>
  );
}

export default function PynolDiagram() {
  return (
    <figure>
      <div className="diagram" role="img" aria-label="The structure of PyNOL. It has a learner and an environment. The learner is made of base, meta, schedule and specification, which together make up algorithms such as Ader, Sword and AFLH. The environment is made of a domain and a loss function.">
        <Tree {...wide} /><Tree {...narrow} />
      </div>
    </figure>
  );
}
