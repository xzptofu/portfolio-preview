import { paperChartData } from "./paper-chart-data";

// Colours checked for colour-blind separation on the page's navy; the dashes carry the
// difference too, because the two lower curves nearly coincide.
const styles = [
  { color: "#7f8fe6", dash: "9 6" },
  { color: "#23a888", dash: undefined },
  { color: "#d08a2c", dash: "11 5 2 5" },
] as const;

export default function PaperChart() {
  const { width, height, xTicks, yTicks, series } = paperChartData;
  return (
    <figure>
      <div role="img" aria-label="Line chart of cumulative loss over 200 rounds in an abruptly changing environment. FTPL climbs to about 5,130. FTPL-A and FTPL-D+ nearly coincide and end at about 3,340.">
        <div className="legend">
          {series.map((item, i) => (
            <span key={item.name}>
              <svg width="32" height="12" viewBox="0 0 32 12"><line x1="1" y1="6" x2="31" y2="6" stroke={styles[i].color} strokeWidth="3" strokeDasharray={styles[i].dash} /></svg>
              {item.name}
            </span>
          ))}
        </div>
        <p className="unit">Cumulative loss (×10³)</p>
        <div className="plot">
          <svg viewBox={`0 0 ${width} ${height}`}>
            <g stroke="#33456c">
              {yTicks.map((tick) => <line key={tick.value} x1="0" x2={width} y1={tick.position} y2={tick.position} vectorEffect="non-scaling-stroke" />)}
            </g>
            {series.map((item, i) => <path key={`${item.name}-band`} d={item.band} fill={styles[i].color} fillOpacity=".18" />)}
            {series.map((item, i) => <path key={item.name} d={item.line} fill="none" stroke={styles[i].color} strokeWidth="2.4" strokeDasharray={styles[i].dash} strokeLinejoin="round" vectorEffect="non-scaling-stroke" />)}
          </svg>
          {yTicks.map((tick) => <span className="y" style={{ top: `${tick.position / height * 100}%` }} key={tick.value}>{tick.value}</span>)}
          {xTicks.map((tick) => <span className="x" style={{ left: `${tick.position / width * 100}%` }} key={tick.value}>{tick.value}</span>)}
        </div>
        <p className="axis">Round</p>
      </div>
      <figcaption>Meta-imitation learning where the letter to imitate changes every 50 rounds. After 200 rounds the cumulative loss is 5.13×10³ for FTPL and 3.34×10³ for each of the other two. Mean and standard deviation of five runs, from Figure 3(b) of the paper.</figcaption>
    </figure>
  );
}
