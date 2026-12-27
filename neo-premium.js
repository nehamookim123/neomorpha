/* Load the same contact bar on every premium patient-facing page. */
(()=>{if(document.getElementById("neo-contact-bar-loader"))return;const script=document.createElement("script");script.id="neo-contact-bar-loader";script.src="/neo-contact-bar.js?v=20261227";script.async=true;document.head.appendChild(script)})();
/* Clinic Desk: consent-based, minimal anonymous analytics and enquiry recording. */
(()=>{
"use strict";
const API="https://neo-morpha-clinic-desk.chummydisc256.chatgpt.site/api/intake";
const key="neo-analytics-choice-v1", sessionKey="neo-analytics-session-v1", sourceKey="neo-source-category-v1";
function get(store,k){try{return window[store].getItem(k)||""}catch{return ""}}
function set(store,k,v){try{window[store].setItem(k,v)}catch{}}
function remove(store,k){try{window[store].removeItem(k)}catch{}}
function source(){
 const prev=get("sessionStorage",sourceKey);
 const p=new URLSearchParams(location.search), u=(p.get("utm_source")||"").toLowerCase(), m=(p.get("utm_medium")||"").toLowerCase();
 let host="";try{host=new URL(document.referrer).hostname.toLowerCase()}catch{}
 if(p.has("gclid")||p.has("gbraid")||p.has("wbraid")||(u.includes("google")&&/cpc|ppc|paid/.test(m)))return "Google Ads";
 if(u.includes("instagram")||host.endsWith("instagram.com"))return "Instagram";
 if(u.includes("facebook")||host.endsWith("facebook.com")||host==="fb.com")return "Facebook";
 if(u.includes("whatsapp")||host.endsWith("whatsapp.com")||host==="wa.me")return "WhatsApp";
 if(u.includes("google")||/(^|\.)google\.[a-z.]+$/.test(host))return "Google Search";
 if(!host||host===location.hostname||host==="neomorpha.com"||host==="www.neomorpha.com")return prev||"Direct";
 return "Referral";
}
let currentSource=source();
function consented(){return get("localStorage",key)==="allow"&&navigator.globalPrivacyControl!==true&&navigator.doNotTrack!=="1"}
/* Google Ads conversion measurement with Consent Mode v2: storage stays denied until the visitor allows it. */
const ADS_ID="AW-17531020447",CONV={"appointment":"AW-17531020447/IpP7CKjWss8dEJ_JuKdB","whatsapp":"AW-17531020447/rWgHCP-mus8dEJ_JuKdB","call":"AW-17531020447/Yn1TCNyqus8dEJ_JuKdB"};
window.dataLayer=window.dataLayer||[];function gtag(){window.dataLayer.push(arguments)}window.gtag=window.gtag||gtag;
gtag("consent","default",{ad_storage:"denied",ad_user_data:"denied",ad_personalization:"denied",analytics_storage:"denied",wait_for_update:500});
function adsConsent(on){const v=on?"granted":"denied";gtag("consent","update",{ad_storage:v,ad_user_data:v,ad_personalization:"denied",analytics_storage:v})}
if(consented())adsConsent(true);
(()=>{const sc=document.createElement("script");sc.async=true;sc.src="https://www.googletagmanager.com/gtag/js?id="+ADS_ID;document.head.appendChild(sc);gtag("js",new Date());gtag("config",ADS_ID)})();
/* Meta Pixel: loads with consent revoked; cookies and events only after the visitor allows. No personal or medical details are sent. */
const META_PIXEL="1449614477378872";
(()=>{if(window.fbq)return;const n=window.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!window._fbq)window._fbq=n;n.push=n;n.loaded=true;n.version="2.0";n.queue=[];const sc=document.createElement("script");sc.async=true;sc.src="https://connect.facebook.net/en_US/fbevents.js";document.head.appendChild(sc)})();
fbq("consent",consented()?"grant":"revoke");fbq("init",META_PIXEL);fbq("track","PageView");
function metaConsent(on){try{fbq("consent",on?"grant":"revoke");if(on)fbq("track","PageView")}catch{}}
function conversion(kind){try{gtag("event","conversion",{send_to:CONV[kind]})}catch{}try{fbq("track",kind==="appointment"?"Lead":"Contact")}catch{}}
window.NeoMorphaConversion=conversion;
async function send(payload){
 const controller=new AbortController(), timeout=setTimeout(()=>controller.abort(),15000);
 try{
  const r=await fetch(API,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(payload),mode:"cors",credentials:"omit",keepalive:true,referrerPolicy:"no-referrer",signal:controller.signal});
  if(!r.ok)throw new Error("Request not saved");
  const j=await r.json();if(j.ok!==true)throw new Error("Request not saved");
  return j;
 }finally{clearTimeout(timeout)}
}
async function submitLead(payload){
 const record={...payload,type:"lead",requestId:payload.requestId||crypto.randomUUID(),source:currentSource};
 let r;try{r=await send(record)}catch{await new Promise(resolve=>setTimeout(resolve,600));r=await send(record)}
 conversion("appointment");return r;
}
window.NeoMorphaCRM={submitLead};
let viewed=false,started=false;
function traffic(event){if(!consented())return;send({type:"traffic",analyticsConsent:true,source:currentSource,event}).catch(()=>{})}
function record(){
 if(!consented())return;
 set("sessionStorage",sourceKey,currentSource);
 if(!started&&!get("sessionStorage",sessionKey)){started=true;set("sessionStorage",sessionKey,"1");traffic("session")}
 if(!viewed){viewed=true;traffic("pageview")}
}
const css=document.createElement("style");css.textContent="#neo-analytics-preferences{border:0;background:none;color:inherit;padding:0;font:inherit;text-decoration:underline;cursor:pointer}#neo-analytics-choice{position:fixed;z-index:10000;bottom:18px;right:18px;width:min(380px,calc(100% - 36px));background:#fdf8f2;color:#40262c;border:1px solid #bfa193;padding:16px 18px;border-radius:8px;box-shadow:0 5px 26px #40262c22;font:14px/1.5 system-ui,sans-serif}#neo-analytics-choice p{margin:0 0 12px}#neo-analytics-choice .neo-analytic-actions{display:flex;flex-wrap:wrap;gap:8px}#neo-analytics-choice button{cursor:pointer;font:inherit;padding:8px 14px;border-radius:4px;border:1px solid #69313e;background:#69313e;color:white}#neo-analytics-choice button+button{color:#69313e;background:transparent}@media(max-width:700px){#neo-analytics-choice{bottom:calc(72px + env(safe-area-inset-bottom));right:12px;width:calc(100% - 24px);padding:12px}}";
document.head.appendChild(css);
function openChoices(){
 if(document.getElementById("neo-analytics-choice"))return;
 const panel=document.createElement("aside");panel.id="neo-analytics-choice";panel.setAttribute("aria-label","Anonymous analytics preferences");panel.setAttribute("role","region");
 panel.innerHTML='<p>Allow cookies for visit counts and to measure which of our Google, Facebook and Instagram ads bring enquiries? No patient details or medical information are shared.</p><div class="neo-analytic-actions"><button type="button" data-allow>Allow</button><button type="button" data-decline>No thanks</button></div>';
 panel.querySelector("[data-allow]").addEventListener("click",()=>{set("localStorage",key,"allow");adsConsent(true);metaConsent(true);record();panel.remove()});
 panel.querySelector("[data-decline]").addEventListener("click",()=>{set("localStorage",key,"decline");adsConsent(false);metaConsent(false);remove("sessionStorage",sessionKey);remove("sessionStorage",sourceKey);panel.remove()});
 document.body.appendChild(panel);
}
const footer=document.querySelector("footer");
if(footer){const b=document.createElement("button");b.id="neo-analytics-preferences";b.type="button";b.textContent="Analytics preferences";b.addEventListener("click",openChoices);const row=document.createElement("div");row.style.cssText="text-align:center;padding:6px 12px 14px;font-size:12px";row.appendChild(b);footer.appendChild(row)}
if(consented())record();else if(!get("localStorage",key)&&navigator.globalPrivacyControl!==true&&navigator.doNotTrack!=="1")openChoices();
document.addEventListener("click",e=>{const a=e.target instanceof Element?e.target.closest("a[href]"):null;if(a&&(/^(tel:|https:\/\/(?:wa\.me|api\.whatsapp\.com)\/)/i.test(a.href))){traffic("contact_click");conversion(/^tel:/i.test(a.href)?"call":"whatsapp")}});
const callback=document.getElementById("neo-callback-form");
if(callback)callback.addEventListener("submit",async e=>{
 e.preventDefault();
 const d=new FormData(callback),name=String(d.get("name")||"").trim(),phone=String(d.get("phone")||"").trim(),result=document.getElementById("neo-callback-result"), button=callback.querySelector("button[type=submit]");
 result.hidden=false;
 if(name.length<2||phone.replace(/\D/g,"").length<10||phone.replace(/\D/g,"").length>15){result.textContent="Please enter a valid name and mobile number.";return}
 if(!callback.querySelector("[data-crm-consent]")?.checked){result.textContent="Please confirm consent for the clinic to contact you.";return}
 button.disabled=true;result.textContent="Sending your request…";
 try{await submitLead({kind:"Enquiry",name,phone,service:String(d.get("service")||"General consultation"),doctor:"Dr. Neha Mookim",date:"",time:"",consent:true,website:String(d.get("website")||"")});result.textContent="Thank you. Your callback request has been received. The clinic will contact you.";callback.reset()}
 catch{result.textContent="We couldn't save your request. Please call +91 82926 82859 or contact us on WhatsApp."}
 finally{button.disabled=false}
});
})();
const megaContents=["<a class=\"nl-menu-title\" href=\"/facial-aesthetics/\">Explore Facial Aesthetics →</a><div class=\"nl-menu-group\"><a href=\"/procedures/dermal-fillers/\">Dermal Fillers</a><a href=\"/procedures/lip-enhancement/\">Lip enhancement</a><a href=\"/procedures/cheek-enhancement/\">Cheek enhancement</a><a href=\"/procedures/chin-enhancement/\">Chin enhancement</a><a href=\"/procedures/jawline-contouring/\">Jawline contouring</a><a href=\"/procedures/facial-volume-restoration/\">Facial volume restoration</a></div><div class=\"nl-menu-group\"><a href=\"/procedures/wrinkle-relaxation/\">Anti-Wrinkle Injections</a><a href=\"/procedures/forehead-lines/\">Forehead lines</a><a href=\"/procedures/frown-lines/\">Frown lines</a><a href=\"/procedures/crows-feet/\">Crow’s feet</a><a href=\"/procedures/masseter-treatment/\">Masseter treatment</a><a href=\"/procedures/wrinkle-relaxation/\">Selected facial rejuvenation</a></div><div class=\"nl-menu-group\"><a href=\"/procedures/threads/\">Threads</a><a href=\"/procedures/aptos-threads/\">APTOS® threads</a><a href=\"/procedures/thread-lift/\">Thread lift</a><a href=\"/procedures/facial-lifting/\">Facial lifting</a><a href=\"/procedures/jawline-definition/\">Jawline definition</a><a href=\"/procedures/collagen-stimulating-threads/\">Collagen-stimulating threads</a></div><div class=\"nl-menu-group\"><a href=\"/procedures/skin-boosters-biostimulators/\">Skin Boosters &amp; Biostimulators</a><a href=\"/procedures/teoxane-babyglow/\">TEOXANE babyGLOW™</a><a href=\"/procedures/skin-boosters/\">Skin boosters</a><a href=\"/procedures/polynucleotides-pdrn/\">Polynucleotides &amp; PDRN</a><a href=\"/procedures/sculptra-plla/\">Sculptra &amp; PLLA biostimulators</a><a href=\"/procedures/calcium-hydroxyapatite/\">Calcium hydroxyapatite biostimulators</a></div><div class=\"nl-menu-group\"><a href=\"/procedures/permanent-makeup/\">Permanent Makeup (PMU/SPMU)</a><a href=\"/procedures/microblading/\">Eyebrow microblading</a><a href=\"/procedures/lip-blush/\">Permanent lip blush</a></div><div class=\"nl-menu-group\"><a href=\"/procedures/skin-rejuvenation/\">Skin Rejuvenation</a><a href=\"/procedures/chemical-peels/\">Chemical peels</a><a href=\"/procedures/microneedling/\">Microneedling</a><a href=\"/procedures/hydra-facial/\">Hydra Facial</a><a href=\"/procedures/skin-rejuvenation-protocols/\">Skin rejuvenation protocols</a></div><div class=\"nl-menu-group\"><a href=\"/procedures/prp/\">Platelet-Rich Plasma (PRP)</a><a href=\"/procedures/facial-prp/\">Facial PRP</a><a href=\"/procedures/prp-skin-rejuvenation/\">PRP for skin rejuvenation</a><a href=\"/procedures/prp-scars/\">PRP and selected scar treatments</a></div><div class=\"nl-menu-group\"><a href=\"/procedures/hair-restoration/\">Hair Restoration</a><a href=\"/procedures/hair-fillers/\">Hair fillers</a><a href=\"/procedures/prp-hair/\">PRP for hair</a><a href=\"/procedures/gfc/\">Growth Factor Concentrate (GFC)</a><a href=\"/procedures/hair-transplantation/\">Hair transplantation</a></div>","<a class=\"nl-menu-title\" href=\"/skin-hair/\">Explore Skin &amp; Hair →</a><div class=\"nl-menu-group\"><a href=\"/procedures/skin-rejuvenation/\">Skin Rejuvenation</a><a href=\"/procedures/chemical-peels/\">Chemical peels</a><a href=\"/procedures/microneedling/\">Microneedling</a><a href=\"/procedures/hydra-facial/\">Hydra Facial</a><a href=\"/procedures/skin-rejuvenation-protocols/\">Skin rejuvenation protocols</a></div><div class=\"nl-menu-group\"><a href=\"/procedures/hair-restoration/\">Hair Restoration</a><a href=\"/procedures/hair-fillers/\">Hair fillers</a><a href=\"/procedures/prp-hair/\">PRP for hair</a><a href=\"/procedures/gfc/\">Growth Factor Concentrate (GFC)</a><a href=\"/procedures/hair-transplantation/\">Hair transplantation</a></div><div class=\"nl-menu-group\"><a href=\"/procedures/q-switch-laser/\">Q-Switch laser</a></div><div class=\"nl-menu-group\"><a href=\"/procedures/fractional-co2/\">Fractional CO₂ resurfacing</a></div><div class=\"nl-menu-group\"><a href=\"/procedures/laser-hair-reduction/\">Laser hair reduction</a></div><div class=\"nl-menu-group\"><a href=\"/procedures/hifu/\">HIFU skin tightening</a></div><div class=\"nl-menu-group\"><a href=\"/procedures/intralesional-steroid/\">Intralesional corticosteroid treatment</a></div>","<a class=\"nl-menu-title\" href=\"/plastic-surgery/\">Explore Plastic Surgery →</a><div class=\"nl-menu-group\"><a href=\"/plastic-surgery/#face\">Face</a><a href=\"/procedures/rhinoplasty/\">Rhinoplasty</a><a href=\"/procedures/facelift/\">Facelift</a><a href=\"/procedures/blepharoplasty/\">Blepharoplasty</a><a href=\"/procedures/facial-fat-grafting/\">Facial fat grafting</a></div><div class=\"nl-menu-group\"><a href=\"/plastic-surgery/#breast\">Breast</a><a href=\"/procedures/breast-reduction/\">Breast reduction</a><a href=\"/procedures/breast-augmentation/\">Breast augmentation</a><a href=\"/procedures/breast-lift/\">Breast lift</a><a href=\"/procedures/gynaecomastia/\">Gynaecomastia surgery</a></div><div class=\"nl-menu-group\"><a href=\"/plastic-surgery/#body\">Body</a><a href=\"/procedures/liposuction/\">Liposuction</a><a href=\"/procedures/tummy-tuck/\">Tummy tuck (abdominoplasty)</a><a href=\"/procedures/body-contouring-surgery/\">Body contouring surgery</a><a href=\"/procedures/arm-lift/\">Arm lift</a><a href=\"/procedures/thigh-lift/\">Thigh lift</a></div><div class=\"nl-menu-group\"><a href=\"/plastic-surgery/#reconstructive\">Reconstructive surgery</a><a href=\"/procedures/scar-revision/\">Scar revision</a><a href=\"/procedures/burn-reconstruction/\">Burns &amp; post-burn reconstruction</a><a href=\"/procedures/hand-surgery/\">Hand surgery</a><a href=\"/procedures/microsurgery/\">Microsurgery</a><a href=\"/procedures/reconstructive-procedures/\">Reconstructive procedures</a></div>","<a class=\"nl-menu-title\" href=\"/body-sculpting/\">Explore Body Sculpting &amp; Weight Management →</a><div class=\"nl-menu-group\"><a href=\"/procedures/weight-management/\">Medical weight management</a></div><div class=\"nl-menu-group\"><a href=\"/procedures/jordi-shape/\">Jordi Shape body sculpting</a></div><div class=\"nl-menu-group\"><a href=\"/procedures/jordi-facial/\">Jordi Shape facial contouring</a></div><div class=\"nl-menu-group\"><a href=\"/procedures/ems/\">EMS or electromagnetic stimulation</a></div><div class=\"nl-menu-group\"><a href=\"/procedures/body-hifu/\">Body HIFU</a></div><div class=\"nl-menu-group\"><a href=\"/procedures/liposuction/\">Liposuction</a></div><div class=\"nl-menu-group\"><a href=\"/procedures/vaser-liposuction/\">VASER-assisted liposuction</a></div><div class=\"nl-menu-group\"><a href=\"/procedures/tummy-tuck/\">Tummy tuck (abdominoplasty)</a></div><div class=\"nl-menu-group\"><a href=\"/procedures/endolift/\">Endolift consultation</a></div>","<a class=\"nl-menu-title\" href=\"/concerns/\">Explore by Concern →</a><div class=\"nl-menu-group\"><a href=\"/concerns/#plastic-surgery\">Plastic Surgery</a><a href=\"/concerns/pigmentation/\">Pigmentation &amp; uneven skin tone</a><a href=\"/concerns/anti-ageing/\">Anti-ageing &amp; facial rejuvenation</a><a href=\"/concerns/acne-scars/\">Acne scars</a><a href=\"/concerns/other-scars/\">Surgical, traumatic &amp; burn scars</a><a href=\"/concerns/facial-fullness/\">Facial fullness &amp; contouring</a><a href=\"/concerns/body-fat/\">Body fat &amp; contouring</a><a href=\"/concerns/hair-loss/\">Hair loss &amp; thinning</a><a href=\"/concerns/unwanted-hair/\">Unwanted facial &amp; body hair</a><a href=\"/concerns/enlarged-breasts/\">Enlarged breasts</a><a href=\"/concerns/breast-volume/\">Loss of breast volume</a><a href=\"/concerns/male-breast/\">Gynaecomastia</a><a href=\"/concerns/loose-abdominal-skin/\">Loose abdominal skin</a><a href=\"/concerns/intimate-concerns/\">Intimate health concerns</a></div>","<a class=\"nl-menu-title\" href=\"/intimate-health/\">Explore Intimate Health →</a><div class=\"nl-menu-group\"><a href=\"/procedures/vaginal-tightening/\">Vaginal tightening consultation</a></div><div class=\"nl-menu-group\"><a href=\"/procedures/intimate-reconstruction/\">Intimate aesthetic &amp; reconstructive consultation</a></div>","<a class=\"nl-menu-title\" href=\"/technology/\">Explore Know Your Lasers →</a><div class=\"nl-menu-group\"><a href=\"/technology/tesoro-co2-fractional-ultra/\">TESORO CO₂ Fractional Ultra</a></div><div class=\"nl-menu-group\"><a href=\"/technology/tesoro-hifu-advanced/\">TESORO HIFU Advanced</a></div><div class=\"nl-menu-group\"><a href=\"/technology/tesoro-q-switch/\">TESORO Q-Switch</a></div><div class=\"nl-menu-group\"><a href=\"/technology/tesoro-laser-hair-removal/\">TESORO Laser Hair Removal</a></div><div class=\"nl-menu-group\"><a href=\"/technology/hydra-facial/\">Hydra Facial</a></div><div class=\"nl-menu-group\"><a href=\"/technology/jordi-shape/\">Jordi Shape Body Sculpt</a></div>"];
document.querySelectorAll(".nl-menu").forEach((m,i)=>{m.innerHTML=megaContents[i]||m.innerHTML});
/* Neo Morpha treatment discovery and session-only consultation shortlist. */
(()=>{
"use strict";
const header=document.querySelector(".nl-header"), nav=header?.querySelector(".nl-nav"), top=header?.querySelector(".nl-top");
if(!nav||!top)return;
const key="neo-treatment-plan-v1", bookingValue="Personalised treatment consultation", pathKey=p=>p.replace(/\/+$/,"")+"/";
const categories=[
 {title:"Facial aesthetics",groupNames:["Fillers & contour","Wrinkle relaxation","Threads & lifting","Skin boosters & biostimulators","Permanent makeup","Skin rejuvenation","PRP","Hair restoration"],visuals:[["/assets/visuals/facial-contour.webp","Facial contouring","/procedures/dermal-fillers/"],["/assets/visuals/ageing.webp","Expression & balance","/procedures/wrinkle-relaxation/"],["/assets/editorial/aptos.webp","APTOS threads","/procedures/aptos-threads/"],["/assets/editorial/babyglow.webp","Skin quality","/procedures/teoxane-babyglow/"],["/assets/visuals/pmu.webp","Brow & lip artistry","/procedures/permanent-makeup/"],["/assets/visuals/pigmentation.webp","Skin renewal","/procedures/skin-rejuvenation/"],["/assets/visuals/ageing.webp","PRP for skin","/procedures/facial-prp/"],["/assets/visuals/hair-care.webp","Hair restoration","/procedures/hair-restoration/"]]},
 {title:"Skin & hair",groupNames:["Skin rejuvenation","Hair restoration","Lasers & skin concerns"],merge:[[0],[1],[2,3,4,5,6]],visuals:[["/assets/visuals/pigmentation.webp","Clearer-looking skin","/procedures/skin-rejuvenation/"],["/assets/concerns/hair-loss.webp","Hair & scalp care","/procedures/hair-restoration/"],["/assets/concerns/acne-scars.webp","Skin texture & laser care","/procedures/fractional-co2/"]]},
 {title:"Plastic surgery",groupNames:["Face","Breast & male chest","Body contouring","Reconstruction"],visuals:[["/assets/visuals/facial-contour.webp","Facial surgery","/plastic-surgery/#face"],["/assets/concerns/male-breast.webp","Male chest & breast care","/procedures/gynaecomastia/"],["/assets/visuals/body-care.webp","Body contouring","/plastic-surgery/#body"],["/assets/concerns/other-scars.webp","Reconstructive care","/plastic-surgery/#reconstructive"]]},
 {title:"Body sculpting & weight management",groupNames:["Medical weight management","Non-surgical contouring","Surgical contouring"],merge:[[0],[1,2,3,4,8],[5,6,7]],visuals:[["/assets/visuals/body-care.webp","Weight management","/procedures/weight-management/"],["/assets/concerns/body-fat.webp","Body sculpting","/procedures/jordi-shape/"],["/assets/concerns/loose-abdominal-skin.webp","Surgical body contouring","/procedures/tummy-tuck/"]]},
 {title:"Explore by concern",groupNames:["Skin & hair concerns","Face & body concerns","Breast & male chest","Intimate health"],concerns:true,visuals:[["/assets/concerns/pigmentation.webp","Pigmentation & texture","/concerns/pigmentation/"],["/assets/concerns/facial-fullness.webp","Facial & body contours","/concerns/facial-fullness/"],["/assets/concerns/male-breast.webp","Gynaecomastia","/concerns/male-breast/"],["/assets/concerns/intimate-concerns.webp","Private consultation","/concerns/intimate-concerns/"]]},
 {title:"Intimate health",groupNames:["Private consultation"],merge:[[0,1]],visuals:[["/assets/concerns/intimate-concerns.webp","Intimate health","/intimate-health/"]]},
 {title:"Know your lasers",groupNames:["Skin & facial technology","Hair reduction","Facial & body devices"],merge:[[0,1,2],[3],[4,5]],visuals:[["/assets/concerns/acne-scars.webp","Laser & resurfacing","/technology/tesoro-co2-fractional-ultra/"],["/assets/concerns/unwanted-hair.webp","Laser hair reduction","/technology/tesoro-laser-hair-removal/"],["/assets/clinic/alice-hydrofacial.webp","Care technologies","/technology/hydra-facial/"]]}
];
const featured=[
 ["/assets/editorial/sculptra.webp","Sculptra & collagen","/procedures/sculptra-plla/"],
 ["/assets/concerns/acne-scars.webp","Acne scars","/concerns/acne-scars/"],
 ["/assets/concerns/enlarged-breasts.webp","Breast surgery","/plastic-surgery/#breast"],
 ["/assets/visuals/body-care.webp","Jordi Shape","/procedures/jordi-shape/"],
 ["/assets/concerns/hair-loss.webp","Hair loss","/concerns/hair-loss/"],
 ["/assets/clinic/clinic-reception.webp","Consult in confidence","/intimate-health/"],
 ["/assets/visuals/facial-contour.webp","HIFU","/technology/tesoro-hifu-advanced/"]
];
const aliases={
 "/procedures/thread-lift/":"/procedures/threads/",
 "/procedures/botulinum-toxin/":"/procedures/wrinkle-relaxation/",
 "/technology/tesoro-co2-fractional-ultra/":"/procedures/fractional-co2/",
 "/technology/tesoro-hifu-advanced/":"/procedures/hifu/",
 "/technology/tesoro-q-switch/":"/procedures/q-switch-laser/",
 "/technology/tesoro-laser-hair-removal/":"/procedures/laser-hair-reduction/",
 "/technology/hydra-facial/":"/procedures/hydra-facial/",
 "/technology/jordi-shape/":"/procedures/jordi-shape/"
};
const catalog=new Map();
const idFor=href=>aliases[pathKey(href)]||pathKey(href);
const canAdd=href=>/^\/(?:procedures|concerns|technology)\/[^/#]+\/$/.test(href);
const labelFor=(href,label)=>({
 "/procedures/threads/":"Threads & thread lift","/procedures/hifu/":"HIFU skin tightening",
 "/procedures/gynaecomastia/":"Gynaecomastia surgery","/procedures/fractional-co2/":"Fractional CO₂ resurfacing",
 "/procedures/jordi-shape/":"Jordi Shape body sculpting","/procedures/hydra-facial/":"Hydra Facial",
 "/procedures/q-switch-laser/":"Q-Switch laser","/procedures/laser-hair-reduction/":"Laser hair reduction"
}[href]||label);
function make(tag,cls,text){const el=document.createElement(tag);if(cls)el.className=cls;if(text!==undefined)el.textContent=text;return el}
function anchor(href,cls,label){const a=make("a",cls,label);a.href=href;return a}
function btn(cls,label){const b=make("button",cls,label);b.type="button";return b}
function info(a){const href=a.getAttribute("href"),label=a.textContent.trim();if(canAdd(href)){const id=idFor(href);if(!catalog.has(id))catalog.set(id,{id,href:id,label:labelFor(id,label)});}return{href,label,id:canAdd(href)?idFor(href):null}}
const menus=[...nav.querySelectorAll("[data-mega]")];
const extra=(href,label)=>info(anchor(href,"",label));
const data=menus.map((menu,i)=>{
 const panel=menu.querySelector(".nl-menu"),meta=categories[i],all=panel?.querySelector(".nl-menu-title");
 if(!panel||!meta||!all)return null;
 let groups=[...panel.querySelectorAll(".nl-menu-group")].map(group=>[...group.querySelectorAll("a[href]")].map(info));
 if(meta.concerns){const items=groups.flat();const by=(slugs)=>items.filter(item=>slugs.some(s=>item.href==="/concerns/"+s+"/"));groups=[
 by(["pigmentation","anti-ageing","acne-scars","other-scars","hair-loss","unwanted-hair"]),
 by(["facial-fullness","body-fat","loose-abdominal-skin"]),
 [...by(["enlarged-breasts","breast-volume","male-breast"]),...items.filter(item=>item.href.includes("#plastic-surgery"))],
 by(["intimate-concerns"])
 ]}else if(meta.merge)groups=meta.merge.map(indices=>indices.flatMap(n=>groups[n]||[]));
 if(i===0)groups[7].push(extra("/procedures/exosome-therapies/","Exosome therapy consultation"));
 if(i===1){groups[1].push(extra("/procedures/exosome-therapies/","Exosome therapy consultation"));groups[2].push(extra("/procedures/keloid-treatment/","Keloid treatment"))}
 if(i===2){groups[0].push(extra("/procedures/earlobe-repair/","Earlobe repair"));const breast=groups[1],at=breast.findIndex(x=>x.href==="/procedures/gynaecomastia/");if(at>0)breast.unshift(...breast.splice(at,1))}
 return {menu,panel,meta,groups,all:all.getAttribute("href"),i};
}).filter(Boolean);
// Preserve the shortlist even when a visitor adds an item on a dedicated page outside the menu.
const directoryCatalog=[["/concerns/facial-fullness/","Facial fullness & contouring"],["/concerns/body-fat/","Body fat & contouring"],["/concerns/enlarged-breasts/","Enlarged breasts"],["/concerns/anti-ageing/","Anti-ageing & facial rejuvenation"],["/concerns/hair-loss/","Hair loss & thinning"],["/concerns/breast-volume/","Loss of breast volume"],["/concerns/acne-scars/","Acne scars"],["/concerns/intimate-concerns/","Intimate health concerns"],["/concerns/male-breast/","Gynaecomastia"],["/concerns/unwanted-hair/","Unwanted facial & body hair"],["/concerns/pigmentation/","Pigmentation & uneven skin tone"],["/concerns/loose-abdominal-skin/","Loose abdominal skin"],["/concerns/other-scars/","Surgical, traumatic & burn scars"],["/procedures/aptos-threads/","APTOS® Threads"],["/procedures/arm-lift/","Arm lift"],["/procedures/blepharoplasty/","Blepharoplasty"],["/procedures/breast-lift/","Breast lift"],["/procedures/arthroscopy/","Arthroscopy & keyhole surgery"],["/procedures/breast-augmentation/","Breast augmentation"],["/procedures/body-hifu/","Body HIFU"],["/procedures/body-contouring-surgery/","Body contouring surgery"],["/procedures/botulinum-toxin/","Botulinum Toxin"],["/procedures/chin-enhancement/","Chin enhancement"],["/procedures/crows-feet/","Crow’s feet"],["/procedures/breast-reduction/","Breast reduction"],["/procedures/collagen-stimulating-threads/","Collagen-stimulating threads"],["/procedures/calcium-hydroxyapatite/","Calcium hydroxyapatite biostimulators"],["/procedures/cheek-enhancement/","Cheek enhancement"],["/procedures/dermal-fillers/","Dermal Fillers"],["/procedures/earlobe-repair/","Earlobe repair in Ranchi"],["/procedures/chemical-peels/","Chemical peels"],["/procedures/endolift/","Endolift consultation"],["/procedures/burn-reconstruction/","Burns & post-burn reconstruction"],["/procedures/ems/","EMS or electromagnetic stimulation"],["/procedures/gfc/","Growth Factor Concentrate (GFC)"],["/procedures/gynaecomastia/","Gynaecomastia surgery"],["/procedures/fractional-co2/","Fractional CO₂ resurfacing"],["/procedures/frown-lines/","Frown lines"],["/procedures/facial-fat-grafting/","Facial fat grafting"],["/procedures/facelift/","Facelift"],["/procedures/facial-volume-restoration/","Facial volume restoration"],["/procedures/forehead-lines/","Forehead lines"],["/procedures/exosome-therapies/","Exosome-based therapies"],["/procedures/facial-prp/","Facial PRP"],["/procedures/hair-fillers/","Hair fillers"],["/procedures/facial-lifting/","Facial lifting"],["/procedures/hifu/","HIFU skin tightening"],["/procedures/jordi-shape/","Jordi Shape body sculpting"],["/procedures/jawline-contouring/","Jawline contouring"],["/procedures/intralesional-steroid/","Intralesional corticosteroid treatment"],["/procedures/hand-surgery/","Hand surgery"],["/procedures/hair-restoration/","Hair Restoration"],["/procedures/keloid-treatment/","Keloid treatment in Ranchi"],["/procedures/jawline-definition/","Jawline definition"],["/procedures/hydra-facial/","Hydra Facial"],["/procedures/jordi-facial/","Jordi Shape facial contouring"],["/procedures/hair-transplantation/","Hair transplantation"],["/procedures/intimate-reconstruction/","Intimate aesthetic & reconstructive consultation"],["/procedures/permanent-makeup/","Permanent Makeup (PMU/SPMU)"],["/procedures/laser-hair-reduction/","Laser hair reduction"],["/procedures/knee-replacement/","Knee & hip replacement"],["/procedures/liposuction/","Liposuction"],["/procedures/prp-hair/","PRP for hair"],["/procedures/microneedling/","Microneedling"],["/procedures/polynucleotides-pdrn/","Polynucleotides & PDRN"],["/procedures/masseter-treatment/","Masseter treatment"],["/procedures/microsurgery/","Microsurgery"],["/procedures/lip-enhancement/","Lip enhancement"],["/procedures/lip-blush/","Permanent lip blush"],["/procedures/microblading/","Eyebrow microblading"],["/procedures/prp/","Platelet-Rich Plasma (PRP)"],["/procedures/skin-rejuvenation-protocols/","Skin rejuvenation protocols"],["/procedures/q-switch-laser/","Q-Switch laser"],["/procedures/prp-skin-rejuvenation/","PRP for skin rejuvenation"],["/procedures/skin-rejuvenation/","Skin Rejuvenation"],["/procedures/scar-revision/","Scar revision"],["/procedures/skin-boosters/","Skin boosters"],["/procedures/skin-boosters-biostimulators/","Skin Boosters & Biostimulators"],["/procedures/sculptra-plla/","Sculptra & PLLA biostimulators"],["/procedures/rhinoplasty/","Rhinoplasty"],["/procedures/reconstructive-procedures/","Reconstructive procedures"],["/procedures/prp-scars/","PRP and selected scar treatments"],["/procedures/wrinkle-relaxation/","Selected facial rejuvenation"],["/procedures/vaginal-tightening/","Vaginal tightening consultation"],["/procedures/weight-management/","Medical weight management"],["/procedures/threads/","Threads"],["/procedures/thigh-lift/","Thigh lift"],["/procedures/vaser-liposuction/","VASER-assisted liposuction"],["/procedures/teoxane-babyglow/","TEOXANE babyGLOW™"],["/procedures/tummy-tuck/","Tummy tuck (abdominoplasty)"],["/procedures/thread-lift/","Thread lift"],["/technology/tesoro-hifu-advanced/","TESORO HIFU Advanced"],["/technology/hydra-facial/","Alice Hydrofacial"],["/technology/jordi-shape/","Jordi Shape Body Sculpt"],["/technology/tesoro-co2-fractional-ultra/","TESORO CO₂ Fractional Ultra"],["/technology/tesoro-q-switch/","TESORO Q-Switch"],["/technology/tesoro-laser-hair-removal/","TESORO Laser Hair Removal"]];
for(const [href,label] of directoryCatalog){const id=idFor(href);if(!catalog.has(id))catalog.set(id,{id,href:id,label:labelFor(id,label)})}
const current=pathKey(location.pathname);
const detailPage=canAdd(current)&&document.querySelector("main h1");
if(detailPage&&!catalog.has(idFor(current)))catalog.set(idFor(current),{id:idFor(current),href:current,label:labelFor(idFor(current),detailPage.textContent.trim())});
function readSelection(){try{const parsed=JSON.parse(sessionStorage.getItem(key)||"[]");if(Array.isArray(parsed))return [...new Set(parsed.filter(id=>typeof id==="string"&&canAdd(id)&&catalog.has(id)))].slice(0,30)}catch{}return []}
let selection=readSelection();
const count=make("span","nm-plan-count","0");
const entry=btn("nm-plan-entry","");
const bag=make("span","nm-bag-icon");bag.setAttribute("aria-hidden","true");
entry.append(bag,make("span","nm-plan-word","My plan"),count);
entry.setAttribute("aria-haspopup","dialog");entry.setAttribute("aria-label","My treatment plan");entry.setAttribute("aria-controls","nm-plan-dialog");
top.insertBefore(entry,top.querySelector(".nl-menu-toggle")||null);
const notice=make("div","nm-plan-notice");notice.setAttribute("role","status");notice.setAttribute("aria-live","polite");document.body.append(notice);
let noticeTimer;
const dialog=make("dialog","nm-plan-dialog");dialog.id="nm-plan-dialog";dialog.setAttribute("aria-labelledby","nm-plan-title");
const drawerHead=make("div","nm-plan-head"),title=make("h2","","My treatment plan");title.id="nm-plan-title";
const close=btn("nm-plan-close","×");close.setAttribute("aria-label","Close treatment plan");drawerHead.append(title,close);
const intro=make("p","nm-plan-intro","Save the treatments or concerns you would like to discuss with Dr. Neha Mookim.");
const list=make("div","nm-plan-list"),empty=make("p","nm-plan-empty","Your plan is empty. Explore a treatment category and select + to add an interest.");
const footer=make("div","nm-plan-actions"),privacy=make("p","nm-plan-note","Your shortlist stays in this browser tab until you choose to share it. Treatments, combinations and pricing are confirmed after clinical assessment.");
const clear=btn("nm-plan-clear","Clear plan");
const book=anchor("/appointments/?plan=1","nm-plan-primary","Request a consultation");
const send=anchor("#","nm-plan-secondary","Share selected treatments via WhatsApp");send.target="_blank";send.rel="noopener noreferrer";
const prices=anchor("/treatments-directory/#treatment-pricing","nm-plan-price","View clinic treatment prices");
const continueBtn=btn("nm-plan-secondary","Continue exploring");
footer.append(book,send,prices,clear,continueBtn,privacy);
dialog.append(drawerHead,intro,list,empty,footer);document.body.append(dialog);
let previousFocus=null;
function closeDrawer(){if(dialog.open)dialog.close()}
function openDrawer(){previousFocus=document.activeElement;menus.forEach(m=>m.open=false);nav.classList.remove("is-open");header.querySelector(".nl-menu-toggle")?.setAttribute("aria-expanded","false");if(!dialog.open){dialog.showModal();document.body.classList.add("nm-plan-open");close.focus()}}
entry.addEventListener("click",openDrawer);close.addEventListener("click",closeDrawer);continueBtn.addEventListener("click",closeDrawer);
dialog.addEventListener("close",()=>{document.body.classList.remove("nm-plan-open");if(previousFocus?.isConnected&&previousFocus.getClientRects().length)previousFocus.focus();else entry.focus()});
dialog.addEventListener("click",e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)closeDrawer()}});
function toggleItem(id){
 const item=catalog.get(id);if(!item)return;
 const exists=selection.includes(id);
 if(!exists&&selection.length>=30){flash("Your plan has 30 interests. Remove an item before adding another.");return}
 selection=exists?selection.filter(x=>x!==id):[...selection,id];persist();sync();flash((exists?"Removed: ":"Added to plan: ")+item.label);
}
function flash(text){notice.textContent=text;notice.classList.add("is-visible");clearTimeout(noticeTimer);noticeTimer=setTimeout(()=>notice.classList.remove("is-visible"),3200)}
function persist(){try{sessionStorage.setItem(key,JSON.stringify(selection))}catch{}}
clear.addEventListener("click",()=>{selection=[];persist();sync();flash("Treatment plan cleared");continueBtn.focus()});
function addButton(item,full=false){
 const b=btn(full?"button outline nm-add-treatment":"nm-add","");b.dataset.nmAdd=item.id;b.dataset.nmFull=full?"1":"0";b.addEventListener("click",()=>toggleItem(item.id));return b
}
function labels(){return selection.map(id=>catalog.get(id)?.label).filter(Boolean)}
function refreshButton(b){const label=catalog.get(b.dataset.nmAdd)?.label;if(!label)return;const on=selection.includes(b.dataset.nmAdd);b.textContent=b.dataset.nmFull==="1"?(on?"✓ In my plan":"＋ Add to my plan"):(on?"✓":"+");b.setAttribute("aria-pressed",String(on));b.setAttribute("aria-label",(on?"Remove ":"Add ")+label+(on?" from my plan":" to my plan"));b.title=(on?"Remove from plan":"Add to plan")}
function refreshBooking(){
 const service=document.getElementById("service"),form=document.getElementById("booking-form");if(!form||!service)return;
 let option=[...service.options].find(o=>o.value===bookingValue);
 if(!option){option=new Option(bookingValue,bookingValue);service.add(option,1)}
 option.disabled=!selection.length;
 if(!selection.length&&service.value===bookingValue){service.value="General consultation";service.dispatchEvent(new Event("change",{bubbles:true}))}
 let panel=document.getElementById("nm-booking-plan");
 if(!panel){panel=make("div","nm-booking-plan");panel.id="nm-booking-plan";service.closest("label").after(panel)}
 const active=service.value===bookingValue&&selection.length>0;panel.hidden=!active;
 if(active){panel.replaceChildren(make("strong","","Your treatment interests"),make("p","",labels().join(" · ")),make("p","nm-plan-note","A consented appointment request is saved as a personalised treatment consultation. To share your full shortlist with reception, send the prefilled WhatsApp message after submitting."));const edit=btn("nm-inline-button","Edit my plan");edit.addEventListener("click",openDrawer);panel.append(edit)}
}
function sync(){
 count.textContent=String(selection.length);
 entry.setAttribute("aria-label","My treatment plan, "+selection.length+" selected");
 document.querySelectorAll("[data-nm-add]").forEach(refreshButton);
 list.replaceChildren();empty.hidden=selection.length!==0;
 selection.forEach(id=>{const item=catalog.get(id);if(!item)return;const row=make("div","nm-plan-item"),copy=make("div"),a=anchor(item.href,"nm-plan-item-name",item.label),type=make("span","nm-item-type",id.startsWith("/concerns/")?"Concern for discussion":"Treatment for discussion"),remove=btn("nm-plan-remove","Remove");remove.setAttribute("aria-label","Remove "+item.label);remove.addEventListener("click",()=>{toggleItem(id);(list.querySelector(".nm-plan-remove")||continueBtn).focus()});copy.append(a,type);row.append(copy,remove);list.append(row)});
 book.hidden=send.hidden=clear.hidden=!selection.length;
 send.href="https://wa.me/918292682859?text="+encodeURIComponent("Hello Clinique Neo Morpha. I would like to discuss these treatment interests with Dr. Neha Mookim:\n"+labels().map(x=>"• "+x).join("\n")+"\nPlease advise consultation availability and suitability.");
 refreshBooking();
}
function picture(spec,secondary=false){
 const link=anchor(spec[2],"nm-visual-card",""),frame=make("div","nm-visual-frame"),img=make("img");img.alt="";img.loading="lazy";img.decoding="async";img.width=320;img.height=390;img.src=spec[0];frame.append(img);img.addEventListener("error",()=>{img.hidden=true;frame.classList.add("nm-visual-fallback")},{once:true});link.append(frame,make("span","nm-visual-label",spec[1]));if(secondary)link.classList.add("nm-visual-secondary");return link
}
data.forEach(({menu,panel,meta,groups,all,i})=>{
 panel.classList.add("nm-mega");panel.replaceChildren();
 const head=make("div","nm-mega-head"),headCopy=make("div","nm-mega-heading");
 headCopy.append(make("span","nm-mega-kicker","Discover treatments"),make("h2","",meta.title));
 const search=make("input","nm-mega-search");search.type="search";search.placeholder="Search this collection";search.setAttribute("aria-label","Search "+meta.title);search.autocomplete="off";
 const closeMenu=btn("nm-mega-close","×");closeMenu.setAttribute("aria-label","Close "+meta.title+" menu");closeMenu.addEventListener("click",()=>{menu.open=false;menu.querySelector("summary")?.focus()});
 const headActions=make("div","nm-mega-head-actions");headActions.append(search,closeMenu);head.append(headCopy,headActions);
 const columns=make("div","nm-mega-columns"),rail=make("div","nm-mega-rail"),content=make("div","nm-mega-content"),visual=make("div","nm-mega-visuals"),rows=make("div","nm-mega-rows"),subhead=make("h3","nm-mega-subheading"),hint=make("p","nm-mega-hint","Select + to save a treatment to your plan.");
 const groupBtns=meta.groupNames.map((name,index)=>{const b=btn("nm-group",name);b.setAttribute("aria-pressed","false");b.addEventListener("click",()=>{search.value="";show(index);});rail.append(b);return b});
 rail.append(anchor(all,"nm-mega-view-all","View entire collection"));
 content.append(subhead,hint,rows);
 columns.append(rail,content,visual);
 const bottom=make("div","nm-mega-footer"),viewPlan=btn("nm-footer-plan","View my plan");viewPlan.addEventListener("click",openDrawer);
 bottom.append(make("span","","Every treatment begins with an individual assessment."),viewPlan);
 panel.append(head,columns,bottom);
 let active=-1,rendered=false;
 function show(index,query=""){
  active=index;groupBtns.forEach((b,j)=>b.setAttribute("aria-pressed",String(j===index&&!query)));
  subhead.textContent=query?"Search results":meta.groupNames[index];
  const list=query?[...new Map(groups.flat().filter(x=>x.label.toLocaleLowerCase().includes(query)).map(x=>[x.href,x])).values()]:(groups[index]||[]);
  rows.replaceChildren();
  if(!list.length)rows.append(make("p","nm-no-result","No matching treatments in this collection."));
  list.forEach(item=>{const row=make("div","nm-treatment-row"),a=anchor(item.href,"nm-treatment-link",item.label);row.append(a);if(item.id)row.append(addButton(item));else row.append(make("span","nm-treatment-info","View"));rows.append(row)});
  if(!query){visual.replaceChildren(picture(meta.visuals[index]||featured[i]),picture(featured[i],true))}
  rows.querySelectorAll("[data-nm-add]").forEach(refreshButton);
 }
 search.addEventListener("input",()=>{const query=search.value.trim().toLocaleLowerCase();show(active<0?0:active,query)});
 menu.addEventListener("toggle",()=>{if(menu.open&&!rendered){rendered=true;show(0)}});
 // Keep the full collection accessible even before opening the dropdown.
 if(menu.open){rendered=true;show(0)}
});
// The treatment directory also supports direct additions without changing its existing filters or prices.
for(const link of document.querySelectorAll("#directory-list>a[data-search-item]")){
 const href=link.getAttribute("href");if(!canAdd(href))continue;
 const item=catalog.get(idFor(href));if(!item)continue;
 const row=make("div","nm-directory-entry");link.before(row);row.append(link,addButton(item));
 row.setAttribute("data-nm-directory-row","");
}
const cta=document.querySelector("main .nl-page-hero .nl-cta");
if(detailPage&&cta&&catalog.has(idFor(current)))cta.append(addButton(catalog.get(idFor(current)),true));
const homeExplore=document.querySelector(".clinic-home-hero .nl-cta");
if(homeExplore){const b=btn("button outline nm-hero-explore","Discover treatments");b.addEventListener("click",()=>{const t=header.querySelector(".nl-menu-toggle");if(t&&getComputedStyle(t).display!=="none"&&!nav.classList.contains("is-open"))t.click();const m=menus[0];if(m){m.open=true;m.querySelector("summary")?.focus({preventScroll:true});}});const old=homeExplore.querySelector('a[href="/concerns/"]');if(old)old.replaceWith(b);else homeExplore.prepend(b)}
const service=document.getElementById("service");
if(service){refreshBooking();if(new URLSearchParams(location.search).get("plan")==="1"&&selection.length)service.value=bookingValue;service.addEventListener("change",refreshBooking)}
window.NeoTreatmentPlan={bookingLabels:()=>service?.value===bookingValue?labels():[]};
window.addEventListener("pageshow",e=>{if(e.persisted){selection=readSelection();sync()}});
sync();
})();

