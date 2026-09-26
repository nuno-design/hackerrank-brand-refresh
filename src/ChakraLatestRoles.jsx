import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight } from 'lucide-react';

export default function ChakraLatestRoles({ roles, allRolesHref, ready }) {
  const [page, setPage] = useState(0);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [visible, setVisible] = useState(false);
  const [hidden, setHidden] = useState(() => document.hidden);
  const sectionRef = useRef(null);
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting));
    observer.observe(sectionRef.current);
    const visibility = () => setHidden(document.hidden);
    document.addEventListener('visibilitychange', visibility);
    return () => { observer.disconnect(); document.removeEventListener('visibilitychange', visibility); };
  }, []);
  const paused = hovered || focused || !visible || hidden || !ready;
  // Reuse the available interview destinations across three rotating views.
  const displayedRoles = Array.from({ length: Math.min(3, roles.length) }, (_, index) => roles[(page * 3 + index) % roles.length]);
  return <div ref={sectionRef} className="chakra-latest-roles" aria-labelledby="chakra-latest-roles-title"
    onPointerEnter={event => { if (event.pointerType !== 'touch') setHovered(true); }} onPointerLeave={() => setHovered(false)}
    onFocus={() => setFocused(true)} onBlur={event => { if (!event.currentTarget.contains(event.relatedTarget)) setFocused(false); }}>
    <div className="chakra-latest-roles-heading">
      <h2 id="chakra-latest-roles-title">Latest roles</h2>
      <div className={`carousel-dots chakra-role-pagination${paused ? ' is-paused' : ''}`} role="group" aria-label="Latest role pages">
        {[0, 1, 2].map(index => <button key={index} type="button" aria-label={`Show role page ${index + 1}`} aria-pressed={page === index}
          aria-controls="chakra-latest-role-list" className={page === index ? 'is-current' : undefined} onClick={() => setPage(index)}
          onAnimationEnd={event => { if (event.animationName === 'dot-fill' && page === index && !paused) setPage(current => (current + 1) % 3); }} />)}
      </div>
    </div>
    <ul className="chakra-hero-role-list" id="chakra-latest-role-list" aria-live={focused ? 'polite' : 'off'} aria-atomic="true">
      {displayedRoles.map(([title, team, action, href], index) => <li key={`${page}-${title}`} style={{ '--role-index': index }}>
        <a href={href} target="_blank" rel="noreferrer"><span><strong>{title}</strong><small>{team}</small></span><span className="chakra-role-action">{action}<ArrowUpRight size={13} /></span></a>
      </li>)}
    </ul>
    <a className="chakra-all-roles" href={allRolesHref}>View all roles <ArrowUpRight size={14} /></a>
  </div>;
}
