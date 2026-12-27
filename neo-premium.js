/* Load the same contact bar on every premium patient-facing page. */
(()=>{if(document.getElementById("neo-contact-bar-loader"))return;const script=document.createElement("script");script.id="neo-contact-bar-loader";script.src="/neo-contact-bar.js?v=treatment-boutique-20261228";script.async=true;document.head.appendChild(script)})();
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
if(!window.neoBookingTag)gtag("consent","default",{ad_storage:"denied",ad_user_data:"denied",ad_personalization:"denied",analytics_storage:"denied",wait_for_update:500});
function adsConsent(on){const v=on?"granted":"denied";gtag("consent","update",{ad_storage:v,ad_user_data:v,ad_personalization:"denied",analytics_storage:v})}
if(consented())adsConsent(true);
if(!window.neoBookingTag)(()=>{const sc=document.createElement("script");sc.async=true;sc.src="https://www.googletagmanager.com/gtag/js?id="+ADS_ID;document.head.appendChild(sc);gtag("js",new Date());gtag("config",ADS_ID)})();
/* Meta Pixel: loads with consent revoked; cookies and events only after the visitor allows. No personal or medical details are sent. */
const META_PIXEL="1449614477378872";
(()=>{if(window.fbq)return;const n=window.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!window._fbq)window._fbq=n;n.push=n;n.loaded=true;n.version="2.0";n.queue=[];const sc=document.createElement("script");sc.async=true;sc.src="https://connect.facebook.net/en_US/fbevents.js";document.head.appendChild(sc)})();
fbq("consent",consented()?"grant":"revoke");fbq("init",META_PIXEL);fbq("track","PageView");
function metaConsent(on){try{fbq("consent",on?"grant":"revoke");if(on)fbq("track","PageView")}catch{}}
const sentBookings=new Set();
function conversion(kind,record){
 try{
  if(kind!=="appointment")gtag("event","conversion",{send_to:CONV[kind]});
  else if(record?.kind==="Appointment"&&record.consent===true&&consented()&&!sentBookings.has(record.requestId)){
   window.neoConversionState="Event queued";
   gtag("event","conversion",{send_to:CONV.appointment,transaction_id:record.requestId,value:1,currency:"INR",event_callback:()=>{window.neoConversionState="Event callback received"}});
   sentBookings.add(record.requestId);
  }
 }catch{}
 try{fbq("track",kind==="appointment"?"Lead":"Contact")}catch{}
}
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
 conversion("appointment",record);return r;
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

