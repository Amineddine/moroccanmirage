/**
 * Full Sun's live light — the signature, in about two kilobytes.
 *
 * Runs in <head> before first paint, so the page never flashes the wrong light:
 *
 *  - Works out where the sun is over Marrakech right now and writes it to
 *    <html> as `data-sun` (day · gold · blue · night) and the custom properties
 *    `--sun-dx` / `--sun-dy`: the hard shadow every display sign casts, as if
 *    the letters were raised on a south-facing wall. When the sun is behind the
 *    wall or down, `--sun-on` is 0 and signs fall back to a fixed drop shade.
 *  - Fills any `[data-live]` element: "line" (the sentence under the homepage
 *    hero), "clock" (Morocco time) and "sunset" (tonight's sunset at
 *    `data-at="lat,lon"`). Server HTML carries a sensible fallback.
 *  - On the homepage, scrolling through the hero fast-forwards the light to
 *    the next sunset (or sunrise, at night). Not under reduced motion.
 *  - Repaints once a minute, and on every client-side navigation via
 *    `window.__sun.paint()` (called from RouteEffects).
 *
 * The maths mirrors src/lib/sun.ts. No React, no hydration, no layout reads
 * outside the hero's own scroll range.
 */
const SCRIPT = `(function(){var R=Math.PI/180,h=document.documentElement,LA=31.63,LO=-7.99;
function P(ms,la,lo){var d=ms/864e5+2440587.5-2451545,g=(357.529+.98560028*d)*R,L=(280.459+.98564736*d+1.915*Math.sin(g)+.02*Math.sin(2*g))*R,e=(23.439-3.6e-7*d)*R,ra=Math.atan2(Math.cos(e)*Math.sin(L),Math.cos(L)),de=Math.asin(Math.sin(e)*Math.sin(L)),H=(280.46061837+360.98564736629*d+lo)*R-ra,p=la*R,a=Math.asin(Math.sin(p)*Math.sin(de)+Math.cos(p)*Math.cos(de)*Math.cos(H)),z=Math.atan2(-Math.sin(H)*Math.cos(de),Math.sin(de)*Math.cos(p)-Math.cos(de)*Math.sin(p)*Math.cos(H));return{a:a/R,z:((z/R)%360+360)%360}}
function O(ms){try{var t=new Intl.DateTimeFormat("en-GB",{timeZone:"Africa/Casablanca",timeZoneName:"shortOffset"}).formatToParts(new Date(ms)).filter(function(x){return x.type=="timeZoneName"})[0].value;if(t=="GMT"||t=="UTC")return 0;var m=t.match(/([+-])(\\d{1,2})(?::(\\d{2}))?/);if(!m)return 60;var v=+m[2]*60+(m[3]?+m[3]:0);return m[1]=="-"?-v:v}catch(e){return 60}}
function M(a){return a>=8?"day":a>=0?"gold":a>=-6?"blue":"night"}
function W(a,z){var c=Math.cos(z*R);if(a<=0||c>-.05)return null;var x=.05*Math.tan(z*R),y=.05*Math.tan(a*R)/Math.abs(c),l=Math.sqrt(x*x+y*y);if(l>.16){x*=.16/l;y*=.16/l}return[x,y]}
function A(ms){var s=P(ms,LA,LO),w=W(s.a,s.z);h.setAttribute("data-sun",M(s.a));h.style.setProperty("--sun-dx",(w?w[0]:.03).toFixed(4)+"em");h.style.setProperty("--sun-dy",(w?w[1]:.04).toFixed(4)+"em");h.style.setProperty("--sun-on",w?"1":"0");return s}
function T(ms){var d=new Date(ms+O(ms)*6e4);return("0"+d.getUTCHours()).slice(-2)+":"+("0"+d.getUTCMinutes()).slice(-2)}
function D(ms){var o=O(ms)*6e4,d=new Date(ms+o);return Date.UTC(d.getUTCFullYear(),d.getUTCMonth(),d.getUTCDate())-o}
function X(m0,la,lo,f,t,up){var q=P(m0+f*6e4,la,lo).a;for(var i=f+2;i<=t;i+=2){var a=P(m0+i*6e4,la,lo).a;if(up?(q<-.833&&a>=-.833):(q>=-.833&&a<-.833))return m0+i*6e4;q=a}return null}
var S={};
function paint(){var n=Date.now(),s=A(n),m0=D(n),st=X(m0,LA,LO,600,1320,0),r1=X(m0,LA,LO,240,720,1),r2=X(m0+864e5,LA,LO,240,720,1);S={n:n,a:s.a,set:st,rise:n<r1?r1:r2};
var dir=["north","north-east","east","south-east","south","south-west","west","north-west"][Math.round(s.z/45)%8],ln;
if(s.a>0&&st&&st>n){var l=Math.round((st-n)/6e4);ln=T(n)+" in Marrakech. Sun "+Math.round(s.a)+"\\u00b0 up in the "+dir+", "+Math.floor(l/60)+" h "+("0"+l%60).slice(-2)+" of light left. Sunset "+T(st)+"."}
else ln=T(n)+" in Marrakech. The sun is down until "+(S.rise?T(S.rise):"morning")+". Write tonight and the reply is usually there by your morning.";
var e=document.querySelectorAll("[data-live]");for(var i=0;i<e.length;i++){var el=e[i],k=el.getAttribute("data-live");if(k=="line")el.textContent=ln;else if(k=="clock")el.textContent=T(n);else if(k=="sunset"){var g=(el.getAttribute("data-at")||"").split(","),x=X(m0,+g[0],+g[1],600,1320,0);if(x)el.textContent=T(x)}}
hero()}
var hb=null,raf=0;
function lapse(){raf=0;if(!hb||!hb.isConnected)return;var r=hb.getBoundingClientRect(),p=Math.min(1,Math.max(0,-r.top/Math.max(1,r.height*.9))),to=S.a>0&&S.set>S.n?S.set:S.rise;if(!to)return;A(S.n+p*(to-S.n))}
function hero(){var el=document.querySelector("[data-sun-hero]");if(el&&matchMedia("(prefers-reduced-motion: reduce)").matches)el=null;hb=el}
addEventListener("scroll",function(){if(hb&&!raf)raf=requestAnimationFrame(lapse)},{passive:true});
window.__sun={paint:paint};A(Date.now());
if(document.readyState!="loading")paint();else document.addEventListener("DOMContentLoaded",paint);
setInterval(paint,6e4)})();`;

export default function SunScript() {
  return <script dangerouslySetInnerHTML={{ __html: SCRIPT }} />;
}
