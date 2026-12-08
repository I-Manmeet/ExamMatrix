/* =========================================================
   <Reveal> — fades its content in as it scrolls into view,
   and out again when it leaves (port of index.js's observer)
   <Reveal delay={80}><div>card</div></Reveal>
========================================================= */

import { useEffect, useRef, useState } from "react";

export default function Reveal({ children, delay = 0, className = "" }) {
  const ref = useRef(null);
  const [shown, setShown] = useState(false);

  useEffect(function () {
    if (!("IntersectionObserver" in window)) { setShown(true); return; }

    let observer = new IntersectionObserver(function (entries) {
      setShown(entries[0].isIntersecting);
    }, { threshold: 0.12 });

    observer.observe(ref.current);
    return function () { observer.disconnect(); };   // stop watching when the page closes
  }, []);

  return (
    <div
      ref={ref}
      style={{ transitionDelay: delay + "ms" }}
      className={
        "transition duration-700 ease-out motion-reduce:transition-none " +
        (shown ? "translate-y-0 opacity-100 " : "translate-y-7 opacity-0 motion-reduce:translate-y-0 motion-reduce:opacity-100 ") +
        className
      }
    >
      {children}
    </div>
  );
}
