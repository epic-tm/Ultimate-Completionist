const root = new URL("../../", import.meta.url);
const assetRoot = new URL("./assets/java-1.20.4/", import.meta.url);
const asset = path => new URL(path, assetRoot).href;
const project = path => new URL(path, root).href;
const view = document.getElementById("df-view");
const topbar = document.getElementById("df-topbar");
const title = document.getElementById("df-view-name");
const live = document.getElementById("df-live");
const settings = {theme:"monochrome",sound:false,volume:0.35,motion:matchMedia("(prefers-reduced-motion: reduce)").matches};
const clickEffect = new Audio(asset("sounds/ui-click.ogg"));
clickEffect.preload = "none";
function play() {
 if (!settings.sound) return;
 try {clickEffect.volume=settings.volume;clickEffect.currentTime=0;void clickEffect.play().catch(()=>{});}catch{}
}
function announce(msg){live.textContent=String(msg||"").slice(0,250)}
let current="menu",cleanup=null,revision=0,previous="menu",libraryStart=null;
const componentMap = {
 advancements:["Achievements",()=>import("./components/advancements.mjs"),"mountAdvancements"],
 library:["Library",()=>import("./components/library.mjs"),"mountLibrary"],
 games:["Play Minigames",()=>import("./components/games.mjs"),"mountGames"],
 dailies:["Dailies",()=>import("./components/dailies.mjs"),"mountDailies"],
 profile:["Player Profile",()=>import("./components/profile.mjs"),"mountProfile"]
};
const ctx=Object.freeze({asset,project,play,announce,navigate: (id,opts={})=>navigate(id,opts),get libraryStart(){return libraryStart},get reducedMotion(){return settings.motion}});
function el(tag, attrs={}, ...children){
 const elem=document.createElement(tag);
 for(const [k,v] of Object.entries(attrs)){
  if(k==="class")elem.className=v;
  else if(k.startsWith("on") && typeof v==="function")elem.addEventListener(k.slice(2),v);
  else if(k.startsWith("aria-") && v!=null)elem.setAttribute(k,String(v));
  else if(v!==false && v!=null)elem.setAttribute(k,v===true?"":String(v));
 }
 elem.append(...children.map(v=>typeof v==="string"?document.createTextNode(v):v));
 return elem;
}
function button(label,handler,attrs={}){return el("button",{class:"df-button",type:"button",...attrs,onclick:()=>{play();handler?.()}},label)}
function goMotion(){
 document.body.dataset.motion=settings.motion?"reduced":"normal";
 if(current!=="menu"){window.gateway?.active?.(false);return;}
 // Original gateway honors an OS reduced-motion preference by drawing only
 // one frame. For the gallery's override, allow a static frame then freeze.
 window.gateway?.active?.(true);
 if(settings.motion&&!matchMedia("(prefers-reduced-motion: reduce)").matches)
  requestAnimationFrame(()=>requestAnimationFrame(()=>{
    if(settings.motion&&current==="menu")window.gateway?.active?.(false);
  }));
}
function renderMenu(){
 const main = el("section",{class:"df-menu","aria-label":"Main menu"},
  el("img",{class:"df-title",src:project("epics-completionist.webp"),alt:"Epic’s Completionist"}),
  el("p",{class:"df-splash"},"There is no end to the journey!"),
  el("div",{class:"df-menu-buttons"},
   ...[["Achievements","advancements"],["Library","library"],["Minigames","games"],["Dailies","dailies"],["Player Profile","profile"]].map(([label,id])=>button(label,()=>navigate(id),{class:"df-button wide","data-nav":id})),
   button("Settings",()=>navigate("settings"),{"data-nav":"settings"}),
   button("About",()=>navigate("about"),{"data-nav":"about"})
  ),
  el("p",{class:"df-review-hint"},"Interactive Stage 1 design proof. No accounts, awards or real records are modified.")
 );
 view.append(main);
}
function options(){
 const section=el("section",{class:"df-settings","aria-label":"Options"},el("h2",{},"Options"));
 const themeNames=["monochrome","gold","ocean","forest"];
 const choices=themeNames.map(theme=>{
  const label=theme[0].toUpperCase()+theme.slice(1);
  return button(label,()=>{settings.theme=theme;document.body.dataset.theme=theme;renderSettings();announce("Theme: "+label)},{ "aria-pressed":settings.theme===theme, "data-theme-choice":theme });
 });
 section.append(el("div",{class:"df-section"},el("h2",{},"Theme"),el("div",{class:"df-options-grid"},...choices)),
 el("div",{class:"df-section"},el("h2",{},"Interface"),el("div",{class:"df-options-grid"},
  button("Button sounds: "+(settings.sound?"On":"Off"),()=>{settings.sound=!settings.sound;if(settings.sound)play();renderSettings();announce("Button sounds "+(settings.sound?"on":"off"))},{"aria-pressed":settings.sound,"data-setting":"sound"}),
  button("Reduced motion: "+(settings.motion?"On":"Off"),()=>{settings.motion=!settings.motion;goMotion();renderSettings();announce("Reduced motion "+(settings.motion?"on":"off"))},{"aria-pressed":settings.motion,"data-setting":"motion"})
 ),el("label",{class:"df-slider-label"},"Click volume",el("input",{type:"range",min:"0",max:"100",value:String(Math.round(settings.volume*100)),"aria-label":"Click volume",oninput:e=>settings.volume=Number(e.target.value)/100})),
 el("p",{class:"df-status-note"},"The original monochrome gateway pauses outside the menu and when reduced motion is enabled. Sound is opt-in and only the permitted non-musical Java interface click is used.")),
 el("div",{class:"df-options-grid"},
   button("Component states",()=>navigate("states"),{"data-nav":"states"}),
   button("Administration preview",()=>navigate("admin"),{"data-nav":"admin"}),
   button("About & Credits",()=>navigate("about"),{"data-nav":"about"}),
   button("Done",()=>navigate(previous==="settings"?"menu":previous))
 ));
 return section;
}
function renderSettings(){const focused=document.activeElement?.dataset;view.replaceChildren(options());if(focused?.setting)view.querySelector(`[data-setting="${focused.setting}"]`)?.focus();if(focused?.themeChoice)view.querySelector(`[data-theme-choice="${focused.themeChoice}"]`)?.focus()}
function renderStates(){
 const toast=el("div",{class:"df-toast-region","aria-live":"polite"});
 const sample=button("Show completion toast",()=>{toast.replaceChildren(el("div",{class:"df-toast",role:"status"},el("img",{src:project("review/design-foundation/project-assets/sprites/p-run5.png"),alt:""}),el("div",{},el("strong",{},"Advancement Made!"),el("p",{},"Finish Line · demonstration"))));announce("Sample completion toast. No achievement awarded.")},{"data-test":"toast"});
 view.append(el("section",{class:"df-panel"},el("h2",{},"Component states"),el("p",{class:"df-body"},"The same Java 1.20.4 widgets are shared throughout the design proof. Hover, focus by keyboard, press and disabled states can be tested here."),
 el("div",{class:"df-demo-grid"},el("div",{class:"df-panel"},el("h2",{},"Buttons"),el("div",{class:"df-button-row"},button("Default",()=>announce("Button activated")),button("Selected",()=>announce("Selected button"),{"aria-pressed":true}),el("button",{class:"df-button",disabled:true,type:"button"},"Disabled"))),
 el("div",{class:"df-panel"},el("h2",{},"Form controls"),el("label",{class:"df-switch"},el("input",{type:"checkbox",onchange:e=>announce(e.target.checked?"Checked":"Unchecked")}),"Sample checkbox"),el("label",{},"Example text",el("input",{type:"text",maxlength:"48",placeholder:"Search"}))),
 el("div",{class:"df-panel"},el("h2",{},"Achievement toast"),sample,toast)),
 el("p",{class:"df-status-note"},"Actual Minecraft asset samples, Epic-created stone and existing approved original frames; sample only.")));
}
function renderAdmin(){
 const list=el("div",{class:"df-demo-grid"});
 for(const [heading,body] of [["Verification queue","Example evidence review; no real claims loaded."],["Members","Role and invitation lifecycle components are reserved for the security stage."],["Content","Versioned content review and audit log preview only."]]){
  list.append(el("section",{class:"df-panel"},el("h2",{},heading),el("p",{class:"df-body"},body),button("Inspect sample",()=>announce(heading+" example selected"))));
 }
 view.append(el("section",{class:"df-panel"},el("h2",{},"Administration preview"),el("p",{class:"df-body"},"Static synthetic layout for a future server-authorised role. It neither grants permissions nor connects to production."),list));
}
function renderAbout(){
 view.append(el("section",{class:"df-panel"},el("h2",{},"Ultimate Completionist"),el("p",{class:"df-body"},"Become extraordinary. Experience everything. Remain human."),el("p",{class:"df-body"},"Stage 1 is an isolated design foundation. Minecraft Java 1.20.4 visual assets derived from Mojang’s hash-verified client, the original project title and portal, Epic’s exact stone JPEG, approved frames and original achievement art. All progress in this gallery is synthetic and disappears when the page is reloaded."),el("p",{class:"df-status-note"},"Minecraft assets remain the rights of their respective owner. Permission scope is recorded in the accompanying manifest. No third-party decoration expansion, soundtrack or production credentials are included."),button("Component states",()=>navigate("states")),button("Back to main menu",()=>navigate("menu"))));
}
function readView(){const id=new URL(location.href).searchParams.get("view");return id&&[...Object.keys(componentMap),"settings","states","admin","about"].includes(id)?id:"menu"}
async function navigate(requested,{historyMode="push",libraryStart:requestedStart=null}={}){
 const id=[...Object.keys(componentMap),"menu","settings","states","admin","about"].includes(requested)?requested:"menu";
 const token=++revision;
 if(cleanup){try{cleanup()}catch{}cleanup=null;}
 if(id==="settings")previous=current==="settings"?previous:current;
 current=id;libraryStart=id==="library"&&["physics","recall"].includes(requestedStart)?requestedStart:null;document.body.dataset.view=id;
 topbar.hidden=id==="menu";title.textContent=componentMap[id]?.[0]||({settings:"Options",states:"Component states",admin:"Administration",about:"About"}[id]||"Main menu");
 if(historyMode==="push"){const u=new URL(location.href);if(id==="menu")u.searchParams.delete("view");else u.searchParams.set("view",id);if(libraryStart)u.searchParams.set("start",libraryStart);else u.searchParams.delete("start");history.pushState(null,"",u);}
 view.replaceChildren();window.scrollTo(0,0);goMotion();
 if(id==="menu")renderMenu();
 else if(id==="settings")renderSettings();
 else if(id==="states")renderStates();
 else if(id==="admin")renderAdmin();
 else if(id==="about")renderAbout();
 else {
  try {
   const m=await componentMap[id][1]();
   if(token!==revision)return;
   cleanup=m[componentMap[id][2]](view,ctx)||null;
  }catch(error){if(token!==revision)return;console.error(error);view.replaceChildren(el("div",{class:"df-panel"},el("h2",{},"Preview unavailable"),el("p",{class:"df-body"},"This component could not load. Return to the menu or try again."),button("Retry",()=>void navigate(id))));}
 }
 if(token===revision){view.focus({preventScroll:true});announce(title.textContent)}
}
document.getElementById("df-back").addEventListener("click",()=>{play();void navigate(current==="settings"?previous:"menu")});
document.getElementById("df-options").addEventListener("click",()=>{play();void navigate("settings")});
document.addEventListener("keydown",event=>{if(event.key==="Escape"&&current!=="menu"&&!event.defaultPrevented&&document.activeElement?.tagName!=="INPUT"&&document.activeElement?.tagName!=="TEXTAREA"){event.preventDefault();void navigate("menu")}});
const readStart=()=>new URL(location.href).searchParams.get("start");
window.addEventListener("popstate",()=>void navigate(readView(),{historyMode:"none",libraryStart:readStart()}));
window.addEventListener("DOMContentLoaded",goMotion,{once:true});
matchMedia("(prefers-reduced-motion: reduce)").addEventListener?.("change",e=>{settings.motion=e.matches;goMotion();if(current==="settings")renderSettings()});
void navigate(readView(),{historyMode:"none",libraryStart:readStart()});
