/** The choice is stored under this name. Without an entry the page follows the computer. */
export const themeKey = "theme"

// Runs before the first paint and keeps running: it follows the computer, other tabs and the switch.
const code = `(function(){var d=document.documentElement,m=matchMedia("(prefers-color-scheme: dark)");function a(){var t;try{t=localStorage.getItem("${themeKey}")}catch(e){}var k=t==="dark"||(t!=="light"&&m.matches);d.classList.toggle("dark",k);d.style.colorScheme=k?"dark":"light"}a();m.addEventListener("change",a);addEventListener("storage",a);addEventListener("themechange",a)})()`

/** Put it first in <body> of the root layout, and suppressHydrationWarning on <html>. Then the page never starts in the wrong theme. */
export function ThemeScript({ nonce }: { nonce?: string }) {
  return <script nonce={nonce} suppressHydrationWarning dangerouslySetInnerHTML={{ __html: code }} />
}
