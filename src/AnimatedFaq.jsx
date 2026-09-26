import { useEffect, useRef } from 'react';
import gsap from 'gsap';

export default function AnimatedFaq({ question, answer }) {
  const details = useRef(null);
  const content = useRef(null);
  const inner = useRef(null);
  const expanded = useRef(false);
  const tween = useRef(null);
  useEffect(() => () => tween.current?.kill(), []);
  function toggle(event) {
    event.preventDefault();
    const node = details.current;
    const body = content.current;
    expanded.current = !expanded.current;
    const open = expanded.current;
    tween.current?.kill();
    const height = node.open ? body.getBoundingClientRect().height : 0;
    node.open = true;
    node.dataset.expanded = String(open);
    gsap.set(body, { height, overflow: 'hidden' });
    tween.current = gsap.to(body, {
      height: open ? inner.current.getBoundingClientRect().height : 0,
      opacity: open ? 1 : 0,
      duration: matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : .42,
      ease: 'power2.inOut',
      onComplete: () => {
        node.open = open;
        gsap.set(body, { height: open ? 'auto' : 0, overflow: open ? 'visible' : 'hidden' });
      },
    });
  }
  return <details ref={details} data-expanded="false">
    <summary onClick={toggle}>{question}<span aria-hidden="true">+</span></summary>
    <div ref={content} className="faq-answer"><div ref={inner}><p>{answer}</p></div></div>
  </details>;
}