// The initial catalogue is generated from the published treatment-pricing table.
// On first use the actual table is refreshed, so changes to clinic prices take precedence.
let rateRows=[{"id":"price:consultation","label":"Consultation","category":"Consultation","price":"₹800","amount":800,"starting":false},{"id":"price:dermal-fillers","label":"Dermal fillers","category":"Fillers & skin boosters","price":"From ₹15,000","amount":15000,"starting":true},{"id":"price:skin-boosters-regular","label":"Skin boosters (regular)","category":"Fillers & skin boosters","price":"₹8,000","amount":8000,"starting":false},{"id":"price:teoxane-baby-glow","label":"TEOXANE Baby Glow","category":"Fillers & skin boosters","price":"₹20,000","amount":20000,"starting":false},{"id":"price:glow-tox","label":"Glow Tox","category":"Fillers & skin boosters","price":"₹10,000","amount":10000,"starting":false},{"id":"price:botox-upper-face","label":"Botox – upper face","category":"Botox & wrinkle treatments","price":"₹18,000","amount":18000,"starting":false},{"id":"price:botox-lower-face","label":"Botox – lower face","category":"Botox & wrinkle treatments","price":"₹18,000","amount":18000,"starting":false},{"id":"price:botox-full-face","label":"Botox – full face","category":"Botox & wrinkle treatments","price":"₹35,000","amount":35000,"starting":false},{"id":"price:botox-neck","label":"Botox – neck","category":"Botox & wrinkle treatments","price":"₹18,000","amount":18000,"starting":false},{"id":"price:masseter-botox","label":"Masseter Botox","category":"Botox & wrinkle treatments","price":"₹15,000","amount":15000,"starting":false},{"id":"price:gummy-smile-correction","label":"Gummy smile correction","category":"Botox & wrinkle treatments","price":"₹10,000","amount":10000,"starting":false},{"id":"price:shoulder-botox","label":"Shoulder Botox","category":"Botox & wrinkle treatments","price":"₹20,000","amount":20000,"starting":false},{"id":"price:botox-neck-lift","label":"Botox neck lift","category":"Botox & wrinkle treatments","price":"₹25,000","amount":25000,"starting":false},{"id":"price:thread-lifts","label":"Thread lifts","category":"Thread lifts","price":"From ₹35,000","amount":35000,"starting":true},{"id":"price:co2-laser","label":"CO₂ laser","category":"Skin, lasers & facials","price":"₹8,000","amount":8000,"starting":false},{"id":"price:chemical-peel","label":"Chemical peel","category":"Skin, lasers & facials","price":"₹4,000","amount":4000,"starting":false},{"id":"price:co2-laser-mole-removal","label":"CO₂ laser mole removal","category":"Skin, lasers & facials","price":"₹5,000","amount":5000,"starting":false},{"id":"price:scar-laser-small-scar","label":"Scar laser – small scar","category":"Skin, lasers & facials","price":"₹4,000","amount":4000,"starting":false},{"id":"price:scar-laser-large-scar","label":"Scar laser – large scar","category":"Skin, lasers & facials","price":"Quote after assessment","amount":null,"starting":false},{"id":"price:hydrafacial","label":"HydraFacial","category":"Skin, lasers & facials","price":"₹3,500","amount":3500,"starting":false},{"id":"price:bb-glow-with-microneedling","label":"BB Glow with microneedling","category":"Skin, lasers & facials","price":"₹5,000","amount":5000,"starting":false},{"id":"price:laser-hair-removal","label":"Laser hair removal","category":"Skin, lasers & facials","price":"Contact clinic","amount":null,"starting":false},{"id":"price:tranexa-peel-injection-pigmentation-dark-circles","label":"Tranexa peel + injection (pigmentation / dark circles)","category":"Pigmentation","price":"₹6,000","amount":6000,"starting":false},{"id":"price:cosmelan-peel","label":"Cosmelan peel","category":"Pigmentation","price":"₹30,000","amount":30000,"starting":false},{"id":"price:vitiligo-micropigmentation","label":"Vitiligo micropigmentation","category":"Pigmentation","price":"From ₹5,000","amount":5000,"starting":true},{"id":"price:hair-prp-gfc","label":"Hair PRP + GFC","category":"Hair restoration","price":"₹8,000","amount":8000,"starting":false},{"id":"price:hair-exosomes","label":"Hair exosomes","category":"Hair restoration","price":"₹7,000","amount":7000,"starting":false},{"id":"price:dute-exosomes-dutexome-hair","label":"DUTE exosomes (Dutexome) – hair","category":"Hair restoration","price":"₹10,000","amount":10000,"starting":false},{"id":"price:hair-fillers-each","label":"Hair fillers (each)","category":"Hair restoration","price":"₹10,000","amount":10000,"starting":false},{"id":"price:microblading","label":"Microblading","category":"Permanent makeup","price":"₹20,000","amount":20000,"starting":false},{"id":"price:permanent-lip-blush","label":"Permanent lip blush","category":"Permanent makeup","price":"₹18,000","amount":18000,"starting":false},{"id":"price:hifu-face","label":"HIFU – face","category":"HIFU","price":"From ₹20,000","amount":20000,"starting":true},{"id":"price:hifu-body","label":"HIFU – body","category":"HIFU","price":"From ₹30,000","amount":30000,"starting":true},{"id":"price:earlobe-repair-single-ear","label":"Earlobe repair – single ear","category":"Minor procedures","price":"₹8,000","amount":8000,"starting":false},{"id":"price:earlobe-repair-both-ears","label":"Earlobe repair – both ears","category":"Minor procedures","price":"₹14,000","amount":14000,"starting":false},{"id":"price:ear-piercing-single-ear","label":"Ear piercing – single ear","category":"Minor procedures","price":"₹3,000","amount":3000,"starting":false},{"id":"price:ear-piercing-both-ears","label":"Ear piercing – both ears","category":"Minor procedures","price":"₹5,000","amount":5000,"starting":false},{"id":"price:nose-piercing","label":"Nose piercing","category":"Minor procedures","price":"₹3,000","amount":3000,"starting":false}];
const money=n=>"₹"+Number(n).toLocaleString("en-IN");
const rateId=label=>"price:"+label.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"");
const tidy=s=>s.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g," ").trim();
const rateLinks={
 "/procedures/dermal-fillers/":["dermal-fillers"],
 "/procedures/wrinkle-relaxation/":["botox-upper-face","botox-lower-face","botox-full-face","botox-neck","masseter-botox","gummy-smile-correction","shoulder-botox","botox-neck-lift"],
 "/procedures/masseter-treatment/":["masseter-botox"],
 "/procedures/skin-boosters/":["skin-boosters-regular"],
 "/procedures/skin-boosters-biostimulators/":["skin-boosters-regular","teoxane-baby-glow"],
 "/procedures/teoxane-babyglow/":["teoxane-baby-glow"],
 "/procedures/threads/":["thread-lifts"],
 "/procedures/fractional-co2/":["co2-laser","co2-laser-mole-removal"],
 "/procedures/chemical-peels/":["chemical-peel","tranexa-peel-injection-pigmentation-dark-circles","cosmelan-peel"],
 "/procedures/hydra-facial/":["hydrafacial"],
 "/procedures/microneedling/":["bb-glow-with-microneedling"],
 "/procedures/laser-hair-reduction/":["laser-hair-removal"],
 "/procedures/hair-fillers/":["hair-fillers-each"],
 "/procedures/prp-hair/":["hair-prp-gfc"],
 "/procedures/gfc/":["hair-prp-gfc"],
 "/procedures/exosome-therapies/":["hair-exosomes","dute-exosomes-dutexome-hair"],
 "/procedures/microblading/":["microblading"],
 "/procedures/lip-blush/":["permanent-lip-blush"],
 "/procedures/permanent-makeup/":["microblading","permanent-lip-blush","vitiligo-micropigmentation"],
 "/procedures/hifu/":["hifu-face"],
 "/procedures/body-hifu/":["hifu-body"],
 "/procedures/earlobe-repair/":["earlobe-repair-single-ear","earlobe-repair-both-ears"]
};
function putRates(rows){
 for(const rate of rows)catalog.set(rate.id,{...rate,href:"/treatments-directory/#nm-"+rate.id.replace("price:","")});
}
putRates(rateRows);
function optionsFor(id){
 if(id.startsWith("price:"))return catalog.has(id)?[id]:[];
 return (rateLinks[id]||[]).map(x=>"price:"+x).filter(x=>rateRows.some(r=>r.id===x));
}
function parseRateTable(doc){
 const found=[];
 for(const group of doc.querySelectorAll("#treatment-pricing .nm-rate-group")){
  const category=group.querySelector("h3")?.textContent.trim();
  if(!category)continue;
  for(const tr of group.querySelectorAll("tbody tr")){
   const label=tr.querySelector('th[scope="row"]')?.textContent.trim(),price=tr.querySelector("td")?.dataset.nmRateValue||tr.querySelector("td")?.textContent.trim();
   if(!label||!price)continue;
   const match=price.match(/₹\s*([\d,]+)/),amount=match?Number(match[1].replace(/,/g,"")):null;
   if(amount!==null&&(!Number.isSafeInteger(amount)||amount<0))continue;
   found.push({id:rateId(label),label,category,price,amount,starting:/^from\b/i.test(price)});
  }
 }
 return found;
}
const qtyKey="neo-treatment-plan-qty-v1";
function readQuantities(){try{const q=JSON.parse(sessionStorage.getItem(qtyKey)||"{}");return q&&typeof q==="object"&&!Array.isArray(q)?q:{}}catch{return {}}}
let quantities=readQuantities();
function quantity(id){const n=Number(quantities[id]);return Number.isInteger(n)&&n>=1&&n<=20?n:1}
function getEstimate(){
 let amount=0,quotes=0,starting=false,priced=0;
 for(const id of selection){
  const item=catalog.get(id);
  if(item?.amount!=null){amount+=item.amount*quantity(id);priced++;starting=starting||item.starting}
  else quotes++;
 }
 return {amount,quotes,starting,priced};
}
function estimateLabel(e=getEstimate()){
 return e.priced?(e.starting?"From ":"")+money(e.amount)+(e.quotes?" + quote":""):(e.quotes?"Quote required":money(0));
}
function estimateDescription(){
 const e=getEstimate();
 return (e.priced?(e.starting?"Listed starting-price subtotal: ":"Tentative listed-price subtotal: ")+money(e.amount)+". ":"")+(e.quotes?e.quotes+" selection"+(e.quotes===1?"":"s")+" require assessment or quotation and are excluded. ":"")+"Listed rates include GST; discounts are not applied. Final plan and fees require clinical assessment.";
}
const ratePrice=id=>catalog.get(id)?.price||"Quote after assessment";
function priceHint(id){
 const options=optionsFor(id);
 if(options.length===1)return ratePrice(options[0]);
 if(options.length>1)return options.length+" price options";
 return id.startsWith("/concerns/")?"Discuss at consultation":"Quote after assessment";
}


