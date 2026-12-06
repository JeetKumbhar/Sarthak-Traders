import { useLayoutEffect, useRef, useState } from 'react';

/** Shrinks fixed-width content (like an A4 sheet) to fit narrow screens, keeping the layout identical. Never enlarges. */
export default function FitToWidth({ designWidth = 794, children }) {
  const outer = useRef(null);
  const inner = useRef(null);
  const [scale, setScale] = useState(1);
  const [height, setHeight] = useState(null);

  useLayoutEffect(() => {
    const update = () => {
      const width = outer.current?.clientWidth ?? 0;
      const next = width > 0 ? Math.min(1, width / designWidth) : 1;
      setScale(next);
      setHeight(inner.current ? inner.current.offsetHeight * next : null);
    };
    update();
    if (typeof ResizeObserver === 'undefined') return undefined;
    const observer = new ResizeObserver(update);
    observer.observe(outer.current);
    observer.observe(inner.current);
    return () => observer.disconnect();
  }, [designWidth]);

  return (
    <div ref={outer} className="fit" style={height ? { height } : undefined}>
      <div ref={inner} className="fit__inner" style={{ width: designWidth, transform: `scale(${scale})`, transformOrigin: 'top left' }}>
        {children}
      </div>
    </div>
  );
}
