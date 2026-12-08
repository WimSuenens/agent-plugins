// The inline head script: marks that scripts run and which look is on (before first paint), remembers the explicit
// language choice and, on entering at the English Home, returns to Dutch.
export function headScript(base) {
  return `(function(){var d=document.documentElement,b=${JSON.stringify(base)},k="site-lang";
d.setAttribute("data-js","");d.setAttribute("data-look","g");
document.addEventListener("click",function(e){var a=e.target.closest&&e.target.closest("a[data-lang]");if(a){try{localStorage.setItem(k,a.getAttribute("data-lang"))}catch(x){}}});
try{if(location.pathname===b+"/"&&localStorage.getItem(k)==="nl"){d.setAttribute("data-lang-pending","");location.replace(b+"/nl/")}}catch(x){}
})();`;
}
