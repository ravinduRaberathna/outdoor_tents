import { useEffect, useRef, useState } from 'react';

const DIRECTION_HIDDEN = {
  up: 'opacity-0 translate-y-8',
  down: 'opacity-0 -translate-y-8',
  left: 'opacity-0 translate-x-8',
  right: 'opacity-0 -translate-x-8',
  scale: 'opacity-0 scale-95',
  none: 'opacity-0',
};

const DIRECTION_VISIBLE = 'opacity-100 translate-x-0 translate-y-0 scale-100';

/**
 * Smooth scroll-reveal animation wrapper powered by IntersectionObserver.
 */
export default function Reveal({
  children,
  direction = 'up',
  delay = 0,
  duration = 650,
  className = '',
}) {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    if (typeof IntersectionObserver === 'undefined') {
      setVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setVisible(true);
            observer.unobserve(el);
          }
        }
      },
      { threshold: 0.08, rootMargin: '0px 0px -30px 0px' }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const hiddenClass = DIRECTION_HIDDEN[direction] || DIRECTION_HIDDEN.up;

  return (
    <div
      ref={ref}
      style={{
        transitionDuration: `${duration}ms`,
        transitionDelay: `${delay}ms`,
        transitionTimingFunction: 'cubic-bezier(0.22, 1, 0.36, 1)',
      }}
      className={`transition-all will-change-transform ${
        visible ? DIRECTION_VISIBLE : hiddenClass
      } ${className}`}
    >
      {children}
    </div>
  );
}
