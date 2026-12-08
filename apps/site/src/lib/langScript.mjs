// The inline head script: marks that scripts run and which look is on (before first paint), remembers the explicit
// language choice and, on entering at the English Home, returns to Dutch.
export function headScript(base) {
  return `(function(){var d=document.documentElement,b=${JSON.stringify(base)},k="site-lang";
d.setAttribute("data-js","");
// A blocked storage becomes an empty one: Starlight's theme select reads it unguarded.
try{localStorage.getItem("site-look")}catch(x){try{Object.defineProperty(window,"localStorage",{value:{getItem:function(){return null},setItem:function(){}}})}catch(y){}}
var L=["g","d","a"],lk="site-look",ls="select[data-look-select]";
function look(){try{var v=localStorage.getItem(lk);return L.indexOf(v)<0?"g":v}catch(x){}}
d.setAttribute("data-look",look()||"g");
document.addEventListener("change",function(e){var s=e.target;if(s.matches&&s.matches(ls)){d.setAttribute("data-look",s.value);try{localStorage.setItem(lk,s.value)}catch(x){}}});
addEventListener("pageshow",function(e){var v=e.persisted&&look(),s=document.querySelector(ls);if(v){d.setAttribute("data-look",v);if(s)s.value=v}});
document.addEventListener("click",function(e){var a=e.target.closest&&e.target.closest("a[data-lang]");if(a){try{localStorage.setItem(k,a.getAttribute("data-lang"))}catch(x){}}});
try{if(location.pathname===b+"/"&&localStorage.getItem(k)==="nl"){d.setAttribute("data-lang-pending","");location.replace(b+"/nl/")}}catch(x){}
})();`;
}
