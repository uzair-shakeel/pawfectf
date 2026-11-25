(async () => {
  const page=document.body.dataset.page;
  if(document.querySelector('#location,#missing-location')&&!document.querySelector('script[src="/poland-locations.js"]')){const pl=document.createElement('script');pl.src='/poland-locations.js';document.body.appendChild(pl);}
  const q=selector=>document.querySelector(selector);
  const renderIcons=()=>window.lucide?.createIcons({attrs:{'aria-hidden':'true'}});
  const validPhoto=value=>typeof value==='string'&&/^data:image\/(jpeg|png|webp);base64,/.test(value)?value:'';
  const draftKey='rafraf-missing-drafts-v1';
  const readReports=()=>[].filter(item=>item&&typeof item==='object'&&typeof item.id==='string');
  if(page==='saved'){
    let species='all';
    const renderSaved=()=>{
      const ids=Array.from(favorites).reverse();
      const selected=ids.map(id=>pets.find(pet=>pet.id===id)).filter(Boolean);
      let visible=selected.filter(pet=>species==='all'||pet.species===species);
      const sort=q('#saved-sort').value;
      if(sort==='name')visible.sort((a,b)=>a.name.localeCompare(b.name,'pl'));
      if(sort==='age')visible.sort((a,b)=>a.age-b.age);
      q('#saved-grid').innerHTML=visible.map(card).join('');
      q('#saved-count').textContent=selected.length;
      q('#saved-empty').hidden=selected.length>0;
      q('#saved-filter-empty').hidden=!selected.length||!!visible.length;
      q('#saved-suggestions').hidden=selected.length>0;
      q('#saved-recommendations').innerHTML=selected.length?'':pets.slice(0,5).map(card).join('');
      document.querySelectorAll('.segmented-controls [data-saved-species]').forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.savedSpecies===species)));
      window.RafrafGallery?.init();syncFavorites();renderIcons();
    };
    document.addEventListener('click',event=>{const button=event.target.closest('[data-saved-species]');if(!button)return;species=button.dataset.savedSpecies;renderSaved();});
    q('#saved-sort').addEventListener('change',renderSaved);
    document.addEventListener('rafraf:favorites-changed',renderSaved);
    renderSaved();
  }
  if(page==='missing'||page==='found'||page==='reports'){
    const board=page==='reports'?'reports':page;
    let liveReports=[];try{liveReports=(await window.RafRafAPI.request('/listings?kind='+(page==='reports'?'all':page))).listings;}catch(error){announce(error.message);}
    const reportCard=item=>{
      const place=safe(item.city||item.area||'Nie podano miejscowości');
      const detail=[item.city&&item.area?item.area:'',item.region?`woj. ${item.region}`:''].filter(Boolean).map(safe).join(' · ');
      const when=item.date?item.date.split('-').reverse().join('.'):'';
      const photo=item.photo?`<img src="${safe(item.photo)}" alt="${safe(item.name)}" width="600" height="480" loading="lazy">`:`<div class="report-photo-fallback" aria-hidden="true"></div>`;
      return `<article class="pet-card report-card"><div class="pet-photo-wrap">${photo}<span class="report-status" data-status="${item.type}"><i data-lucide="${item.type==='found'?'map-pin-check':'search'}"></i>${item.type==='found'?'Znaleziono':'Zaginął'}</span></div><div class="pet-content"><div class="pet-title-line"><h3>${safe(item.name)}</h3></div>${item.breed?`<p class="pet-subtitle">${safe(item.breed)}</p>`:''}<div class="pet-location-block"><i data-lucide="map-pin"></i><div><strong>${place}</strong>${detail?`<span>${detail}</span>`:''}</div></div><div class="pet-location-block report-date"><i data-lucide="calendar-days"></i><div><span>${item.type==='found'?'Znaleziono':'Ostatnio widziany'}</span><strong><time datetime="${safe(item.date)}">${when}</time></strong></div></div>${item.description?`<p class="report-copy">${safe(item.description)}</p>`:''}<button class="button report-contact" type="button" data-contact-listing="${safe(item.id)}">Napisz do opiekuna<i data-lucide="arrow-up-right"></i></button></div></article>`;
    };
    const form=q('#missing-filter');
    const params=new URLSearchParams(location.search);
    q('#missing-location').value=params.get('location')||'';
    const species=params.get('species');
    if(['dog','cat','other'].includes(species))q('#missing-species').value=species;
    const renderReports=()=>{
      const term=normal(q('#missing-location').value);
      const species=q('#missing-species').value;
      const changed=!!term||species!=='all';
      q('#missing-reset').hidden=!changed;
      q('#missing-empty-text').textContent=changed?'Spróbuj innej lokalizacji lub wyczyść filtry.':'Sprawdź też drugą zakładkę lub przygotuj własne zgłoszenie.';
      const reports=liveReports.filter(item=>(page==='reports'||item.type===page)&&(species==='all'||item.species===species)&&(!term||normal(`${item.city} ${item.region} ${item.area}`).includes(term)));
      q('#report-grid').innerHTML=reports.map(reportCard).join('');
      q('#report-grid').hidden=!reports.length;
      q('#missing-empty').hidden=!!reports.length;
      const drafts=[].filter(item=>item.type===page&&(species==='all'||item.species===species)&&(!term||normal(`${item.city} ${item.region} ${item.area}`).includes(term))).sort((a,b)=>String(b.updated).localeCompare(String(a.updated)));
      q('#report-drafts').hidden=!drafts.length;
      q('#report-draft-grid').innerHTML=drafts.map(item=>`<article class="report-draft-card">${validPhoto(item.photo)?`<img src="${safe(item.photo)}" alt="${safe(item.name||'Zwierzę ze zgłoszenia')}">`:''}<p class="draft-kind">Szkic · ${item.type==='found'?'Znaleziono':'Zaginął'}</p><h3>${safe(item.name||({dog:'Pies',cat:'Kot',other:'Zwierzę'}[item.species])||'Zwierzę')}</h3><p>${safe(item.city)} · woj. ${safe(item.region)}<br>${safe(item.date?.split('-').reverse().join('.')||'')}</p><div class="draft-actions"><a class="text-button" href="/missing/new/?edit=${encodeURIComponent(item.id)}">Edytuj zgłoszenie<i data-lucide="arrow-up-right"></i></a><button class="icon-button" type="button" data-delete-report="${safe(item.id)}" aria-label="Usuń szkic ${safe(item.name||'zgłoszenia')}"><i data-lucide="trash-2"></i></button></div></article>`).join('');
      const next=new URLSearchParams();if(term)next.set('location',q('#missing-location').value.trim());if(species!=='all')next.set('species',species);
      history.replaceState(null,'',`/${board}/${next.size?'?'+next.toString():''}`);
      document.querySelectorAll('.page-tabs a').forEach(link=>{const url=new URL(link.href);url.search=next.toString();link.href=url.pathname+url.search;});
      window.RafrafSelects?.sync();renderIcons();
    };
    form.addEventListener('submit',event=>{event.preventDefault();renderReports();});
    q('#missing-species').addEventListener('change',renderReports);
    q('#missing-reset').addEventListener('click',()=>{q('#missing-location').value='';q('#missing-species').value='all';renderReports();});

    renderReports();
    if(params.get('draft')==='saved')announce('Szkic zapisany na tym urządzeniu. Zgłoszenie nie jest jeszcze opublikowane.');
  }
  const showError=(form,output,field,message)=>{
    form.querySelectorAll('[aria-invalid=true]').forEach(element=>element.removeAttribute('aria-invalid'));
    output.hidden=false;output.textContent=message;
    if(field){field.setAttribute('aria-invalid','true');field.setAttribute('aria-describedby',output.id);const control=field.tagName==='SELECT'?field.parentElement.querySelector('.select-trigger')||field:field;control.setAttribute('aria-invalid','true');control.focus();}
  };
  const clearFormError=form=>form.addEventListener('input',event=>{event.target.removeAttribute('aria-invalid');});
  if(page==='contact'){
    const form=q('#contact-form');
    let prepared='';
    clearFormError(form);
    q('#contact-message').addEventListener('input',event=>{q('#contact-length').textContent=`${event.target.value.length} / 5000`;});
    form.addEventListener('input',()=>{q('#email-ready').hidden=true;});
    form.addEventListener('change',()=>{q('#email-ready').hidden=true;});
    form.addEventListener('submit',event=>{
      event.preventDefault();const name=q('#contact-name'),email=q('#contact-email'),message=q('#contact-message'),topic=q('#contact-topic'),error=q('#contact-error');
      if(!name.value.trim())return showError(form,error,name,'Podaj swoje imię.');
      if(!email.value.trim()||!email.validity.valid)return showError(form,error,email,'Podaj poprawny adres e-mail.');
      if(message.value.trim().length<10)return showError(form,error,message,'Napisz wiadomość zawierającą przynajmniej 10 znaków.');
      error.hidden=true;
      prepared=`${message.value.trim()}\n\n${name.value.trim()}\nE-mail do odpowiedzi: ${email.value.trim()}`;
      q('#email-compose').href=`mailto:support@rafraf.pl?subject=${encodeURIComponent('RafRaf — '+topic.selectedOptions[0].text)}&body=${encodeURIComponent(prepared)}`;
      q('#email-ready').hidden=false;q('#email-ready').focus({preventScroll:true});q('#email-ready').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth',block:'nearest'});
    });
    q('#copy-contact').addEventListener('click',async()=>{try{await navigator.clipboard.writeText(prepared);announce('Skopiowano treść wiadomości.');}catch{announce('Nie udało się skopiować. Otwórz wiadomość w swojej poczcie.');}});
  }
  if(page==='report-form'||page==='report'){location.replace('/dashboard/lost-found/?new=1');}
})();