function readSelection(){try{const parsed=JSON.parse(sessionStorage.getItem(key)||"[]");if(Array.isArray(parsed))return [...new Set(parsed.filter(id=>typeof id==="string"&&catalog.has(id)))].slice(0,40)}catch{}return []}
let selection=readSelection();
const count=make("span","nm-plan-count","0");
const entry=btn("nm-plan-entry","");
const bag=make("span","nm-bag-icon");bag.setAttribute("aria-hidden","true");
entry.append(bag,make("span","nm-plan-word","My plan"),count);
entry.setAttribute("aria-haspopup","dialog");entry.setAttribute("aria-label","My treatment plan");entry.setAttribute("aria-controls","nm-plan-dialog");
top.insertBefore(entry,top.querySelector(".nl-menu-toggle")||null);
const notice=make("div","nm-plan-notice");notice.setAttribute("role","status");notice.setAttribute("aria-live","polite");document.body.append(notice);
let noticeTimer;
const dialog=make("dialog","nm-plan-dialog nm-estimator");dialog.id="nm-plan-dialog";dialog.setAttribute("aria-labelledby","nm-plan-title");dialog.dataset.mode="prices";
const drawerHead=make("div","nm-plan-head"),headCopy=make("div"),kicker=make("p","nm-estimate-kicker","Clinique Neo Morpha"),title=make("h2","","Choose a treatment");title.id="nm-plan-title";
headCopy.append(kicker,title);const close=btn("nm-plan-close","×");close.setAttribute("aria-label","Close treatment collection");drawerHead.append(headCopy,close);
const intro=make("p","nm-plan-intro","Explore our collections, choose your treatment options and build your personal estimate. Images are editorial illustrations or clinic imagery, not treatment results.");
const tabs=make("div","nm-estimate-tabs"),browseTab=btn("nm-estimate-tab","Browse treatments"),planTab=btn("nm-estimate-tab","My plan (0)");
tabs.append(browseTab,planTab);
const layout=make("div","nm-estimate-layout"),browse=make("section","nm-price-picker"),cart=make("section","nm-estimate-cart");
browse.setAttribute("aria-label","Browse treatment collections");cart.setAttribute("aria-label","Selected treatments");
const controls=make("div","nm-price-filters"),search=make("input","nm-price-search nm-shop-search");search.type="search";search.placeholder="Find a treatment — fillers, Botox, CO₂, hair loss…";search.setAttribute("aria-label","Search treatments");search.autocomplete="off";
const category=make("select","nm-price-category");category.hidden=true;category.setAttribute("aria-label","Filter treatment collections");const collectionTabs=make("div","nm-collection-tabs");collectionTabs.setAttribute("aria-label","Treatment collections");
const reset=btn("nm-price-reset","Back to all treatments");reset.hidden=true;
const results=make("div","nm-price-results");results.setAttribute("role","status");results.setAttribute("aria-live","polite");
const rateList=make("div","nm-price-list nm-shop-grid");controls.append(search,collectionTabs,category,reset,results);browse.append(make("h3","nm-estimate-pane-title","Select your treatments"),controls,rateList);
const cartHead=make("div","nm-cart-head"),cartTitle=make("h3","nm-estimate-pane-title","Your selection"),clear=btn("nm-plan-clear","Clear plan");cartHead.append(cartTitle,clear);
const list=make("div","nm-plan-list"),empty=make("p","nm-plan-empty","Select treatments from the collection to see your basket and indicative total here.");
cart.append(cartHead,list,empty);
layout.append(browse,cart);
const footer=make("div","nm-plan-actions nm-estimate-summary"),totalBlock=make("div","nm-estimate-total-block"),totalCopy=make("div"),totalLabel=make("span","nm-total-label","Tentative subtotal"),total=make("strong","nm-estimate-total","₹0"),detail=make("p","nm-estimate-detail","");total.setAttribute("role","status");total.setAttribute("aria-live","polite");
totalCopy.append(totalLabel,total,detail);
const viewPlan=btn("nm-plan-primary nm-view-estimate","View plan");
totalBlock.append(totalCopy,viewPlan);
const bookingActions=make("div","nm-estimate-checkout");
const book=anchor("/appointments/?plan=1","nm-plan-primary","Request a consultation");
const send=anchor("#","nm-plan-secondary","Send estimate via WhatsApp");send.target="_blank";send.rel="noopener noreferrer";
const continueBtn=btn("nm-plan-secondary nm-continue-explore","Continue exploring");
bookingActions.append(book,send,continueBtn);
const privacy=make("p","nm-plan-note","Quantities are for estimation only, not medical doses. Prices are indicative; final suitability, combination, number of sessions, discounts and charges are confirmed by the clinic. Your selections stay in this browser tab until you share them.");
footer.append(totalBlock,bookingActions,privacy);
dialog.append(drawerHead,intro,tabs,layout,footer);document.body.append(dialog);
let previousFocus=null,filterIds=null,filterTitle="",rateRefresh=null;
function setMode(mode){dialog.dataset.mode=mode==="prices"?"prices":"plan";browseTab.setAttribute("aria-pressed",String(mode==="prices"));planTab.setAttribute("aria-pressed",String(mode!=="prices"))}
function closeDrawer(){if(dialog.open)dialog.close()}
function clearRateFilter(){filterIds=null;filterTitle="";reset.hidden=true;search.value="";category.value="";renderRates();rateList.scrollTop=0}
function openDrawer(mode="plan",filter=null,heading=""){
 mode=mode==="prices"?"prices":"plan";
 if(!dialog.open)previousFocus=document.activeElement;
 menus.forEach(m=>m.open=false);nav.classList.remove("is-open");header.querySelector(".nl-menu-toggle")?.setAttribute("aria-expanded","false");
 if(mode==="prices"){filterIds=filter?new Set(filter):null;filterTitle=filter?heading:"";reset.hidden=!filterIds;search.value="";category.value="";renderRates();rateList.scrollTop=0}else if(!rateList.children.length)renderRates()
 setMode(mode);
 if(!dialog.open){dialog.showModal();document.body.classList.add("nm-plan-open");close.focus()}
 if(mode==="prices")refreshPublishedRates();
}
entry.addEventListener("click",()=>openDrawer("plan"));close.addEventListener("click",closeDrawer);continueBtn.addEventListener("click",()=>{if(dialog.dataset.mode==="plan"){clearRateFilter();setMode("prices");refreshPublishedRates()}else closeDrawer()});
browseTab.addEventListener("click",()=>{clearRateFilter();setMode("prices");refreshPublishedRates()});planTab.addEventListener("click",()=>setMode("plan"));viewPlan.addEventListener("click",()=>setMode("plan"));
dialog.addEventListener("close",()=>{document.body.classList.remove("nm-plan-open");if(previousFocus?.isConnected&&previousFocus.getClientRects().length)previousFocus.focus();else entry.focus()});
dialog.addEventListener("click",e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)closeDrawer()}});
function toggleItem(id){
 const item=catalog.get(id);if(!item)return;
 const exists=selection.includes(id);
 if(!exists&&selection.length>=40){flash("Your plan has 40 selections. Remove an item before adding another.");return}
 selection=exists?selection.filter(x=>x!==id):[...selection,id];
 if(exists)delete quantities[id];else quantities[id]=1;
 persist();sync();flash((exists?"Removed: ":"Added to plan: ")+item.label);
}
function changeQuantity(id,delta){
 if(!selection.includes(id)||catalog.get(id)?.amount==null)return;
 quantities[id]=Math.max(1,Math.min(20,quantity(id)+delta));persist();sync();
 const control=[...list.querySelectorAll("[data-nm-qty]")].find(b=>b.dataset.nmQty===id&&b.dataset.nmDelta===String(delta));
 if(control&&!control.disabled)control.focus();else list.querySelector(".nm-plan-remove")?.focus();
}
function flash(text){notice.textContent=text;notice.classList.add("is-visible");clearTimeout(noticeTimer);noticeTimer=setTimeout(()=>notice.classList.remove("is-visible"),3200)}
function persist(){try{sessionStorage.setItem(key,JSON.stringify(selection));sessionStorage.setItem(qtyKey,JSON.stringify(quantities))}catch{}}
clear.addEventListener("click",()=>{selection=[];quantities={};persist();sync();flash("Treatment plan cleared");browseTab.focus()});
function selectInterest(id){
 const choices=optionsFor(id);
 if(choices.length>1){openDrawer("prices",choices,catalog.get(id)?.label||"Treatment options");return}
 toggleItem(choices[0]||id);
}
function addButton(item,full=false){
 const b=btn(full?"button outline nm-add-treatment":"nm-add","");b.dataset.nmAdd=item.id;b.dataset.nmFull=full?"1":"0";b.addEventListener("click",()=>selectInterest(item.id));return b
}
function labels(){return selection.map(id=>{const item=catalog.get(id);if(!item)return "";if(item.amount==null)return item.label+" — quote/consultation";const q=quantity(id);return item.label+" × "+q+" — "+(item.starting?"from ":"")+money(item.amount*q)}).filter(Boolean)}
function refreshButton(b){
 const id=b.dataset.nmAdd,item=catalog.get(id);if(!item)return;
 const opts=optionsFor(id),multiple=opts.length>1,target=opts[0]||id,on=selection.includes(target);
 b.classList.toggle("nm-choose",multiple);
 b.textContent=multiple?(b.dataset.nmFull==="1"?"Choose options":"Choose"):(b.dataset.nmFull==="1"?(on?"✓ In my plan":"＋ Add to my plan"):(on?"✓":"+"));
 if(multiple){b.removeAttribute("aria-pressed");b.setAttribute("aria-label","Choose treatment options for "+item.label);b.title="Choose options and prices"}
 else{b.setAttribute("aria-pressed",String(on));b.setAttribute("aria-label",(on?"Remove ":"Add ")+catalog.get(target).label+(on?" from my plan":" to my plan"));b.title=(on?"Remove from plan":"Add to plan")}
}

