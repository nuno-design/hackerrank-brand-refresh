import { useLayoutEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { CustomEase } from 'gsap/CustomEase';

gsap.registerPlugin(CustomEase);
const previewEase = CustomEase.create('chakraPreview', '.22,1,.36,1');
const previewFade = CustomEase.create('chakraPreviewFade', '.25,.1,.25,1');
import { ArrowRight, Check, FileText, UserRound, Flag, Layers } from 'lucide-react';
import './ChakraFeatures.css';

const rubrics = [
  { name: 'Problem solving', question: 'How did you identify the bottleneck?', evidence: '“I traced the slow requests, isolated the database calls, and tested a cache.”' },
  { name: 'Ownership', question: 'What did you personally take responsibility for?', evidence: '“I led the rollout and stayed on call to monitor the impact.”' },
  { name: 'Communication', question: 'How did you bring the team along?', evidence: '“I shared the trade-offs, invited feedback, and documented the decision.”' },
];
const plans = {
  'AI Engineer': ['Model evaluation', 'System design', 'Production reliability'],
  'Product Manager': ['Product judgment', 'Prioritization', 'Stakeholder alignment'],
  'Sales Representative': ['Discovery', 'Objection handling', 'Closing strategy'],
};

export default function ChakraFeatures() {
  const [away, setAway] = useState(false);
  const [rubric, setRubric] = useState(0);
  const [previewPlan, setPreviewPlan] = useState(false);
  const rolesRef = useRef(null);
  const signalRef = useRef(null);
  useLayoutEffect(() => {
    const select = gsap.utils.selector(signalRef.current);
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const duration = reduced ? 0 : .24;
    const animate = (selector, values) => gsap.to(select(selector), {
      duration, ease: previewEase, overwrite: 'auto', ...values,
    });
    // Exit starts from the current frame with no delay, even mid-entry.
    const tweens = [
      animate('.chakra-tab-indicator', { xPercent: away ? 100 : 0 }),
      animate('.chakra-wave', { scaleY: 1, opacity: away ? .35 : 1 }),
      animate('.chakra-preview-interview', { xPercent: 0, opacity: away ? 0 : 1 }),
      animate('.chakra-preview-new-tab', { xPercent: 0, opacity: away ? 1 : 0 }),
      animate('.chakra-floating-note', {
        y: away ? 0 : 18,
        duration: reduced ? 0 : away ? .6 : .45,
        delay: away && !reduced ? .24 : 0,
      }),
      animate('.chakra-floating-note', {
        autoAlpha: away ? 1 : 0, ease: previewFade,
        duration: reduced ? 0 : away ? .42 : .25,
        delay: away && !reduced ? .24 : 0,
      }),
    ];
    return () => tweens.forEach(tween => tween.kill());
  }, [away]);

  useLayoutEffect(() => {
    const visual = rolesRef.current;
    const track = visual.querySelector('.chakra-role-track');
    const motion = gsap.matchMedia();
    motion.add('(prefers-reduced-motion: no-preference)', () => {
      const loop = gsap.to(track, { yPercent: -50, duration: 6, repeat: -1, ease: 'none', paused: true });
      loop.timeScale(0);
      let hovered = false, focused = false, speedTween;
      const update = () => {
        const active = hovered || focused;
        speedTween?.kill();
        if (active) loop.resume();
        speedTween = gsap.to(loop, {
          timeScale: active ? 1 : 0,
          duration: active ? .45 : .85,
          ease: 'power2.out',
          onComplete: () => { if (!active) loop.pause(); },
        });
      };
      const enter = event => { if (event.pointerType !== 'touch') { hovered = true; update(); } };
      const leave = () => { hovered = false; update(); };
      const focus = () => { focused = true; update(); };
      const blur = event => { if (!visual.contains(event.relatedTarget)) { focused = false; update(); } };
      visual.addEventListener('pointerenter', enter);
      visual.addEventListener('pointerleave', leave);
      visual.addEventListener('focusin', focus);
      visual.addEventListener('focusout', blur);
      return () => {
        speedTween?.kill();
        visual.removeEventListener('pointerenter', enter);
        visual.removeEventListener('pointerleave', leave);
        visual.removeEventListener('focusin', focus);
        visual.removeEventListener('focusout', blur);
      };
    });
    return () => motion.revert();
  }, []);
  return <section className="chakra-benefits" aria-labelledby="chakra-benefits-title">
    <header className="chakra-benefits-heading">
      <div><p className="eyebrow">Built for your hiring team</p><h2 id="chakra-benefits-title">Every conversation.<br />More confidence.</h2></div>
      <p>Stay focused on the person. Chakra keeps interviews on track, brings integrity signals into view, and gets your team started in minutes.</p>
    </header>
    <div className="chakra-benefits-grid" data-ui-sound="off">
      <article className="chakra-benefit">
        <div ref={signalRef} className="chakra-mini chakra-signal-visual" data-switched={away}
          onPointerEnter={event => { if (event.pointerType !== 'touch') setAway(true); }}
          onPointerLeave={() => setAway(false)}
          onFocus={() => setAway(true)} onBlur={() => setAway(false)}>
          <button className="chakra-window chakra-call-window" type="button" aria-label="Preview tab-switch detection" aria-pressed={away} onClick={() => setAway(true)}>
            <div className="chakra-window-bar">
              <span className="chakra-window-dots"><i /><i /><i /></span>
              <span className="chakra-preview-tabs" aria-hidden="true">
                <span className="chakra-tab-indicator" />
                <span className="chakra-preview-tab" data-active={!away}>Interview</span>
                <span className="chakra-preview-tab" data-active={away}>New tab</span>
              </span>
              <span className="chakra-recording" />
            </div>
            <div className="chakra-preview-pages" aria-hidden="true">
              <div className="chakra-preview-interview">
                <div className="chakra-call-orb"><UserRound size={26} strokeWidth={1.3} /></div>
                <div className="chakra-wave">{[9,16,12,26,38,22,13,30,44,28,17,11,24,36,18,10].map((height, i) => <span key={i} style={{height:height / 2}} />)}</div>
              </div>
              <div className="chakra-preview-new-tab">
                <span className="chakra-preview-search">Search the web<span>↗</span></span>
                <div className="chakra-preview-shortcuts"><i /><i /><i /></div>
              </div>
            </div>
          </button>
          <div className="chakra-floating-note" aria-hidden={!away}><Flag size={15} /><span>Tab switch detected<small>Added to the report</small></span><span className="chakra-note-dot" /></div>
        </div>
        <h3>Integrity built in</h3>
        <p>Spot suspicious activity and review the context, with integrity signals alongside every evaluation.</p>
      </article>
      <article className="chakra-benefit">
        <div className="chakra-mini chakra-evidence-visual">
          <button type="button" className="chakra-window chakra-evidence-sheet" onClick={() => setRubric((rubric + 1) % rubrics.length)} aria-label={`Explore next criterion, currently ${rubrics[rubric].name}`}>
            <div className="chakra-sheet-header"><FileText size={15} /><span>Interview report</span></div>
            <div className="chakra-document-lines" aria-hidden="true"><i /><i /><i /></div>
            <div className="chakra-highlight" aria-live="polite"><span>{rubrics[rubric].name}</span><Check size={13} /></div>
            <div className="chakra-document-lines chakra-lines-short" aria-hidden="true"><i /><i /></div>
          </button>
          <div className="chakra-floating-note chakra-evidence-note"><span className="chakra-quote-mark">“</span><span>{['Traced the bottleneck to database calls.', 'Led the rollout and monitored impact.', 'Shared trade-offs with the team.'][rubric]}<small>From the transcript · 01:42</small></span></div>
        </div>
        <h3>Consistent by design</h3>
        <p>Keep every conversation anchored to your rubric, with evidence your team can trace and compare.</p>
      </article>
      <article className="chakra-benefit">
        <div className="chakra-mini chakra-setup-visual" data-building={previewPlan} tabIndex={0} aria-label="Preview an interview plan for AI Engineer" onClick={() => setPreviewPlan(value => !value)}
          onPointerEnter={event => { if (event.pointerType !== 'touch') setPreviewPlan(true); }}
          onPointerLeave={() => setPreviewPlan(false)}
          onFocus={() => setPreviewPlan(true)}
          onBlur={() => setPreviewPlan(false)}>
          <div className="chakra-window chakra-plan-sheet">
            <div className="chakra-sheet-header"><Layers size={15} /><span>Interview plan</span></div>
            <div className="chakra-role-select chakra-plan-role">AI Engineer</div>
            <ol className="chakra-plan-outline" aria-live="polite">{plans['AI Engineer'].map((topic, index) => <li key={topic} style={{ '--step': index }}><span className="chakra-plan-check"><Check size={10} /></span>{topic}</li>)}</ol>
            <div className="chakra-plan-ready"><span className="chakra-note-dot" />Ready to interview<ArrowRight size={12} /></div>
          </div>
        </div>
        <h3>Get started quickly</h3>
        <p>Go from role requirements to a focused interview plan in minutes. Adjust it to the way you hire.</p>
      </article>
      <article className="chakra-benefit">
        <div ref={rolesRef} className="chakra-mini chakra-roles-visual" aria-label="Example roles across teams">
          <div className="chakra-role-stack" tabIndex={0} aria-label="Example roles. Hover or focus to scroll through roles.">
            <div className="chakra-role-track">
              {[0, 1].map(copy => <div className="chakra-role-group" key={copy} aria-hidden={copy === 1 ? true : undefined}>
                {[['PM', 'Product Manager', 'Product'], ['BE', 'Backend Developer', 'Engineering'], ['SR', 'Sales Representative', 'Sales']].map(([initials, name, team]) => <div className="chakra-window chakra-stacked-role" key={initials}><span className="chakra-role-monogram">{initials}</span><span>{name}<small>{team}</small></span><ArrowRight size={12} /></div>)}
              </div>)}
            </div>
          </div>
        </div>
        <h3>Built for next-gen roles</h3>
        <p>From Sales and Support to Product and Engineering, configure interviews that match how your teams actually work today.</p>
      </article>
    </div>
  </section>;
}
