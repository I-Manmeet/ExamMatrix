/* =========================================================
   useCooldown — disable a button for a while after it's used
   const [coolingDown, startCooldown] = useCooldown(60000);
   The timer is cleared if the page is left early.
========================================================= */

import { useEffect, useRef, useState } from "react";

export default function useCooldown(ms) {
  const [coolingDown, setCoolingDown] = useState(false);
  const timer = useRef(null);

  useEffect(function () {
    return function () { clearTimeout(timer.current); };
  }, []);

  function start() {
    setCoolingDown(true);
    clearTimeout(timer.current);
    timer.current = setTimeout(function () { setCoolingDown(false); }, ms);
  }

  return [coolingDown, start];
}