// An editorial, shoppable treatment collection. Prices are read from the existing
// clinic catalogue; unpriced treatment interests stay quote-only.
const collections=["Face","Skin","Hair","Body","Plastic surgery","Permanent makeup","Intimate health","Consultation & minor procedures"];
const visuals={
 face:"/assets/visuals/facial-contour.webp",ageing:"/assets/visuals/ageing.webp",
 injectables:"/img/injectables.jpg",threads:"/assets/editorial/aptos.webp",boosters:"/assets/editorial/babyglow.webp",sculptra:"/assets/editorial/sculptra.webp",
 skin:"/assets/visuals/pigmentation.webp",scar:"/assets/visuals/acne-scars.webp",hydra:"/assets/clinic/alice-hydrofacial.webp",laser:"/assets/concerns/unwanted-hair.webp",
 hair:"/assets/visuals/hair-care.webp",hairloss:"/assets/concerns/hair-loss.webp",
 body:"/assets/visuals/body-care.webp",bodyfat:"/assets/concerns/body-fat.webp",
 surgery:"/img/loupe-wide.jpg",breast:"/assets/concerns/enlarged-breasts.webp",male:"/assets/concerns/male-breast.webp",abdomen:"/assets/concerns/loose-abdominal-skin.webp",
 pmu:"/assets/visuals/pmu.webp",intimate:"/assets/concerns/intimate-concerns.webp",
 clinic:"/assets/clinic/clinic-reception.webp",cover:"/assets/editorial/cover.webp"
};
const P=s=>s.split(" ").map(x=>"price:"+x);
const proc=s=>"/procedures/"+s+"/";
const cards=[
 {title:"Dermal fillers",collection:"Face",image:visuals.face,ids:P("dermal-fillers"),href:proc("dermal-fillers"),keywords:"lip cheek chin jawline volume fillers"},
 {title:"Botox & wrinkle relaxation",collection:"Face",image:visuals.ageing,ids:P("botox-upper-face botox-lower-face botox-full-face botox-neck masseter-botox gummy-smile-correction shoulder-botox botox-neck-lift"),href:proc("wrinkle-relaxation"),keywords:"anti wrinkle botulinum toxin forehead frown lines crow feet masseter"},
 {title:"CO₂ laser",collection:"Skin",image:visuals.scar,ids:P("co2-laser co2-laser-mole-removal"),href:proc("fractional-co2"),keywords:"co2 carbon dioxide fractional resurfacing laser scars"},
 {title:"HydraFacial",collection:"Skin",image:visuals.hydra,ids:P("hydrafacial"),href:proc("hydra-facial"),keywords:"hydra facial hydration cleansing"},
 {title:"TEOXANE Baby Glow",collection:"Face",image:visuals.boosters,ids:P("teoxane-baby-glow"),href:proc("teoxane-babyglow"),keywords:"teoxane babyglow skin booster glow"},
 {title:"Chemical peels",collection:"Skin",image:visuals.skin,ids:P("chemical-peel tranexa-peel-injection-pigmentation-dark-circles cosmelan-peel"),href:proc("chemical-peels"),keywords:"pigmentation dark circles cosmelan tranexa acid peel"},
 {title:"Hair PRP + GFC",collection:"Hair",image:visuals.hairloss,ids:P("hair-prp-gfc"),href:proc("prp-hair"),keywords:"hair loss growth platelet rich plasma"},
 {title:"HIFU – face",collection:"Face",image:visuals.ageing,ids:P("hifu-face"),href:proc("hifu"),keywords:"tightening focused ultrasound face facial"},
 {title:"Skin boosters",collection:"Face",image:visuals.boosters,ids:P("skin-boosters-regular glow-tox"),href:proc("skin-boosters"),keywords:"regular skin booster glow tox rejuvenation"},
 {title:"Thread lifts",collection:"Face",image:visuals.threads,ids:P("thread-lifts"),href:proc("threads"),keywords:"thread lift facial lifting"},
 {title:"Sculptra & PLLA",collection:"Face",image:visuals.sculptra,ids:[proc("sculptra-plla")],href:proc("sculptra-plla"),keywords:"collagen biostimulator"},
 {title:"APTOS threads",collection:"Face",image:visuals.threads,ids:[proc("aptos-threads")],href:proc("aptos-threads"),keywords:"aptos namica thread lifting"},
 {title:"Lip enhancement",collection:"Face",image:visuals.face,ids:[proc("lip-enhancement")],href:proc("lip-enhancement"),keywords:"lip filler lip contour"},
 {title:"Cheek enhancement",collection:"Face",image:visuals.ageing,ids:[proc("cheek-enhancement")],href:proc("cheek-enhancement"),keywords:"cheek filler contour"},
 {title:"Jawline contouring",collection:"Face",image:visuals.face,ids:[proc("jawline-contouring")],href:proc("jawline-contouring"),keywords:"jawline filler chin"},
 {title:"Facial PRP",collection:"Face",image:visuals.ageing,ids:[proc("facial-prp")],href:proc("facial-prp"),keywords:"facial plasma collagen"},
 {title:"Polynucleotides & PDRN",collection:"Face",image:visuals.boosters,ids:[proc("polynucleotides-pdrn")],href:proc("polynucleotides-pdrn"),keywords:"skin quality booster"},
 {title:"BB Glow & microneedling",collection:"Skin",image:visuals.skin,ids:P("bb-glow-with-microneedling"),href:proc("microneedling"),keywords:"bb glow skin rejuvenation"},
 {title:"Scar laser",collection:"Skin",image:visuals.scar,ids:P("scar-laser-small-scar scar-laser-large-scar"),href:proc("fractional-co2"),keywords:"small large scar acne marks"},
 {title:"Laser hair reduction",collection:"Skin",image:visuals.laser,ids:P("laser-hair-removal"),href:proc("laser-hair-reduction"),keywords:"laser hair removal unwanted hair"},
 {title:"Q-Switch laser",collection:"Skin",image:visuals.skin,ids:[proc("q-switch-laser")],href:proc("q-switch-laser"),keywords:"pigmentation tattoo laser"},
 {title:"Hair fillers",collection:"Hair",image:visuals.hair,ids:P("hair-fillers-each"),href:proc("hair-fillers"),keywords:"scalp thinning hair"},
 {title:"Hair exosomes",collection:"Hair",image:visuals.hairloss,ids:P("hair-exosomes dute-exosomes-dutexome-hair"),href:proc("exosome-therapies"),keywords:"dute dutexome exosome hair loss"},
 {title:"Hair transplantation",collection:"Hair",image:visuals.hair,ids:[proc("hair-transplantation")],href:proc("hair-transplantation"),keywords:"hair transplant restoration"},
 {title:"HIFU – body",collection:"Body",image:visuals.body,ids:P("hifu-body"),href:proc("body-hifu"),keywords:"body focused ultrasound"},
 {title:"Jordi Shape sculpting",collection:"Body",image:visuals.bodyfat,ids:[proc("jordi-shape")],href:proc("jordi-shape"),keywords:"body ems contouring"},
 {title:"Body contouring consultation",collection:"Body",image:visuals.body,ids:[proc("body-contouring-surgery")],href:proc("body-contouring-surgery"),keywords:"body fat contour"},
 {title:"Gynaecomastia surgery",collection:"Plastic surgery",image:visuals.male,ids:[proc("gynaecomastia")],href:proc("gynaecomastia"),keywords:"male breast reduction puffy nipple chest"},
 {title:"Rhinoplasty",collection:"Plastic surgery",image:visuals.face,ids:[proc("rhinoplasty")],href:proc("rhinoplasty"),keywords:"nose reshaping"},
 {title:"Breast surgery",collection:"Plastic surgery",image:visuals.breast,ids:[proc("breast-augmentation"),proc("breast-reduction"),proc("breast-lift")],href:"/plastic-surgery/#breast",keywords:"augmentation reduction lift breast"},
 {title:"Liposuction",collection:"Plastic surgery",image:visuals.bodyfat,ids:[proc("liposuction"),proc("vaser-liposuction")],href:proc("liposuction"),keywords:"vaser fat contour"},
 {title:"Tummy tuck",collection:"Plastic surgery",image:visuals.abdomen,ids:[proc("tummy-tuck")],href:proc("tummy-tuck"),keywords:"abdominoplasty loose abdomen"},
 {title:"Facelift",collection:"Plastic surgery",image:visuals.ageing,ids:[proc("facelift")],href:proc("facelift"),keywords:"facial surgery lift"},
 {title:"Eyelid surgery",collection:"Plastic surgery",image:visuals.ageing,ids:[proc("blepharoplasty")],href:proc("blepharoplasty"),keywords:"blepharoplasty eye"},
 {title:"Scar revision",collection:"Plastic surgery",image:visuals.scar,ids:[proc("scar-revision")],href:proc("scar-revision"),keywords:"scar surgical reconstruction"},
 {title:"Microblading",collection:"Permanent makeup",image:visuals.pmu,ids:P("microblading"),href:proc("microblading"),keywords:"eyebrows permanent makeup"},
 {title:"Lip blush",collection:"Permanent makeup",image:visuals.face,ids:P("permanent-lip-blush"),href:proc("lip-blush"),keywords:"permanent lip makeup colour"},
 {title:"Vitiligo micropigmentation",collection:"Permanent makeup",image:visuals.pmu,ids:P("vitiligo-micropigmentation"),href:proc("permanent-makeup"),keywords:"vitiligo camouflage"},
 {title:"Intimate health consultation",collection:"Intimate health",image:visuals.intimate,ids:[proc("vaginal-tightening"),proc("intimate-reconstruction")],href:"/intimate-health/",keywords:"private intimate consultation"},
 {title:"Consultation with Dr. Neha",collection:"Consultation & minor procedures",image:visuals.clinic,ids:P("consultation"),href:"/appointments/",keywords:"doctor aesthetic consultation"},
 {title:"Earlobe repair",collection:"Consultation & minor procedures",image:visuals.surgery,ids:P("earlobe-repair-single-ear earlobe-repair-both-ears"),href:proc("earlobe-repair"),keywords:"single both ear repair"},
 {title:"Piercing",collection:"Consultation & minor procedures",image:visuals.surgery,ids:P("ear-piercing-single-ear ear-piercing-both-ears nose-piercing"),href:"/treatments-directory/#treatment-pricing",keywords:"ear nose piercing"}
];
function collectionForRate(r){
 if(r.category==="Hair restoration")return "Hair";
 if(r.category==="Permanent makeup")return "Permanent makeup";
 if(r.category==="Consultation"||r.category==="Minor procedures")return "Consultation & minor procedures";
 if(r.category==="HIFU")return r.id.includes("body")?"Body":"Face";
 if(/botox|fillers|thread/i.test(r.category))return "Face";
 return "Skin";
}
function imageForCollection(collection){
 return {"Face":visuals.face,"Skin":visuals.skin,"Hair":visuals.hair,"Body":visuals.body,"Plastic surgery":visuals.surgery,"Permanent makeup":visuals.pmu,"Intimate health":visuals.intimate,"Consultation & minor procedures":visuals.clinic}[collection]||visuals.cover;
}
function activeCardIds(card){
 const liveRateIds=new Set(rateRows.map(r=>r.id));
 return card.ids.map(id=>id.startsWith("/")?idFor(id):id).filter(id=>catalog.has(id)&&(!id.startsWith("price:")||liveRateIds.has(id)));
}
function cardPrice(ids){
 const options=ids.map(id=>catalog.get(id)).filter(Boolean),priced=options.filter(x=>x.amount!=null);
 if(!priced.length)return "Quote after assessment";
 if(options.length===1)return priced[0].price||money(priced[0].amount);
 const lo=Math.min(...priced.map(x=>x.amount)),hi=Math.max(...priced.map(x=>x.amount));
 if(priced.length<options.length||priced.some(x=>x.starting))return "From "+money(lo);
 return lo===hi?money(lo):money(lo)+" – "+money(hi);
}
function renderCard(card,ids,detail=false){
 const article=make("article","nm-shop-card"),image=make("div","nm-shop-image"),img=make("img");
 img.alt="";img.loading="lazy";img.decoding="async";img.width=360;img.height=270;img.src=card.image||imageForCollection(card.collection);
 img.addEventListener("error",()=>{img.hidden=true;image.classList.add("nm-shop-image-fallback")},{once:true});image.append(img);
 article.append(image);
 const copy=make("div","nm-shop-copy"),title=make("h4","nm-shop-name",card.title),price=make("p","nm-shop-price",cardPrice(ids));copy.append(title,price);
 const actions=make("div","nm-shop-actions");
 if(ids.length>1){
  const choose=btn("nm-shop-choose","Choose options · "+ids.length);choose.addEventListener("click",()=>openDrawer("prices",ids,card.title));actions.append(choose);
 }else{
  const b=addButton(catalog.get(ids[0]),true);b.classList.add("nm-shop-add");actions.append(b);
 }
 if(!detail&&card.href){const learn=anchor(card.href,"nm-shop-learn","Treatment details");actions.append(learn)}
 copy.append(actions);article.append(copy);return article;
}
function renderCollections(){
 const active=category.value;
 collectionTabs.replaceChildren();
 for(const collection of ["",...collections]){
  const b=btn("nm-collection-tab",collection||"All treatments");b.setAttribute("aria-pressed",String(collection===active&&!filterIds));
  b.addEventListener("click",()=>{filterIds=null;filterTitle="";reset.hidden=true;category.value=collection;renderRates();rateList.scrollTop=0});
  collectionTabs.append(b);
 }
}
function setupCategories(){
 const previous=category.value;category.replaceChildren(new Option("All treatments",""),...collections.map(s=>new Option(s,s)));
 if([...category.options].some(o=>o.value===previous))category.value=previous;renderCollections();
}
function renderRates(){
 const words=tidy(search.value).split(/\s+/).filter(Boolean),rows=[];
 const allCards=cards.map(card=>({...card,ids:activeCardIds(card)})).filter(card=>card.ids.length);
 const represented=new Set(allCards.flatMap(c=>c.ids));
 for(const rate of rateRows)if(!represented.has(rate.id))allCards.push({title:rate.label,collection:collectionForRate(rate),image:imageForCollection(collectionForRate(rate)),ids:[rate.id],href:"/treatments-directory/#treatment-pricing",keywords:rate.category});
 if(filterIds){
  for(const id of filterIds){const item=catalog.get(id);if(!item)continue;const base=allCards.find(c=>c.ids.includes(id));const collection=base?.collection||(id.startsWith("price:")?collectionForRate(item):"Face");
   if(words.every(w=>tidy(item.label+" "+collection+" "+(base?.keywords||"")).includes(w)))rows.push({card:{title:item.label,collection,image:base?.image||imageForCollection(collection),href:base?.href},ids:[id],detail:true});
  }
 }else{
  for(const card of allCards){
   if(category.value&&card.collection!==category.value)continue;
   const terms=tidy(card.title+" "+card.collection+" "+(card.keywords||"")+" "+card.ids.map(id=>catalog.get(id)?.label||"").join(" "));
   if(words.every(w=>terms.includes(w)))rows.push({card,ids:card.ids,detail:false});
  }
 }
 renderCollections();
 results.textContent=(filterIds&&filterTitle?filterTitle+" · ":"")+rows.length+" "+(filterIds?"option":"treatment")+(rows.length===1?"":"s");
 rateList.replaceChildren();
 if(!rows.length){rateList.append(make("p","nm-no-result","No matching treatments. Try a broader search or explore another collection."));return}
 for(const row of rows)rateList.append(renderCard(row.card,row.ids,row.detail));
 rateList.querySelectorAll("[data-nm-add]").forEach(refreshButton);
}

