function Dimension({ x1, x2, y, label }) {
  return (
    <g className="blueprint-dimension">
      <path d={`M${x1} ${y - 8}v16M${x2} ${y - 8}v16M${x1} ${y}H${x2}`} />
      <path d={`m${x1} ${y} 5-2v4Zm${x2} ${y}-5-2v4Z`} fill="var(--blueprint-ink)" stroke="none" />
      <text x={(x1 + x2) / 2} y={y - 7} textAnchor="middle">{label}</text>
    </g>
  );
}

function Annotation({ x, y, number, title, note, dx = 105, dy = 45 }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <text className="blueprint-index">{number}</text>
      <text y="22" className="blueprint-title">{title}</text>
      <text y="37" className="blueprint-note">{note}</text>
      <path d={`M0 48h55l${dx - 55} ${dy}h12`} className="blueprint-leader" />
      <circle cx={dx + 12} cy={48 + dy} r="2" fill="var(--blueprint-ink)" stroke="none" />
    </g>
  );
}

export default function Blueprint() {
  return (
    <g className="logo-blueprint" aria-hidden="true">
      <defs>
        <pattern id="blueprint-grid" width="30.686" height="30.686" patternUnits="userSpaceOnUse">
          <path d="M30.686 0H0v30.686" fill="none" stroke="var(--blueprint-ink)" strokeWidth="0.45" opacity="0.13" />
        </pattern>
      </defs>
      <g transform="scale(0.0325859)" fill="none" stroke="var(--blueprint-ink)" strokeWidth="0.65">
        <rect width="1000" height="718" fill="url(#blueprint-grid)" stroke="none" />
        <g className="blueprint-construction">
          <path d="M0 180h255M185 0v232M275 0v328M548 0v283M0 274h1000M0 440h1000M419 395v230M766 0v625" />
          <path d="M0 0l185 180M185 0 0 180" />
          <circle cx="30.686" cy="30.686" r="30.686" />
          <circle cx="154.31" cy="149.7" r="30.686" />
        </g>
        <Dimension x1={0} x2={185} y={208} label="6.029 u" />
        <Dimension x1={275.52} x2={547.61} y={190} label="8.867 u" />
        <Dimension x1={0} x2={1000} y={588} label="32.586 u" />
        <path d="M0 556v45M1000 556v45" opacity="0.5" />

        <g transform="translate(70 74)" stroke="none" fill="var(--blueprint-ink)">
          <text fontSize="9" letterSpacing="1.2">DETAIL 01</text>
          <text y="20" fontSize="8" className="blueprint-note">R 1.000 u</text>
        </g>
        <Annotation x={320} y={56} number="01 /" title="Problem solving" note="Think → code → solve" dx={122} dy={24} />
        <Annotation x={806} y={85} number="02 /" title="Algorithms" note="Logic → efficiency" dx={98} dy={45} />
        <Annotation x={45} y={342} number="03 /" title="System design" note="Build for scale" dx={138} dy={44} />
        <Annotation x={464} y={350} number="04 /" title="Databases" note="Query → insight" dx={112} dy={43} />
        <Annotation x={806} y={375} number="05 /" title="AI coding" note="Build → test → verify" dx={100} dy={40} />

        <g className="blueprint-registration">
          {[{x:275,y:274},{x:548,y:274},{x:766,y:274},{x:419,y:440}].map(({x,y}) => (
            <g key={x} transform={`translate(${x} ${y})`}>
              <circle r="4" /><path d="M-9 0H9M0-9V9" />
            </g>
          ))}
        </g>
        <text x="15" y="560" className="blueprint-note">HACKERRANK / DEVELOPER SKILLS</text>
        <text x="985" y="560" textAnchor="end" className="blueprint-note">SKILLS BLUEPRINT · 01</text>
      </g>
    </g>
  );
}
