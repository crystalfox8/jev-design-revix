/**
 * The last style, replayed before React exists.
 *
 * The server sends the page already carrying the default style, so a first
 * visit paints correctly from the very first frame. A returning visitor is a
 * different problem: their style lives in this browser's storage, which the
 * server cannot see, so the page would arrive as the default and snap to
 * theirs once the provider mounted.
 *
 * This script closes that gap. It runs synchronously, before the body is
 * parsed, and writes the declarations the last paint left behind. It replays
 * a stored result rather than recomputing it, so the arithmetic that turns a
 * config into a hundred custom properties exists in exactly one place
 * (`declarations.ts`) and cannot drift from what this writes.
 *
 * It is deliberately small and total: any failure leaves the server's default
 * in place, which is a correct style, merely not the visitor's.
 */
export const PAINT_KEY = "dynamic-ui:paint"

export const bootScript = `(function(){try{
var p=localStorage.getItem(${JSON.stringify(PAINT_KEY)});if(!p||p.length>65536)return;
var d=JSON.parse(p),r=document.documentElement;
if(!d||typeof d!=='object')return;
var propRe=/^--[a-z0-9-]+$/i,attrRe=/^data-ui-[a-z0-9-]+$/i,badVal=/[;{}]|url\\s*\\(/i;
if(d.style&&typeof d.style==='object'){
  for(var k in d.style){
    if(!Object.prototype.hasOwnProperty.call(d.style,k))continue;
    var sv=d.style[k];
    if(propRe.test(k)&&typeof sv==='string'&&sv.length<=256&&!badVal.test(sv))r.style.setProperty(k,sv);
  }
}
if(d.data&&typeof d.data==='object'){
  for(var a in d.data){
    if(!Object.prototype.hasOwnProperty.call(d.data,a))continue;
    var av=d.data[a];
    if(attrRe.test(a)&&typeof av==='string'&&av.length<=64)r.setAttribute(a,av);
  }
}
r.classList.toggle('dark',!!d.dark);
}catch(e){}})()`
