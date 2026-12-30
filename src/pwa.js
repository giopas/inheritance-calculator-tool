// Only in the page at the web address, not in the file to download: installing the app, using it without internet, and new versions.
// The page itself still contacts no one. The browser asks the app's own address for sw.js, and that file tells whether a new version is out.
{const sw=navigator.serviceWorker,box=$('app'),say=t=>$('vst').textContent=t?_(t):'';let ask=null,reg=null,want=false,told='';
 const installed=matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;$('inst').hidden=installed;box.hidden=false;
 addEventListener('beforeinstallprompt',e=>{e.preventDefault();ask=e;$('instB').hidden=false});addEventListener('appinstalled',()=>{$('inst').hidden=true});
 $('instB').onclick=async()=>{if(!ask)return;ask.prompt();await ask.userChoice;ask=null;$('instB').hidden=true};
 // a new version waits until the person presses the button: nothing changes while they are working
 const ready=w=>{const c=new MessageChannel();c.port1.onmessage=e=>{told=String(e.data).slice(0,20);show()};w.postMessage('version',[c.port2]);
  const show=()=>{$('updT').textContent=_('Version {0} of the app is ready.',told)+(priv&&!document.body.classList.contains('starting')?' '+_('You are in private mode: what you entered will be lost.'):'');$('upd').hidden=false;say('A new version is ready.')};show();
  $('updB').onclick=()=>{want=true;(reg.waiting||w).postMessage('go')};$('updX').onclick=()=>{$('upd').hidden=true}};
 // after an update the new page says so, once
 const arrived=()=>{const c=new MessageChannel();c.port1.onmessage=e=>{if(e.data!==true)return;$('doneT').textContent=_('The app has been updated. This is version {0}.',VERSION);$('done').hidden=false;$('doneX').onclick=()=>{$('done').hidden=true}};sw.controller?.postMessage('news',[c.port2])};
 const watch=w=>{let kept=false;w&&w.addEventListener('statechange',()=>{if(w.state==='installed'){kept=true;if(sw.controller)ready(w)}if(w.state==='redundant'&&!kept)say('The new version could not be saved. Try again later.')})};
 if(sw&&/^https?:$/.test(location.protocol)){sw.addEventListener('controllerchange',()=>{if(want){want=false;location.reload()}});
  sw.register('sw.js',{updateViaCache:'none'}).then(r=>{reg=r;if(r.waiting&&sw.controller)ready(r.waiting);watch(r.installing);r.addEventListener('updatefound',()=>watch(r.installing));sw.ready.then(()=>{$('off').hidden=false;arrived()})}).catch(()=>{})}
 $('verB').onclick=async()=>{if(!reg)return say('This browser cannot keep the app on the device.');say('Checking…');try{await reg.update();if(reg.waiting)ready(reg.waiting);else if(!reg.installing)say('You have the latest version.')}catch{say('No connection: the app could not check.')}}}