"use strict";const CLINIC_PHONE="918292682859";const nav=document.querySelector(".nl-nav"),toggle=document.querySelector(".nl-menu-toggle"),menus=[...document.querySelectorAll("[data-mega]")];toggle.addEventListener("click",()=>{const open=nav.classList.toggle("is-open");toggle.setAttribute("aria-expanded",String(open))});menus.forEach(m=>{m.addEventListener("toggle",()=>{if(m.open)menus.filter(x=>x!==m).forEach(x=>x.open=false)});/* Native details support click, tap and keyboard; menu remains open until dismissed. */});document.addEventListener("keydown",e=>{if(e.key==="Escape"){menus.forEach(x=>x.open=false);nav.classList.remove("is-open");toggle.setAttribute("aria-expanded","false")}});document.addEventListener("click",e=>{if(!e.target.closest(".nl-header"))menus.forEach(x=>x.open=false)});document.querySelectorAll('[role="tablist"]').forEach(bar=>{const tabs=[...bar.querySelectorAll('[role="tab"]')];const select=tab=>{tabs.forEach(t=>{const active=t===tab;t.setAttribute("aria-selected",String(active));t.tabIndex=active?0:-1;document.getElementById(t.getAttribute("aria-controls")).hidden=!active})};tabs.forEach((t,i)=>{t.addEventListener("click",()=>select(t));t.addEventListener("keydown",e=>{if(["ArrowLeft","ArrowRight","Home","End"].includes(e.key)){e.preventDefault();const n=e.key==="Home"?0:e.key==="End"?tabs.length-1:(i+(e.key==="ArrowRight"?1:-1)+tabs.length)%tabs.length;select(tabs[n]);tabs[n].focus()}})});select(tabs[0])});document.querySelectorAll("[data-print]").forEach(b=>b.addEventListener("click",()=>window.print()));const search=document.querySelector("#directory-search");if(search){const cards=[...document.querySelectorAll("[data-search-item]")];const filter=()=>{let count=0;const term=search.value.trim().toLowerCase();cards.forEach(x=>{const hidden=!x.textContent.toLowerCase().includes(term);x.hidden=hidden;const row=x.closest("[data-nm-directory-row]");if(row)row.hidden=hidden;if(!hidden)count++});document.querySelector("#directory-count").textContent=count+" results"};search.addEventListener("input",filter);filter()}if(document.getElementById("booking-form")){const service=document.getElementById("service"), doctor=document.getElementById("doctor"), date=document.getElementById("date"), time=document.getElementById("time");
const CONSULTATION_MINUTES=30;
const CONSULTATION_HOURS={
  "Dr. Neha Mookim":[[9*60,10*60],[16*60,20*60]]
};
function formatTime(minutes) {
  const h=Math.floor(minutes/60), m=minutes%60;
  return (h%12||12)+":"+String(m).padStart(2,"0")+" "+(h>=12?"PM":"AM");
}
function preferredSlots(selectedDoctor, selectedDate, now=Date.now()) {
  if(!selectedDoctor||!selectedDate) return [];
  const windows=selectedDoctor==="No preference"?Object.values(CONSULTATION_HOURS).flat():CONSULTATION_HOURS[selectedDoctor]||[];
  const starts=new Set();
  for(const [start,end] of windows) for(let minute=start;minute+CONSULTATION_MINUTES<=end;minute+=CONSULTATION_MINUTES) {
    const iso=String(Math.floor(minute/60)).padStart(2,"0")+":"+String(minute%60).padStart(2,"0");
    if(new Date(selectedDate+"T"+iso+":00+05:30").getTime()>now) starts.add(minute);
  }
  return [...starts].sort((a,b)=>a-b);
}
function refreshSlots(){
  const previous=time.value, slots=preferredSlots(doctor.value,date.value);
  time.replaceChildren(new Option(!doctor.value||!date.value?"Select a doctor and date":slots.length?"Select a time":"No remaining slots; choose another date",""));
  for(const minute of slots) {
    const slot=formatTime(minute)+" – "+formatTime(minute+CONSULTATION_MINUTES);
    time.add(new Option(slot,slot));
  }
  time.disabled=!slots.length;
  if([...time.options].some(option=>option.value===previous))time.value=previous;
  time.setCustomValidity("");
}
function setDoctor() {
  if(service.value) doctor.value="Dr. Neha Mookim";
  refreshSlots();
}
service.addEventListener("change",setDoctor);
document.querySelectorAll("[data-book]").forEach(b=>b.addEventListener("click",()=>{service.value=b.dataset.book;setDoctor();location.hash="booking";}));
function indianDate(offset=0) {
  const now=new Date(Date.now()+offset*86400000);
  return new Intl.DateTimeFormat("en-CA",{timeZone:"Asia/Kolkata",year:"numeric",month:"2-digit",day:"2-digit"}).format(now);
}
date.min=indianDate();date.max=indianDate(90);
doctor.addEventListener("change",refreshSlots);date.addEventListener("change",refreshSlots);refreshSlots();
const bookingForm=document.getElementById("booking-form");
let bookingRequestId="", bookingFingerprint="", bookingSaved=false, bookingSending=false;
bookingForm.addEventListener("input",()=>{if(bookingSending)return;bookingSaved=false;const button=bookingForm.querySelector("button[type=submit]");button.disabled=false;button.textContent="Submit appointment request";const result=document.getElementById("form-result");result.hidden=true;result.replaceChildren()});
bookingForm.addEventListener("submit",async e=>{
  e.preventDefault();
  if(bookingSending||bookingSaved)return;
  const data=new FormData(bookingForm), mobile=String(data.get("patient-phone")).trim(), name=String(data.get("name")).trim(), phoneDigits=mobile.replace(/\D/g,"");
  if(phoneDigits.length<10||phoneDigits.length>15){document.getElementById("patient-phone").setCustomValidity("Please enter a valid mobile number.");document.getElementById("patient-phone").reportValidity();return}
  if(name.length<2){document.getElementById("patient-name").setCustomValidity("Please enter your full name.");document.getElementById("patient-name").reportValidity();return}
  if(date.value<indianDate() || date.value>indianDate(90)){date.setCustomValidity("Choose a date within the next 90 days.");date.reportValidity();return}
  const validTimes=preferredSlots(doctor.value,date.value).map(minute=>formatTime(minute)+" – "+formatTime(minute+CONSULTATION_MINUTES));
  if(!validTimes.includes(time.value)){refreshSlots();const result=document.getElementById("form-result");result.hidden=false;result.textContent="Please choose an available preferred time on your selected date. Reception confirms the final appointment.";return}
  const formattedDate=new Intl.DateTimeFormat("en-IN",{dateStyle:"long",timeZone:"Asia/Kolkata"}).format(new Date(date.value+"T12:00:00+05:30"));
  const planInterests=window.NeoTreatmentPlan?.bookingLabels()||[];
   const message=["Hello Clinique Neo Morpha, I would like to request a consultation.","Name: "+name,"Mobile: "+mobile,"Service: "+service.value,...(planInterests.length?["Treatment interests: "+planInterests.join("; ")]:[]),"Doctor: "+doctor.value,"Preferred date: "+formattedDate,"Preferred time: "+time.value,"Please confirm availability and appointment details. Thank you."].join("\n");
  const result=document.getElementById("form-result"),submitButton=bookingForm.querySelector("button[type=submit]");
  const whatsApp="https://wa.me/"+CLINIC_PHONE+"?text="+encodeURIComponent(message);
  result.hidden=false;
  const showWhatsApp=(notice,label)=>{
    result.replaceChildren(document.createTextNode(notice+" "));
    const link=document.createElement("a");link.href=whatsApp;link.target="_blank";link.rel="noopener noreferrer";link.textContent=label;link.className="button";link.style.cssText="display:inline-flex;margin:12px 0 0";result.appendChild(document.createElement("br"));result.appendChild(link);
  };
  if(bookingForm.querySelector('input[name="consent"][data-crm-consent]')?.checked!==true){
    showWhatsApp("Your browser has an older booking form. Please refresh this page to submit your request to our clinic; alternatively you can contact reception directly.","Contact reception on WhatsApp");
    return;
  }
  const payload={kind:"Appointment",name,phone:mobile,service:service.value,doctor:doctor.value,date:date.value,time:time.value.split(/\s+[–-]\s+/)[0],consent:true,website:String(data.get("website")||"")};
  const fingerprint=JSON.stringify(payload);
  if(fingerprint!==bookingFingerprint){bookingFingerprint=fingerprint;bookingRequestId=crypto.randomUUID()}
  bookingSending=true;submitButton.disabled=true;submitButton.textContent="Saving request…";result.textContent="Saving your request. Please wait before opening WhatsApp.";
  const controls=[...bookingForm.querySelectorAll("input, select")].filter(el=>!el.disabled);controls.forEach(el=>el.disabled=true);
  try{
    await window.NeoMorphaCRM.submitLead({...payload,requestId:bookingRequestId});
    bookingSaved=true;submitButton.textContent="Request saved";
    showWhatsApp("Your appointment request has been saved successfully. Reception will confirm your appointment. You may also send your request to reception on WhatsApp.","Open WhatsApp");
  }catch{
    submitButton.textContent="Retry appointment request";
    showWhatsApp("We could not verify that your request was saved. Please retry before leaving this page, or contact reception directly.","Contact reception on WhatsApp");
  }finally{
    controls.forEach(el=>el.disabled=false);bookingSending=false;submitButton.disabled=bookingSaved;
  }
});
["patient-phone","patient-name","date"].forEach(id=>document.getElementById(id).addEventListener("input",e=>e.target.setCustomValidity("")));

const initial=new URLSearchParams(location.search).get("service");if(initial&&[...service.options].some(o=>o.value===initial)){service.value=initial;setDoctor();}}
document.querySelectorAll("[data-product]").forEach(button=>button.addEventListener("click",()=>{
  const message="Hello Clinique Neo Morpha, I would like to enquire about "+button.dataset.product+". Could you please confirm suitable products, availability and pricing?";
  window.open("https://wa.me/"+CLINIC_PHONE+"?text="+encodeURIComponent(message),"_blank","noopener,noreferrer");
}));

