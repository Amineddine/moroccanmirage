/**
 * Runs inline in <head>. It watches every `.rv*` element with one
 * IntersectionObserver and marks it `data-in` as it arrives, which starts its
 * entrance in CSS.
 *
 * Nothing is marked until React has hydrated the page: the layout's
 * Transitions component calls `window.__mmHydrated()` from an effect. Marking
 * earlier changed attributes React was about to compare, and React reported a
 * hydration mismatch. Until then the page has no `js` class, so every element
 * is simply visible; at hydration, whatever is already on screen is marked
 * revealed and `data-now`, which holds it still (no entrance replayed on
 * something already read), and everything below waits for the reader.
 *
 * If anything here fails, the class is never set and every element stays
 * visible: no content ever waits on a script.
 */
export const MOTION_SCRIPT = `(function(){try{var d=document.documentElement;
if(!('IntersectionObserver' in window))return;
var sel='.rv,.rv-lines,.rv-ph,.rv-rule,.rv-fall,.rv-draw';
var io=new IntersectionObserver(function(es){for(var i=0;i<es.length;i++){var e=es[i];if(e.isIntersecting){e.target.setAttribute('data-in','');io.unobserve(e.target)}}},{rootMargin:'0px 0px -6% 0px',threshold:0.08});
var q=0;function scan(){q=0;var n=document.querySelectorAll(sel);for(var i=0;i<n.length;i++){var el=n[i];if(!el.__rv){el.__rv=1;io.observe(el)}}}
function later(){if(!q){q=1;requestAnimationFrame(scan)}}
window.__mmHydrated=function(){if(window.__mmh)return;window.__mmh=1;
var n=document.querySelectorAll(sel),h=innerHeight;
for(var i=0;i<n.length;i++){var r=n[i].getBoundingClientRect();if(r.top<h&&r.bottom>0){n[i].setAttribute('data-in','');n[i].setAttribute('data-now','');n[i].__rv=1}}
d.classList.add('js');
if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
scan();new MutationObserver(later).observe(document.body,{childList:true,subtree:true})};
}catch(e){document.documentElement.classList.remove('js')}})();`;