search.addEventListener("input",()=>{renderRates();rateList.scrollTop=0});category.addEventListener("change",()=>{filterIds=null;filterTitle="";reset.hidden=true;renderRates()});reset.addEventListener("click",clearRateFilter);
setupCategories();
function refreshPublishedRates(){
 if(rateRefresh)return rateRefresh;
 rateRefresh=(async()=>{
  try{
   const existing=document.querySelector("#treatment-pricing .nm-rate-grid");let doc=document;
   if(!existing){const response=await fetch("/treatments-directory/",{credentials:"same-origin",cache:"no-cache"});if(!response.ok)throw Error("Prices unavailable");doc=new DOMParser().parseFromString(await response.text(),"text/html")}
   const updated=parseRateTable(doc);if(!updated.length)throw Error("Price table unavailable");
   // Keep previously saved options that are no longer priced as quote-only.
   const newIds=new Set(updated.map(r=>r.id));
   for(const old of rateRows)if(!newIds.has(old.id))catalog.set(old.id,{...catalog.get(old.id),amount:null,price:"Quote required — rate no longer listed",starting:false});
   rateRows=updated;putRates(rateRows);setupCategories();renderRates();
   document.querySelectorAll("[data-nm-price-hint]").forEach(el=>el.textContent=priceHint(el.dataset.nmPriceHint));
   sync();
  }catch{/* The embedded catalogue is the last verified published price list. */}
 })();
 return rateRefresh;
}
function refreshBooking(){
 const service=document.getElementById("service"),form=document.getElementById("booking-form");if(!form||!service)return;
 let option=[...service.options].find(o=>o.value===bookingValue);
 if(!option){option=new Option(bookingValue,bookingValue);service.add(option,1)}
 option.disabled=!selection.length;
 if(!selection.length&&service.value===bookingValue){service.value="General consultation";service.dispatchEvent(new Event("change",{bubbles:true}))}
 let panel=document.getElementById("nm-booking-plan");
 if(!panel){panel=make("div","nm-booking-plan");panel.id="nm-booking-plan";service.closest("label").after(panel)}
 const active=service.value===bookingValue&&selection.length>0;panel.hidden=!active;
 if(active){panel.replaceChildren(make("strong","","Your treatment estimate: "+estimateLabel()),make("p","",labels().join(" · ")),make("p","nm-plan-note","Your appointment is recorded as a personalised treatment consultation. To send the complete shortlist and estimate to reception, use the prefilled WhatsApp message after submitting."));const edit=btn("nm-inline-button","Edit my plan");edit.addEventListener("click",()=>openDrawer("plan"));panel.append(edit)}
}
function sync(){
 const e=getEstimate();
 count.textContent=String(selection.length);planTab.textContent="My plan ("+selection.length+")";
 entry.setAttribute("aria-label","My treatment plan, "+selection.length+" selected; "+estimateLabel());
 document.querySelectorAll("[data-nm-add]").forEach(refreshButton);
 list.replaceChildren();empty.hidden=selection.length!==0;
 selection.forEach(id=>{
  const item=catalog.get(id);if(!item)return;
  const row=make("div","nm-plan-item nm-estimate-item"),copy=make("div","nm-estimate-item-copy"),name=anchor(item.href,"nm-plan-item-name",item.label);
  const type=make("span","nm-item-type",item.amount!=null?item.price+" per listed item":(id.startsWith("/concerns/")?"Concern for discussion":"Quote after assessment"));
  copy.append(name,type);
  const remove=btn("nm-plan-remove","Remove");remove.setAttribute("aria-label","Remove "+item.label);remove.addEventListener("click",()=>{toggleItem(id);(list.querySelector(".nm-plan-remove")||browseTab).focus()});
  const controls=make("div","nm-estimate-item-controls");
  if(item.amount!=null){
   const stepper=make("div","nm-qty"),minus=btn("nm-qty-btn","−"),plus=btn("nm-qty-btn","+"),q=make("span","nm-qty-value",String(quantity(id)));
   for(const [b,delta,word] of [[minus,-1,"Decrease"],[plus,1,"Increase"]]){b.dataset.nmQty=id;b.dataset.nmDelta=String(delta);b.setAttribute("aria-label",word+" quantity of "+item.label);b.addEventListener("click",()=>changeQuantity(id,delta))}
   minus.disabled=quantity(id)<=1;plus.disabled=quantity(id)>=20;
   stepper.setAttribute("aria-label","Quantity of "+item.label);stepper.append(minus,q,plus);
   controls.append(stepper,make("strong","nm-line-total",(item.starting?"From ":"")+money(item.amount*quantity(id))));
  }else controls.append(make("span","nm-line-quote","Quote required"));
  controls.append(remove);row.append(copy,controls);list.append(row);
 });
 clear.hidden=!selection.length;book.hidden=send.hidden=!selection.length;
 total.textContent=estimateLabel(e);document.querySelectorAll("[data-nm-menu-total]").forEach(el=>el.textContent=estimateLabel(e));totalLabel.textContent=e.starting?"Starting-price subtotal":"Tentative subtotal";
 detail.textContent=(e.quotes?e.quotes+" quote-only selection"+(e.quotes===1?"":"s")+" not included. ":"")+(e.priced?"GST included · before clinic discounts":"Add a listed treatment to calculate its price.");
 send.href="https://wa.me/918292682859?text="+encodeURIComponent("Hello Clinique Neo Morpha. I would like to discuss these treatment interests:\n"+labels().map(x=>"• "+x).join("\n")+"\n\n"+estimateDescription()+"\nPlease confirm the treatment options, actual fees and consultation availability.");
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
 const columns=make("div","nm-mega-columns"),rail=make("div","nm-mega-rail"),content=make("div","nm-mega-content"),visual=make("div","nm-mega-visuals"),rows=make("div","nm-mega-rows"),subhead=make("h3","nm-mega-subheading"),hint=make("p","nm-mega-hint","Select + to add an interest; choose price options where available.");
 const groupBtns=meta.groupNames.map((name,index)=>{const b=btn("nm-group",name);b.setAttribute("aria-pressed","false");b.addEventListener("click",()=>{search.value="";show(index);});rail.append(b);return b});
 rail.append(anchor(all,"nm-mega-view-all","View entire collection"));
 content.append(subhead,hint,rows);
 columns.append(rail,content,visual);
 const bottom=make("div","nm-mega-footer"),viewPlan=btn("nm-footer-plan","View my plan");viewPlan.addEventListener("click",openDrawer);
 const menuTotal=make("span","nm-menu-estimate",estimateLabel());menuTotal.dataset.nmMenuTotal="";bottom.append(make("span","","Every treatment begins with an individual assessment."),menuTotal,viewPlan);
 panel.append(head,columns,bottom);
 let active=-1,rendered=false;
 function show(index,query=""){
  active=index;groupBtns.forEach((b,j)=>b.setAttribute("aria-pressed",String(j===index&&!query)));
  subhead.textContent=query?"Search results":meta.groupNames[index];
  const list=query?[...new Map(groups.flat().filter(x=>x.label.toLocaleLowerCase().includes(query)).map(x=>[x.href,x])).values()]:(groups[index]||[]);
  rows.replaceChildren();
  if(!list.length)rows.append(make("p","nm-no-result","No matching treatments in this collection."));
  list.forEach(item=>{const row=make("div","nm-treatment-row"),copy=make("div","nm-treatment-copy"),a=anchor(item.href,"nm-treatment-link",item.label);copy.append(a);if(item.id){const price=make("span","nm-treatment-price",priceHint(item.id));price.dataset.nmPriceHint=item.id;copy.append(price)}row.append(copy);if(item.id)row.append(addButton(item));else row.append(make("span","nm-treatment-info","View"));rows.append(row)});
  if(!query){visual.replaceChildren(picture(meta.visuals[index]||featured[i]),picture(featured[i],true))}
  rows.querySelectorAll("[data-nm-add]").forEach(refreshButton);
 }
 search.addEventListener("input",()=>{const query=search.value.trim().toLocaleLowerCase();show(active<0?0:active,query)});
 menu.addEventListener("toggle",()=>{if(menu.open){if(!rendered){rendered=true;show(0)}refreshPublishedRates()}});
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
// Add exact published price rows directly to the same estimate.
const priceSection=document.querySelector("#treatment-pricing");
if(priceSection){
 const priceCta=make("div","nm-price-cta"),open=btn("button","Choose a treatment");open.addEventListener("click",()=>openDrawer("prices"));priceCta.append(open,make("span","nm-price-cta-caption","Explore visual treatment collections and create your estimate."));
 priceSection.querySelector(".nm-rate-grid")?.before(priceCta);
 for(const tr of priceSection.querySelectorAll(".nm-rate-group tbody tr")){
  const label=tr.querySelector('th[scope="row"]')?.textContent.trim(),td=tr.querySelector("td");if(!label||!td)continue;
  const item=catalog.get(rateId(label));if(!item)continue;
  tr.id="nm-"+item.id.replace("price:","");td.dataset.nmRateValue=td.textContent.trim();
  const wrap=make("div","nm-rate-cell");wrap.append(make("span","",td.dataset.nmRateValue),addButton(item));td.replaceChildren(wrap);
 }
}
const cta=document.querySelector("main .nl-page-hero .nl-cta");
if(detailPage&&cta&&catalog.has(idFor(current)))cta.append(addButton(catalog.get(idFor(current)),true));
const homeExplore=document.querySelector(".clinic-home-hero .nl-cta");
if(homeExplore){const estimateLink=homeExplore.querySelector('a[href="/treatments-directory/#treatment-pricing"]');if(estimateLink){estimateLink.textContent="Choose a treatment";estimateLink.addEventListener("click",e=>{e.preventDefault();openDrawer("prices")})}const b=btn("button outline nm-hero-explore","Discover treatments");b.addEventListener("click",()=>{const t=header.querySelector(".nl-menu-toggle");if(t&&getComputedStyle(t).display!=="none"&&!nav.classList.contains("is-open"))t.click();const m=menus[0];if(m){m.open=true;m.querySelector("summary")?.focus({preventScroll:true});}});const old=homeExplore.querySelector('a[href="/concerns/"]');if(old)old.replaceWith(b);else homeExplore.prepend(b)}
const service=document.getElementById("service");
if(service){refreshBooking();if(new URLSearchParams(location.search).get("plan")==="1"&&selection.length)service.value=bookingValue;service.addEventListener("change",refreshBooking)}
window.NeoTreatmentPlan={openTreatmentCollection:()=>openDrawer("prices"),openPriceList:()=>openDrawer("prices"),bookingLabels:()=>service?.value===bookingValue?labels():[],bookingEstimate:()=>service?.value===bookingValue&&selection.length?estimateDescription():""};
window.addEventListener("pageshow",e=>{if(e.persisted){selection=readSelection();quantities=readQuantities();sync()}});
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
   const message=["Hello Clinique Neo Morpha, I would like to request a consultation.","Name: "+name,"Mobile: "+mobile,"Service: "+service.value,...(planInterests.length?["Treatment interests: "+planInterests.join("; "),window.NeoTreatmentPlan?.bookingEstimate()||""]:[]),"Doctor: "+doctor.value,"Preferred date: "+formattedDate,"Preferred time: "+time.value,"Please confirm availability and appointment details. Thank you."].join("\n");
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
