// How PyNOL works, after structure.png in its documentation: base learners run over the stretches of time
// that the schedule gives them, meta combines them into one decision, and the specification shapes both.
// The stretches are the package's own cover: lengths 1, 2 and 4, each starting at a multiple of its length.
type Layout = {
  name: string; view: string; row: number; tall: number; top: number;
  base: number; box: [number, number]; slot: number; gap: number; pad: number;
  meta: number; radius: number; end: number; bar: number; line: number; head: number; round: number;
};
// `end` is where the arrow to the decision stops; without room beside meta (0), it goes up instead.

const wide: Layout = { name: "along", view: "0 0 720 262", top: 48, row: 44, tall: 34, base: 56, box: [110, 356], slot: 46, gap: 5, pad: 19.5, meta: 572, radius: 34, end: 650, bar: 34, line: 1, head: 1, round: 14 };
const narrow: Layout = { name: "upright", view: "0 0 333 226", top: 42, row: 36, tall: 28, base: 28, box: [50, 196], slot: 26.4, gap: 3.5, pad: 7.3, meta: 306, radius: 26, end: 0, bar: 30, line: .75, head: .72, round: 11 };

const learners = [
  { tone: "tone-a", length: 1, weight: 3, lands: -.34 },
  { tone: "tone-b", length: 2, weight: 7, lands: 0 },
  { tone: "tone-c", length: 4, weight: 4.5, lands: .34 },
];

function Process({ name, view, top, row, tall, base, box: [left, width], slot, gap, pad, meta, radius, end, bar, line, head, round }: Layout) {
  const right = left + width, centre = (y: number) => top + y * row + tall / 2, middle = centre(1);
  const axis = centre(2) + tall / 2 + 17 * (tall / 34), floor = axis + 13 * (tall / 34), spec = floor + 26 * (tall / 34), start = left + pad;
  const tip = (x: number, y: number) => `M${x} ${y}l${-13 * head} ${-7 * head}v${14 * head}z`;
  const arrow = (x: number, y: number) => `M${x} ${y}l${-5.5 * head} ${10 * head}h${11 * head}z`;
  return (
    <svg className={name} viewBox={view}>
      <rect className="plan" x={left} y="1" width={width} height={floor - 1} rx={round} />
      <text x={base / 2} y={top - 18 * (tall / 34)}>base</text>
      <text className="heading" x={left + width / 2} y={top - 18 * (tall / 34)}>schedule</text>
      {learners.map(({ tone, length, weight, lands }, i) => {
        const y = centre(i), half = (right + meta - radius) / 2;
        return (
          <g key={tone} className={tone}>
            <rect x="0" y={y - tall / 2} width={base} height={tall} rx="5" />
            <path className="stream" strokeWidth={4 * line} d={`M${base} ${y}H${left - 6 - 12 * head}`} /><path d={tip(left - 5, y)} />
            {Array.from({ length: Math.floor(8 / length) - 1 }, (_, n) => (
              <rect key={n} x={start + ((n + 1) * length - 1) * slot} y={y - tall / 2} width={length * slot - gap} height={tall} rx="5" />
            ))}
            <path className="stream" strokeWidth={weight * line} d={`M${right} ${y}C${half} ${y} ${half} ${middle + lands * radius} ${meta - radius * .9} ${middle + lands * radius}`} />
          </g>
        );
      })}
      <path className="axle" d={`M${start} ${axis}H${start + 7 * slot - gap - 6}`} /><path className="axle-tip" d={`M${start + 7 * slot - gap} ${axis}l-8 -3.6v7.2z`} />
      <text className="since" x={start} y={axis - 7 * (tall / 34)}>time</text>
      <circle className="hub" cx={meta} cy={middle} r={radius} /><text className="inside" x={meta} y={middle} dy=".32em">meta</text>
      {end
        ? <><path className="outcome" strokeWidth={3.6 * line} d={`M${meta + radius} ${middle}H${end - 12 * head}`} /><path className="hub" d={tip(end, middle)} /><text className="answer" x={end + 7} y={middle} dy=".32em">decision</text></>
        : <><path className="outcome" strokeWidth={3.6 * line} d={`M${meta} ${middle - radius}V${top}`} /><path className="hub" d={arrow(meta, top - 6)} /><text x={meta} y={top - 18 * (tall / 34)}>decision</text></>}
      <rect className="shape" x={left} y={spec} width={meta + radius - left} height={bar} rx="6" /><text className="shape-name" x={(left + meta + radius) / 2} y={spec + bar / 2} dy=".32em">specification</text>
      {[[left + width / 2, floor + 3], [meta, middle + radius + 4]].map(([x, y]) => (
        <g key={x} className="shapes"><path className="stream" strokeWidth={1.8 * line} d={`M${x} ${spec}V${y + 9 * head}`} /><path d={arrow(x, y)} /></g>
      ))}
    </svg>
  );
}

export default function PynolDiagram() {
  return (
    <figure>
      <div className="diagram" role="img" aria-label="How PyNOL works. Several base learners run side by side. The schedule sets the stretches of time each of them works on, some short and some long. Meta combines what they propose, by weight, into one decision. The specification shapes both the base learners and meta.">
        <Process {...wide} /><Process {...narrow} />
      </div>
    </figure>
  );
}
