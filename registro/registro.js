(function(root){'use strict';
const ENDPOINT='https://script.google.com/macros/s/AKfycbya6aHlYO4sZgyIO8N7WIkEACYtVMI-zRT8L9yrXvXcVSiE0L6hzINd1gkeB0JqRsHZ/exec';
const PREFIX='donprofesor.os4.registro.v1:',ACTIVITY=document.body.dataset.theme||'desktop';
let internalNavigation=false;
let person=null,busy=false,timer,onlineRegistration=false,dirty=false,registrationPromise=null;
const parse=(s,f)=>{try{return JSON.parse(s)??f}catch{return f}},normal=s=>s.normalize('NFKC').trim().replace(/\s+/g,' ').toLocaleLowerCase('es');
const activeKey=PREFIX+'active';
function profileId(name){return encodeURIComponent(normal(name))}
function storedIdentity(id){
 if(typeof id!=='string'||!id)return null;
 try{
  const saved=parse(localStorage.getItem(PREFIX+id+':identity'),null);
  return saved&&typeof saved.name==='string'&&profileId(saved.name)===id?saved:null;
 }catch{return null}
}
function remember(profile){
 const id=profileId(profile.name);
 try{localStorage.setItem(activeKey,id)}catch{}
 try{sessionStorage.setItem(activeKey,id)}catch{}
}
function previousProfile(){
 let tab=null;
 try{tab=sessionStorage.getItem(activeKey)}catch{}
 // Older open tabs stored the full identity. Keep only its local identifier.
 const legacy=parse(tab,null);
 if(legacy&&typeof legacy.name==='string'){
  const saved=storedIdentity(profileId(legacy.name));
  if(saved){remember(saved);return saved}
  try{sessionStorage.removeItem(activeKey)}catch{}
 }
 const pinned=storedIdentity(tab);
 if(pinned)return pinned;
 try{return storedIdentity(localStorage.getItem(activeKey))}catch{return null}
}
function scope(){return PREFIX+encodeURIComponent(normal(person.name))+':'}
function read(key,fallback){try{return parse(localStorage.getItem(scope()+key),fallback)}catch{return fallback}}
function write(key,value){try{localStorage.setItem(scope()+key,JSON.stringify(value));return true}catch{return false}}
function status(message){document.getElementById('os4-sync').textContent=message}
const boot=new Promise(resolve=>{root.addEventListener('DOMContentLoaded',()=>{
 const style=document.createElement('style');style.textContent=`#os4-ingreso{border:0;border-radius:22px;padding:32px;width:min(440px,90vw);color:#193b60;background:#fff;box-shadow:0 25px 80px #102b4e66;font:18px 'Segoe UI',Arial,sans-serif}#os4-ingreso::backdrop{background:#132c50aa;backdrop-filter:blur(4px)}#os4-ingreso h2{font-size:30px;margin:0 0 12px}#os4-ingreso p{line-height:1.5;font-size:17px}#os4-ingreso label{display:block;font-weight:700}#os4-ingreso input{box-sizing:border-box;width:100%;padding:14px;border:2px solid #9ab5d1;border-radius:12px;margin:10px 0 18px;font:inherit;color:#193b60;background:#fff}#os4-ingreso button{width:100%;padding:14px;border:0;border-radius:12px;background:#225d9a;color:#fff;font:700 18px Arial;cursor:pointer}#os4-ingreso input:focus,#os4-ingreso button:focus-visible{outline:3px solid #efbd52;outline-offset:3px}#os4-error{color:#a23528;font-size:15px!important}#os4-alumno{position:fixed;bottom:120px;right:16px;z-index:100000;background:#fff;color:#193b60;border:1px solid #bacde1;border-radius:12px;padding:8px 12px;font:14px 'Segoe UI',Arial,sans-serif;box-shadow:0 3px 14px #193b601a;max-width:320px}body[data-theme] #os4-alumno{bottom:8px}#os4-alumno button{font:inherit;border:0;background:transparent;color:#235c98;text-decoration:underline;cursor:pointer;padding:3px 6px}#os4-sync{display:block;font-size:13px;margin-top:3px}#os4-ingreso form{margin:0}`;document.head.append(style);
 const d=document.createElement('dialog');d.id='os4-ingreso';d.innerHTML='<form><h2>Bienvenido a OS4</h2><p>Escribe tu nombre para registrar tu avance mientras trabajas.</p><label for="os4-nombre">Tu nombre y apellido</label><input id="os4-nombre" autocomplete="off" maxlength="80" minlength="2" required placeholder="Nombre y apellido"><p id="os4-error" role="status"></p><button>Entrar</button></form>';document.body.append(d);d.addEventListener('cancel',e=>e.preventDefault());
 const badge=document.createElement('aside');badge.id='os4-alumno';badge.hidden=true;const name=document.createElement('strong');name.id='os4-persona';const change=document.createElement('button');change.textContent='Cambiar alumno';change.onclick=()=>{document.getElementById('os4-nombre').value='';d.showModal()};const sync=document.createElement('span');sync.id='os4-sync';sync.setAttribute('role','status');sync.setAttribute('aria-live','polite');badge.append(name,change,sync);document.body.append(badge);
 d.querySelector('form').onsubmit=async e=>{e.preventDefault();const input=document.getElementById('os4-nombre');const entered=input.value.trim().replace(/\s+/g,' ');if(entered.length<2)return;
  if(busy){document.getElementById('os4-error').textContent='Espera a que termine el envío antes de cambiar de alumno.';return}
  activate(storedIdentity(profileId(entered))||{name:entered},true);
 };
 function activate(profile,manual){
  clearTimeout(timer);
  person=profile;
  registrationPromise=null;
  onlineRegistration=false;
  dirty=Object.keys(read('queue',{})).length>0;
  if(manual){write('identity',profile);remember(profile)}
  else {try{sessionStorage.setItem(activeKey,profileId(profile.name))}catch{}}
  badge.hidden=false;name.textContent=profile.name;
  if(d.open)d.close();
  status('Preparando registro…');
  root.dispatchEvent(new Event('os4:identity'));resolve();flush();
 }
 const saved=previousProfile();
 if(saved)activate(saved,false);else d.showModal();
 });});
async function request(data){const controller=new AbortController(),timeout=setTimeout(()=>controller.abort(),20000);try{const response=await fetch(ENDPOINT,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify({app:'os4',...data}),signal:controller.signal,redirect:'follow'});if(!response.ok)throw Error('Sin confirmación');const result=await response.json();if(!result.ok)throw Error(result.error||'Sin confirmación');return result}finally{clearTimeout(timeout)}}
async function register(){if(!person)return;if(person.session&&person.token){onlineRegistration=true;return}if(registrationPromise)return registrationPromise;const candidate=person;registrationPromise=(async()=>{const data=await request({action:'os4_register',name:candidate.name});if(person!==candidate)return;Object.assign(person,{session:data.session,token:data.token});write('identity',person);onlineRegistration=true})();try{return await registrationPromise}finally{registrationPromise=null}}

function checkpoint(activity,snapshot){if(!person)return;const local=write('state:'+activity,snapshot);const credits=read('credits:'+activity,[]);if(activity==='desktop'){for(let i=1;i<=snapshot.stage;i++)if(!credits.includes(i))credits.push(i);write('credits:'+activity,credits)}const queue=read('queue',{});const seq=read('seq:'+activity,0)+1;write('seq:'+activity,seq);queue[activity]={id:crypto.randomUUID(),seq,activity,snapshot,credits};if(!write('queue',queue)||!local){status('No se pudo guardar aquí. Mantén abierta la página y pide ayuda.');return}dirty=true;status('Guardando avance…');clearTimeout(timer);timer=setTimeout(flush,700)}
function credit(activity,n){if(!person)return;const credits=read('credits:'+activity,[]);if(!credits.includes(n)){credits.push(n);write('credits:'+activity,credits)}const snapshot=read('state:'+activity,null);if(snapshot)checkpoint(activity,snapshot)}
async function flush(){if(busy||!person)return;busy=true;const candidate=person;try{await register();if(candidate!==person)return;const queue=read('queue',{});for(const [activity,report]of Object.entries(queue)){const response=await request({action:'os4_save',session:person.session,token:person.token,report});const latest=read('queue',{});if(latest[activity]?.id===report.id)delete latest[activity];write('queue',latest);status('✓ Avance guardado en el registro del profesor.')}dirty=Object.keys(read('queue',{})).length>0;if(!dirty)status('✓ Registro conectado. Tu avance se guarda automáticamente.')}catch(e){if(/Vuelve a escribir/.test(e.message)){delete person.session;delete person.token;write('identity',person);onlineRegistration=false}dirty=true;status('Avance pendiente de enviar. Se reintentará automáticamente.')}finally{busy=false;if(person&&Object.keys(read('queue',{})).length)setTimeout(flush,12000)}}
root.OS4Registro={ready:boot,readState:(activity)=>person?read('state:'+activity,null):null,save:checkpoint,credit,flush};
root.addEventListener('online',flush);setInterval(()=>{if(person)flush()},20000);
root.addEventListener('os4-archivos:saved',e=>{const d=e.detail;credit(d.game,d.level<=10?(d.level-1)*3+d.order:30+d.order)});
document.addEventListener('click',e=>{const a=e.target.closest('a[href]');if(a&&new URL(a.href,location.href).origin===location.origin){internalNavigation=true;setTimeout(()=>{internalNavigation=false},1200)}},true);
root.addEventListener('beforeunload',e=>{if(dirty&&!internalNavigation){e.preventDefault();e.returnValue=''}});
root.addEventListener('pagehide',()=>{if(!person?.token)return;for(const report of Object.values(read('queue',{})))navigator.sendBeacon(ENDPOINT,new Blob([JSON.stringify({app:'os4',action:'os4_save',session:person.session,token:person.token,report})],{type:'text/plain;charset=utf-8'}))});
})(window);
