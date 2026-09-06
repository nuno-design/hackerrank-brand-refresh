/* A quiet collection of expertise: neutral surfaces, precise typesetting,
   unframed studies, and small photographic moments with room around them. */
function Surface({ x, y, width, height, children }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect width={width} height={height} rx="8" fill="var(--collage-surface)" stroke="var(--collage-edge)" strokeWidth="0.6" />
      {children}
    </g>
  );
}

function Portrait({ x, y, file, width = 108, label }) {
  const height = width * 1.12;
  return (
    <g transform={`translate(${x} ${y})`}>
      <defs>
        <clipPath id={`collage-photo-${file}`}>
          <rect width={width} height={height} rx="7" />
        </clipPath>
      </defs>
      <image href={`/assets/photos/${file}.jpg`} width={width} height={height} preserveAspectRatio="xMidYMid slice" clipPath={`url(#collage-photo-${file})`} className="collage-portrait" />
      <text x="0" y={height + 16} className="collage-meta">{label}</text>
    </g>
  );
}

function Label({ x, y, children }) {
  const width = children.length * 4.4 + 22;
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect width={width} height="22" rx="11" fill="var(--collage-surface)" stroke="var(--collage-edge)" strokeWidth="0.6" />
      <text x={width / 2} y="14.5" textAnchor="middle" fontSize="8.5" fill="var(--collage-muted)">{children}</text>
    </g>
  );
}

function Score() {
  return (
    <g transform="translate(459 330)">
      {[0, 1, 2, 3, 4].map(i => <path key={i} d={`M0 ${i * 6}h181`} stroke="var(--collage-edge)" strokeWidth="0.8" />)}
      <text x="3" y="27" fontFamily="serif" fontSize="34">𝄞</text>
      {[{x:40,y:18},{x:66,y:12},{x:92,y:15},{x:120,y:6},{x:145,y:12},{x:171,y:18}].map((n,i) => (
        <g key={i}>
          <ellipse cx={n.x} cy={n.y} rx="3.7" ry="2.7" transform={`rotate(-20 ${n.x} ${n.y})`} />
          <path d={`M${n.x + 3} ${n.y}v-21`} fill="none" stroke="var(--collage-ink)" strokeWidth="1" />
        </g>
      ))}
      <path d="m43-3 26-6m54-6 25 6" stroke="var(--collage-ink)" strokeWidth="2" />
      <text x="0" y="48" className="collage-meta">Composition</text>
    </g>
  );
}

export default function EditorialCollage() {
  return (
    <g clipPath="url(#footer-professions-clip)" className="editorial-collage">
      <g transform="scale(0.0325859)" fill="var(--collage-ink)" stroke="none">
        <rect width="1000" height="720" fill="var(--collage-ground)" />
        <Portrait x={44} y={27} file="ruby" width={98} label="Biotech researcher" />

        <g transform="translate(327 50)">
          <text className="collage-meta">Mathematics</text>
          <text y="44" fontFamily="Georgia, serif" fontSize="30" fontStyle="italic">f(x) = ∫ g(t) dt</text>
          <path d="M0 63h162" stroke="var(--collage-edge)" strokeWidth="0.7" />
          <text y="89" fontFamily="Georgia, serif" fontSize="16" fill="var(--collage-muted)">∇f = (∂f/∂x, ∂f/∂y)</text>
        </g>

        <Portrait x={827} y={36} file="jared" width={118} label="Software engineer" />

        <Surface x={316} y={202} width={181} height={105}>
          <text x="17" y="22" className="collage-meta">Signals & patterns</text>
          <g transform="translate(18 38)" fill="none">
            <path d="M0 40h145M0 20h145" stroke="var(--collage-edge)" strokeWidth="0.5" />
            <path d="M0 29C12 29 12 3 24 3S36 55 48 55 60 3 72 3 84 55 96 55 108 3 120 3 132 29 145 29" stroke="var(--collage-ink)" strokeWidth="1.2" />
          </g>
        </Surface>

        <Surface x={771} y={249} width={187} height={124}>
          <text x="16" y="22" className="collage-meta">Software engineering</text>
          <g fontFamily="ui-monospace, monospace" fontSize="8.5">
            <text x="16" y="49">def explore(idea):</text>
            <text x="27" y="66" fill="var(--collage-muted)">draft = create(idea)</text>
            <text x="27" y="83" fill="var(--collage-muted)">draft = refine(draft)</text>
            <text x="27" y="100">return share(draft)</text>
          </g>
        </Surface>

        <Label x={268} y={347}>Researcher</Label>
        <Score />

        <g transform="translate(53 363)">
          <text className="collage-meta">Architecture</text>
          <g transform="translate(0 16)" fill="none" stroke="var(--collage-muted)" strokeWidth="0.8">
            <path d="m4 65 70-38 69 31-71 40Zm0 0v42l68 31 71-39V58M72 98v40m2-111v41l-70 39m70-39 69 31" />
            <path d="m17 70 57-31 56 26-58 32Zm0 0v27m13-22v28m13-22v28m14-22v28m27-15v27m13-34v27m13-34v27m13-35v27" opacity="0.5" />
            <path d="M0 147h148m-148-4v8m148-8v8" stroke="var(--collage-edge)" />
          </g>
        </g>

        <Portrait x={464} y={421} file="milton" width={102} label="Radiologist" />
        <Label x={611} y={410}>Linguist</Label>

        <g transform="translate(840 446)">
          <text className="collage-meta">Life sciences</text>
          <g transform="translate(0 13)" fill="none" stroke="var(--collage-muted)" strokeWidth="0.85">
            <path d="M47 134q-6-48 15-119M49 102Q3 91 5 48q37 7 44 54Zm5-29q44-2 47-42-35 3-47 42ZM47 120Q12 118 5 91q31-2 42 29Zm12-71Q36 31 51 9q17 12 8 40Z" />
            <path d="m9 55 35 40m14-29 36-29M11 97l30 17" opacity="0.5" />
          </g>
        </g>
        <Label x={56} y={560}>Designer</Label>
        <Label x={797} y={631}>Composer</Label>
      </g>
    </g>
  );
}
