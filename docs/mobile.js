// Phone app behaviour: bottom tabs, in-app report, install help, offline and stale-data notices.
(()=>{
 const phone=matchMedia("(max-width:650px),(max-height:500px)"),standalone=matchMedia("(display-mode:standalone)").matches||navigator.standalone===true;
 const el=id=>document.getElementById(id),aside=document.querySelector("aside"),tabs=[...document.querySelectorAll("#phone-tabs button")],scroll={};
 function show(name){
  scroll[document.body.dataset.view]=aside.scrollTop;document.body.dataset.view=name;aside.scrollTop=scroll[name]||0;
  for(const tab of tabs)tab.dataset.view===name?tab.setAttribute("aria-current","page"):tab.removeAttribute("aria-current");
 }
 show("map");
 tabs.forEach(tab=>tab.addEventListener("click",()=>show(tab.dataset.view)));
 // Capture phase: switch section before the app's own handlers scroll or redraw.
 document.addEventListener("click",e=>{
  if(!phone.matches)return;
  if(e.target.closest("#view-hold-plan")){scroll.plan=0;show("plan");}
  else if(e.target.closest("[data-checkpoint],[data-parked]"))show("map");
 },true);
 el("trip").addEventListener("submit",()=>{if(phone.matches)show("map");});

 // The wind chart is drawn to fit, so redraw it when the phone turns.
 let redraw;addEventListener("resize",()=>{clearTimeout(redraw);redraw=setTimeout(()=>{if(results.length)chart(results[currentCheckpoint]);},150);});

 // Installed phone apps cannot rely on pop-up windows, so the report opens in the app.
 window.showPhoneReport=html=>{
  if(!phone.matches&&!standalone)return false;
  const page=new DOMParser().parseFromString(html,"text/html");page.querySelectorAll("button,script").forEach(node=>node.remove());
  el("report-body").replaceChildren(...page.body.childNodes);el("report-view").hidden=false;el("report-view").scrollTop=0;document.body.classList.add("reporting");el("report-close").focus();return true;
 };
 el("report-close").onclick=()=>{el("report-view").hidden=true;document.body.classList.remove("reporting");el("report").focus();};
 el("report-print").onclick=()=>window.print();

 // Never let old conditions pass for current ones.
 const STALE=30*60000;
 function notice(){
  const age=results.length?Date.now()-checkedAt:0,mins=Math.round(age/60000),old=mins<120?mins+" minutes":Math.round(mins/60)+" hours";
  const text=!navigator.onLine?"You are offline. "+(results.length?"Conditions shown are "+old+" old.":"Forecasts cannot load."):age>STALE?"Conditions are "+old+" old. Check the departure time, then refresh.":"";
  el("notice").textContent=text;el("notice").hidden=!text;
 }
 for(const type of ["online","offline","focus"])addEventListener(type,notice);
 document.addEventListener("visibilitychange",notice);setInterval(notice,30000);notice();
 new MutationObserver(notice).observe(el("updated"),{childList:true});

 // Install help. The Windows app serves these files itself and needs none of this.
 if(location.hostname==="dispatch-weather.local")return;
 const ios=/iPad|iPhone|iPod/.test(navigator.userAgent)||(navigator.platform==="MacIntel"&&navigator.maxTouchPoints>1),android=/Android/.test(navigator.userAgent);
 if(!standalone&&(ios||android)){
  el("install-how").textContent=ios?"In Safari, tap the Share button, then Add to Home Screen.":"In Chrome, open the ⋮ menu, then tap Add to Home screen or Install app.";
  el("install").hidden=false;
 }
 let prompt;
 addEventListener("beforeinstallprompt",e=>{if(!android)return;e.preventDefault();prompt=e;el("install-how").textContent="Add Dispatch Weather to your home screen.";el("install-button").hidden=false;});
 el("install-button").onclick=async()=>{if(!prompt)return;prompt.prompt();await prompt.userChoice;prompt=null;el("install-button").hidden=true;};
 addEventListener("appinstalled",()=>{el("install").hidden=true;});
 if("serviceWorker" in navigator)navigator.serviceWorker.register("./sw.js").catch(()=>{});
})();
