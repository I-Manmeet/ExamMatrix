/* password field with the 👁 show/hide button (port of js/pw-toggle.js)
   <PasswordInput id="password" value={pw} onChange={e => setPw(e.target.value)} /> */

import { forwardRef, useState } from "react";

const PasswordInput = forwardRef(function PasswordInput(props, ref) {
  const [show, setShow] = useState(false);

  return (
    <div className="pwWrap">
      <input {...props} ref={ref} type={show ? "text" : "password"} />
      <button
        type="button"
        className="pwToggle"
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
