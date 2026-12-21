// Runs before the page paints, so there is no flash of the wrong theme.
const SCRIPT = `(function(){try{var s=localStorage.getItem("bs-theme");var d=s?s==="dark":window.matchMedia("(prefers-color-scheme: dark)").matches;document.documentElement.classList.toggle("dark",d)}catch(e){}})()`;

export function ThemeScript() {
  return <script dangerouslySetInnerHTML={{ __html: SCRIPT }} />;
}
