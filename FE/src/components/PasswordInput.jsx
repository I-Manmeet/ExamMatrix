/* password field with the 👁 show/hide button (port of js/pw-toggle.js)
   <PasswordInput id="password" value={pw} onChange={e => setPw(e.target.value)} /> */

import { forwardRef, useState } from "react";
import { inputClass } from "../utils/ui";

const PasswordInput = forwardRef(function PasswordInput(props, ref) {
  const [show, setShow] = useState(false);

  return (
    <div className="relative flex items-center">
      <input {...props} ref={ref} type={show ? "text" : "password"} className={inputClass + " pr-11"} />
      <button
        type="button"
        className="absolute right-2.5 cursor-pointer p-1 text-[15px] opacity-55 transition hover:opacity-90"
        aria-label={show ? "Hide password" : "Show password"}
        title="Toggle visibility"
        onClick={function () { setShow(!show); }}
      >
        {show ? "🙈" : "👁"}
      </button>
    </div>
  );
});

export default PasswordInput;
