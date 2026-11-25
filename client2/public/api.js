(() => {
async function request(path,options={}){const headers={...options.headers};if(options.body&&!(options.body instanceof FormData))headers['Content-Type']='application/json';const response=await fetch('/api'+path,{credentials:'same-origin',...options,headers,body:options.body instanceof FormData?options.body:options.body?JSON.stringify(options.body):undefined});const data=await response.json();if(!response.ok){const error=new Error(data.error||'Nie udało się wykonać operacji.');error.status=response.status;throw error}return data;}
const login=()=>location.assign('/login/?returnTo='+encodeURIComponent(location.pathname+location.search));
async function upload(file,conversationId){const form=new FormData();form.set('file',file);if(conversationId)form.set('conversationId',conversationId);return (await request('/uploads',{method:'POST',body:form})).url;}
async function images(sources){const result=[];for(const source of sources||[]){if(source.startsWith('data:')){const blob=await(await fetch(source)).blob();result.push(await upload(new File([blob],'photo.jpg',{type:blob.type})));}else result.push(source)}return result;}
const me=request('/auth/me').catch(()=>({user:null}));
window.RafRafAPI={request,login,upload,images,me};
const showAccountName=({user})=>document.querySelectorAll('.account-button[data-account],.mobile-account').forEach(button=>{
const label=button.querySelector('span');if(!label)return;
const name=typeof user?.name==='string'?user.name.trim():'';
label.textContent=name||'Moje konto';
label.setAttribute('translate',name?'no':'yes');
button.classList.toggle('is-signed-in',!!name);
button.title=name||'Moje konto';
button.setAttribute('aria-label',name?name+' — moje konto':'Moje konto');
});
const syncAccountName=()=>me.then(showAccountName);
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',syncAccountName,{once:true});else syncAccountName();
window.addEventListener('pageshow',event=>{if(event.persisted)request('/auth/me').then(showAccountName).catch(()=>{});});
document.addEventListener('click',async event=>{const button=event.target.closest('[data-contact-listing]');if(!button)return;event.preventDefault();button.disabled=true;try{const {conversation}=await request('/conversations',{method:'POST',body:{listingId:button.dataset.contactListing}});location.assign('/dashboard/messages/?chat='+encodeURIComponent(conversation.id)+'&listing='+encodeURIComponent(conversation.listingId));}catch(error){if(error.status===401)login();else{const toast=document.querySelector('#toast,#dash-toast');if(toast){toast.textContent=error.message;toast.hidden=false;setTimeout(()=>toast.hidden=true,5000)}else alert(error.message);}button.disabled=false;}});
})();