// Manufacturer imagery degrades to a text-only panel if an external source is unavailable.
document.querySelectorAll(".equipment-figure img").forEach(img=>{const loaded=()=>{if(img.naturalWidth>0)img.dataset.loaded="true";};img.addEventListener("load",loaded);img.addEventListener("error",()=>img.remove());if(img.complete){if(img.naturalWidth>0)loaded();else img.remove();}});

const stage=document.querySelector(".star-stage");if(stage){const slides=[...stage.querySelectorAll("[data-slide]")], dots=[...stage.querySelectorAll("[data-star-dot]")], pause=stage.querySelector("[data-star-pause]");let active=0,timer=null,paused=matchMedia("(prefers-reduced-motion: reduce)").matches;function draw(n){active=(n+slides.length)%slides.length;slides.forEach((s,i)=>{s.hidden=i!==active;s.classList.toggle("active",i===active)});dots.forEach((d,i)=>d.setAttribute("aria-current",String(i===active)))}function stop(){if(timer)clearInterval(timer);timer=null}function start(){stop();if(!paused&&!document.hidden)timer=setInterval(()=>draw(active+1),6200)}function reset(n){draw(n);start()}function togglePause(){paused=!paused;pause.textContent=paused?"Play":"Pause";pause.setAttribute("aria-label",paused?"Play carousel":"Pause carousel");start()}stage.querySelector("[data-star-prev]").addEventListener("click",()=>reset(active-1));stage.querySelector("[data-star-next]").addEventListener("click",()=>reset(active+1));dots.forEach((d,i)=>d.addEventListener("click",()=>reset(i)));pause.addEventListener("click",togglePause);stage.addEventListener("mouseenter",()=>{if(!stage.classList.contains("ed-stage"))stop()});stage.addEventListener("mouseleave",start);stage.addEventListener("focusin",stop);stage.addEventListener("focusout",e=>{if(!stage.contains(e.relatedTarget))start()});stage.addEventListener("keydown",e=>{if(e.key==="ArrowLeft"||e.key==="ArrowRight"){e.preventDefault();reset(active+(e.key==="ArrowLeft"?-1:1))}});document.addEventListener("visibilitychange",start);if(paused){pause.textContent="Play";pause.setAttribute("aria-label","Play carousel")}start()}

