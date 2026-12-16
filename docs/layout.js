// Drag handles for the side panel and the forecast panel (desktop widths only).
(()=>{
 const root=document.documentElement,main=document.querySelector("main"),work=document.querySelector(".workspace"),detail=document.querySelector(".detail");
 const KEY={left:"dw-left-width",bottom:"dw-bottom-height"};
 const clamp=(v,lo,hi)=>Math.max(lo,Math.min(hi,v));
 const limits={
  left:()=>[240,Math.max(260,main.clientWidth-320)],
  bottom:()=>[70,Math.max(90,work.clientHeight-127)]
 };
 function set(which,px,save){
  const [lo,hi]=limits[which]();px=Math.round(clamp(px,lo,hi));
  root.style.setProperty(which==="left"?"--left-w":"--bottom-h",px+"px");
  if(save)try{localStorage.setItem(KEY[which],px)}catch{}
 }
 function reset(which){root.style.removeProperty(which==="left"?"--left-w":"--bottom-h");try{localStorage.removeItem(KEY[which])}catch{}}
 function current(which){return which==="left"?document.querySelector("aside").getBoundingClientRect().width:detail.getBoundingClientRect().height}
 function bind(el,which){
  el.addEventListener("pointerdown",e=>{
   if(e.button!==0)return;e.preventDefault();el.setPointerCapture(e.pointerId);
   const startPos=which==="left"?e.clientX:e.clientY,startSize=current(which);
   el.classList.add("dragging");document.body.classList.add("resizing");
   const move=ev=>{const d=(which==="left"?ev.clientX:ev.clientY)-startPos;set(which,which==="left"?startSize+d:startSize-d,false)};
   const up=()=>{el.removeEventListener("pointermove",move);el.removeEventListener("pointerup",up);el.removeEventListener("pointercancel",up);el.classList.remove("dragging");document.body.classList.remove("resizing");set(which,current(which),true)};
   el.addEventListener("pointermove",move);el.addEventListener("pointerup",up);el.addEventListener("pointercancel",up);
  });
  el.addEventListener("dblclick",()=>reset(which));
  el.addEventListener("keydown",e=>{
   const step=e.shiftKey?60:20,grow=which==="left"?{ArrowRight:1,ArrowLeft:-1}:{ArrowUp:1,ArrowDown:-1};
   if(e.key in grow){e.preventDefault();set(which,current(which)+grow[e.key]*step,true)}
  });
 }
 bind(document.getElementById("split-left"),"left");
 bind(document.getElementById("split-bottom"),"bottom");
 for(const which of ["left","bottom"]){const v=+localStorage.getItem(KEY[which]);if(v)root.style.setProperty(which==="left"?"--left-w":"--bottom-h",v+"px")}
 // Keep saved sizes within bounds when the window shrinks.
 addEventListener("resize",()=>{for(const which of ["left","bottom"]){const v=+localStorage.getItem(KEY[which]);if(v)set(which,v,false)}});
})();
