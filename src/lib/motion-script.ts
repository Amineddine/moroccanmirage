/**
 * Runs before first paint, inline in <head>. It marks the page as scripted
 * (so entrance states may hide what is about to be revealed) and watches every
 * `.rv*` element with one IntersectionObserver. If anything here fails, the
 * class is never set and every element is simply visible: no content ever
 * waits on a script.
 */
export const MOTION_SCRIPT = `(function(){try{var d=document.documentElement;
if(!('IntersectionObserver' in window))return;
d.classList.add('js');
if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
var sel='.rv,.rv-lines,.rv-ph,.rv-rule,.rv-fall';
var io=new IntersectionObserver(function(es){for(var i=0;i<es.length;i++){var e=es[i];if(e.isIntersecting){e.target.setAttribute('data-in','');io.unobserve(e.target)}}},{rootMargin:'0px 0px -6% 0px',threshold:0.08});
var q=0;function scan(){q=0;var n=document.querySelectorAll(sel);for(var i=0;i<n.length;i++){var el=n[i];if(!el.__rv){el.__rv=1;io.observe(el)}}}
function later(){if(!q){q=1;requestAnimationFrame(scan)}}
if(document.readyState!=='loading')scan();else document.addEventListener('DOMContentLoaded',scan);
document.addEventListener('DOMContentLoaded',function(){new MutationObserver(later).observe(document.body,{childList:true,subtree:true})});
}catch(e){document.documentElement.classList.remove('js')}})();`;