/* Put the doctors directory before Facial Aesthetics in the shared main navigation. */
document.querySelectorAll(".nl-secondary a[href='/doctors/'],.nl-mobile-secondary a[href='/doctors/']").forEach(link=>link.remove());
document.querySelectorAll(".nl-nav > .nl-wrap").forEach(group=>{let link=group.querySelector(".nl-nav-doctors");if(!link){link=document.createElement("a");link.className="nl-nav-doctors";link.href="/doctors/";link.textContent="Know Your Doctors";}group.prepend(link);if(location.pathname.startsWith("/doctors/"))link.setAttribute("aria-current","page")});

/* Keep a single, discreet media disclosure instead of repeating visible
   captions under every photograph and explainer. Preserve the original
   semantic captions and functional links for screen readers. */
(()=>{
 const captions=[...document.querySelectorAll("main figure figcaption:not(#clinic-film-caption), main .nl-img-note, main video + .nl-microcopy, main .star-video-embed + .nl-microcopy, main .ed-disclaimer")];
 const text=captions.map(node=>node.textContent.trim()).join(" ");
 const hasIllustrations=/illustrat|editorial|not a patient|not patient footage/i.test(text);
 const hasManufacturer=/catalogue|manufacturer/i.test(text);
 const footer=document.querySelector(".nl-footer > .nl-wrap");
 if(!footer||(!hasIllustrations&&!hasManufacturer)||footer.querySelector(".media-information"))return;
 const details=document.createElement("details");details.className="media-information";
 const summary=document.createElement("summary");summary.textContent="Media information";
 const note=document.createElement("p");
 note.textContent=[hasIllustrations?"Editorial images and animations are illustrative, not clinic patient results.":"",hasManufacturer?"Some equipment images and videos are manufacturer reference material.":""].filter(Boolean).join(" ");
 details.append(summary,note);footer.append(details);
})()

;document.addEventListener("click",function(event){
 const link=event.target.closest("a[data-nl-video][data-nl-provider]");
 if(!link||event.defaultPrevented||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey||event.button!==0)return;
 const id=link.dataset.nlVideo,provider=link.dataset.nlProvider;
 const player=link.closest(".nl-authentic-player");if(!player)return;
 let src;if(provider==="youtube"&&/^[A-Za-z0-9_-]{11}$/.test(id))src="https://www.youtube-nocookie.com/embed/"+id+"?autoplay=1&playsinline=1&rel=0";
 else if(provider==="vimeo"&&/^\d+$/.test(id))src="https://player.vimeo.com/video/"+id+"?autoplay=1&dnt=1";
 else return;
 const frame=document.createElement("iframe");frame.src=src;
 frame.title=link.getAttribute("aria-label").replace(/^Play /,"");frame.allow="accelerometer; autoplay; encrypted-media; picture-in-picture; fullscreen";frame.allowFullscreen=true;frame.referrerPolicy="strict-origin-when-cross-origin";frame.setAttribute("tabindex","0");
 event.preventDefault();player.replaceChildren(frame);frame.focus();
});
