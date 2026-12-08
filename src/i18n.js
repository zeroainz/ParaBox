// Shared by the geometry checks and the browser. The build embeds the JSON
// dictionaries, so a downloaded copy needs no network or local web server.
let language='en';
const fmt=x=>x.toLocaleString(language,{maximumFractionDigits:3});
function tr(key,...values){
 const text=messages[language][key]??messages.en[key];
 if(typeof text!=='string')throw Error('Unknown translation key '+key);
 return text.replace(/\{(\d+)\}/g,(_,i)=>values[i]);
}
function translatePage(code){
 language=Object.hasOwn(messages,code)?code:'en';
 document.documentElement.lang=language;
 document.title='ParaBox · '+tr('subtitle');
 $('language').value=language;
 for(const e of all('[data-t]'))e.textContent=tr(e.dataset.t);
 for(const e of all('[data-aria]')){
  const label=tr(e.dataset.aria);
  e.setAttribute('aria-label',label);
  if(e.tagName==='BUTTON'||e.id==='language')e.title=label;
 }
 $('export').setAttribute('aria-label',tr('export'));
 $('export').title=tr('export');
 for(const e of all('[data-d]')){
  const key=e.parentElement.querySelector('input').id;
  e.setAttribute('aria-label',tr(+e.dataset.d<0?'less':'more')+' · '+tr(key));
 }
 for(const e of all('[data-kind]'))e.title=tr('isolate')+' '+tr('paintHelp');
 $('measureHelp').textContent=tr(external?'outerHelp':'innerHelp');
 $('toast').textContent='';
}
