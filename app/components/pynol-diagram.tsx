// How PyNOL works, drawn from its code: a schedule runs several base learners, a meta-algorithm
// combines them into one decision, and a specification sets what both of them are shown.
export default function PynolDiagram() {
  return (
    <figure>
      <div className="diagram" role="img" aria-label="The architecture of PyNOL. In every round t the learner sends a decision to the environment and receives a loss. The environment is built from a domain and a loss function. In the learner, a schedule runs several base learners, a meta-algorithm combines them, and a specification sets up both. Together they give algorithms such as Ader, Sword and AFLH.">
        <div className="environment">
          <b>Environment</b>
          <span>domain</span>
          <span>loss function</span>
        </div>
        <div className="round">
          <div>loss <i>f<sub>t</sub></i></div>
          <div>decision <i>x<sub>t</sub></i></div>
        </div>
        <div className="learner">
          <b>Learner<small>Ader, Sword, AFLH …</small></b>
          <div className="schedule"><div>schedule</div><span>base</span><span>base</span><span>base</span></div>
          <div className="onward" />
          <span className="meta">meta</span>
          <span>specification</span>
        </div>
      </div>
    </figure>
  );
}
