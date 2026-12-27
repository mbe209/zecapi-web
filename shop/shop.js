'use strict';
(() => {
  const $ = sel => document.querySelector(sel);
  const el = (tag, cls, text) => {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text !== undefined) node.textContent = text;
    return node;
  };
  const button = (text, fn, cls) => {
    const b = el('button',cls,text);
    b.type = 'button';
    b.onclick = fn;
    return b;
  };
  const euro = new Intl.NumberFormat('de-DE',{style:'currency',currency:'EUR'});
  const price = cents => euro.format(cents / 100);
  const form = $('#preorder');
  const recipient = new URL(form.action).pathname.slice(1);
  const college = 'Zeta Kappa Pi';
  const categories = ['Alle',college,'Kleidung','Kinder','Accessoires','Zuhause','Unterwegs','Sticker','Geschenksets'];
  const preview = location.protocol === 'file:' && location.hash === '#vorschau';
  const key = 'zecapi.shop.v1' + (preview ? '.vorschau' : '');
  const detail = $('#detail'), cart = $('#cart');
  const winter = window.zecapiWinter;
  const baseItems = [...winter.items,...window.zecapiCollege];
  let items = baseItems, motifs = winter.motifs, active = location.hash==='#zeta'?college:'Alle', released = false;
  const itemById = id => items.find(i=>i.id===id);
  const sticker = id => motifs.find(s=>s.id===id);
  const isNew = item => !baseItems.includes(item);
  const normalize = s => s.toLowerCase().replaceAll('ß','ss').normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim();
  const art = (src,alt='',lazy=false) => {
    const img = new Image();
    img.alt = alt;
    if(lazy) img.loading = 'lazy';
    img.src = src;
    return img;
  };
  const heading = item => item.type+' · '+item.name;
  const photos = item => item.pic ? [item.pic] : item.components.map(id=>itemById(id).pic);
  const singleMotif = item => item.id==='E01';
  function visual(item, choice, lazy=false) {
    const frame = el('span','visual');
    if (!item.pic) {
      const strip = el('span','pair'+(item.components.length===2?' two':''));
      item.components.forEach(id=>{
        const part = itemById(id);
        const tile = el('span');
        tile.append(art(part.pic,heading(part),lazy));
        strip.append(tile);
      });
      frame.append(strip);
    } else {
      const selected = choice && singleMotif(item) ? sticker(choice) : null;
      frame.append(art(selected?.pic || item.pic, selected?.quote || heading(item),lazy));
    }
    return frame;
  }
  function filterBy(cat,clear=false) {
    active=cat;
    if(clear) $('#query').value='';
    for(const b of $('#filters').children) b.setAttribute('aria-pressed',String(b.textContent===active));
    render();
  }
  function filters() {
    const names = [...categories];
    if(released) names.splice(1,0,'Silvester');
    $('#filters').replaceChildren(...names.map(name=>{
      const b=button(name,()=>filterBy(name),name==='Silvester'?'premiere':'');
      b.setAttribute('aria-pressed',String(name===active));
      return b;
    }));
  }
  function render() {
    const q=normalize($('#query').value);
    const list=items.filter(i=>{
      if(active===college && !i.mark) return false;
      if(active==='Silvester' && !isNew(i) && !singleMotif(i)) return false;
      if(!['Alle',college,'Silvester'].includes(active) && i.category!==active) return false;
      const tags=i.mark ? [college,'Zecapi ΖΚΠ ZKP CKP Campus College π',i.mark,i.description] :
        [isNew(i)?'Silvester Rappy New Year':'Weihnachten'];
      const terms=[i.id,i.category,i.type,i.name,i.info,...tags];
      if(singleMotif(i)) terms.push(...motifs.map(m=>m.id+' '+m.name+' '+m.quote));
      if(i.components) terms.push(...i.components.map(k=>heading(itemById(k))));
      const haystack=normalize(terms.join(' '));
      return q.split(/\s+/).every(term=>haystack.includes(term));
    });
    const sort=$('#sortBy').value;
    if(sort==='abc') list.sort((a,b)=>a.name.localeCompare(b.name,'de'));
    if(sort==='up'||sort==='down') list.sort((a,b)=>(a.cents-b.cents)*(sort==='up'?1:-1));
    $('#results').textContent=list.length+' Artikel';
    $('#empty').hidden=!!list.length;
    const frag=document.createDocumentFragment();
    for(const [idx,i] of list.entries()) {
      const match=q && motifs.find(m=>normalize(m.id+' '+m.name+' '+m.quote).includes(q));
      const choice=singleMotif(i) ? match?.id || ((active==='Silvester'||(released&&/silvester|rappy/.test(q)))?'S01':undefined) : undefined;
      const card=button('',()=>showProduct(i,choice),'card');
      card.dataset.item=i.id;
      card.setAttribute('aria-label',heading(i)+', '+price(i.cents)+', Details ansehen');
      const frame=visual(i,choice,idx>=4);
      const plus=el('span','plus','+'); plus.setAttribute('aria-hidden','true');
      frame.append(plus);
      if(i.saving>0) frame.append(el('span','badge',price(i.saving)+' sparen'));
      const desc=el('span','desc');
      desc.append(el('span','kind',i.type),el('span','',price(i.cents)));
      card.append(frame,desc,el('strong','',i.name),el('span','mini',singleMotif(i)?motifs.length+' Motive zur Auswahl':i.info));
      frag.append(card);
    }
    $('#products').replaceChildren(frag);
  }

  // Varianten der enthaltenen Artikel gelten auch für die Geschenksets.
  function options(item) {
    if(singleMotif(item)) return [['Motiv',motifs.map(m=>m.id)]];
    if(!item.pic) return item.components.flatMap(id=>options(itemById(id)));
    const sizes=['XS','S','M','L','XL','2XL','3XL'];
    if(item.mark) return [['Größe',sizes]];
    if(item.type==='T-Shirt') return [['Schnitt',['Gerade','Tailliert']],['Shirtgröße',sizes]];
    if(['Weihnachtspullover','Hoodie','Zipperjacke'].includes(item.type)) return [['Größe',sizes]];
    if(item.type==='Kindershirt') return [['Kindergröße',['104','116','128','140','152','164']]];
    if(item.id==='A05') return [['Sockengröße',['35–38','39–42','43–46']]];
    if(item.id==='H01') return [['Hutgröße',['Nach Absprache','54 cm','55 cm','56 cm','57 cm','58 cm','59 cm','60 cm','61 cm','62 cm']]];
    return [];
  }
  const optionText = v => sticker(v) ? v+' · '+sticker(v).name : v;
  const lineLabel = row => row.values.map(optionText).join(' · ');
  function quantity(value,set,max=99) {
    const box=el('div','qty'), label=el('output');
    const minus=button('−',()=>change(-1)),plus=button('+',()=>change(1));
    minus.setAttribute('aria-label','Menge verringern');
    plus.setAttribute('aria-label','Menge erhöhen');
    label.setAttribute('aria-label','Menge');
    function change(amount) {
      value=Math.max(1,Math.min(max,value+amount));
      label.textContent=value;
      minus.disabled=value===1; plus.disabled=value===max;
      if(amount) set(value);
    }
    change(0);box.append(minus,label,plus);return box;
  }
  function showProduct(item,choice) {
    const gallery=el('div','gallery'), text=el('div','detailText');
    const stage=visual(item,choice), thumbs=el('div','thumbs');
    gallery.append(stage);
    let qty=1;
    const title=el('h2','',item.name); title.id='productName';
    text.append(el('p','kind',item.type+'   /   '+item.id),title,el('p','value',price(item.cents)));
    if(item.saving) text.append(el('span','save',price(item.saving)+' günstiger als '+(item.id==='B03'?'beide Stickerpacks zusammen':'einzeln')));
    text.append(el('p','',item.info));
    if(item.description)text.append(el('p','',item.description));
    const quote=el('p');
    const fields=options(item).map(([name,values])=>{
      const label=el('label','',name);
      const select=el('select');
      for(const v of values) select.add(new Option(optionText(v),v));
      if(values.includes(choice)) select.value=choice;
      label.append(select); text.append(label);
      return select;
    });
    function focusPhoto(idx,pic,alt) {
      stage.replaceChildren(art(pic,alt));
      [...thumbs.children].forEach((b,j)=>b.setAttribute('aria-pressed',String(idx===j)));
    }
    if(singleMotif(item)){
      const select=fields[0];
      const display=()=>{
        const m=sticker(select.value);
        focusPhoto(motifs.indexOf(m),m.pic,m.name);
        quote.textContent='„'+m.quote+'“';
      };
      for(const m of motifs) {
        const b=button('',()=>{select.value=m.id;display()});
        b.append(art(m.pic,optionText(m.id)));thumbs.append(b);
      }
      select.onchange=display;display();text.append(quote);
    } else if(!item.pic || item.motifs || item.art) {
      const pics = item.motifs ? [item.pic,...item.motifs.map(k=>sticker(k).pic)] :
        item.art ? [item.pic,item.art] : photos(item);
      const labels = item.motifs ? [item.name,...item.motifs.map(k=>sticker(k).quote)] :
        item.mark ? [heading(item),item.mark+' · Motivansicht'] :
        item.art ? ['Beide Schnitte','Druckmotiv'] : item.components.map(id=>heading(itemById(id)));
      pics.forEach((pic,index)=>{
        const b=button('',()=>focusPhoto(index,pic,labels[index]));
        b.append(art(pic,labels[index]));b.setAttribute('aria-pressed',String(!!item.pic && index===0));thumbs.append(b);
      });
    }
    if(thumbs.childElementCount)gallery.append(thumbs);
    const action=el('div','action');
    action.append(quantity(1,n=>qty=n),button('In den Warenkorb',()=>{
      const values=fields.map(f=>f.value);
      const old=rows.find(r=>r.id===item.id && JSON.stringify(r.values)===JSON.stringify(values));
      if(old) old.qty=Math.min(9999,old.qty+qty);
      else rows.push({id:item.id,values,qty});
      persist();detail.close();openCart();
    },'dark'));
    text.append(action,el('small','', 'Nur auf Anfrage vorbestellbar. Keine Direktlieferung. Richtpreis inkl. Steuern, zzgl. Versand.'));
    $('#detailBody').replaceChildren(gallery,text);
    detail.showModal();detail.scrollTop=0;
  }
  // Nur Artikelnummer, Menge und gültige Varianten speichern, nie Preise oder Kontaktdaten.
  let rows=[];
  function restore(){
    try{
      const data=JSON.parse(localStorage.getItem(key));
      if(Array.isArray(data))rows=data.filter(row=>{
        const item=itemById(row?.id);
        if(!item||!Array.isArray(row.values)||!Number.isSafeInteger(row.qty)||row.qty<1||row.qty>9999)return false;
        const spec=options(item);
        return spec.length===row.values.length&&spec.every(([,values],idx)=>values.includes(row.values[idx]));
      });
    }catch{}
    count();
  }
  function count(){
    const total=rows.reduce((n,r)=>n+r.qty,0);
    $('#count').textContent=total;
    $('#openCart').setAttribute('aria-label','Warenkorb öffnen, '+total+' Artikel');
  }
  function persist(){
    count();
    try{localStorage.setItem(key,JSON.stringify(rows))}catch{}
  }
  function totals(){
    const sum=rows.reduce((n,r)=>n+itemById(r.id).cents*r.qty,0);
    $('#total').textContent=price(sum);
    const list=rows.map(r=>{
      const i=itemById(r.id);
      return r.qty+' × '+i.id+' '+heading(i)+(r.values.length?' ('+lineLabel(r)+')':'')+' — '+price(i.cents*r.qty);
    });
    const body=['Hallo Zecapi-Team,','','ich möchte folgende Artikel unverbindlich vorbestellen.','',...list,'','Zwischensumme '+price(sum)+' zzgl. Versand.','Bitte teilt mir Verfügbarkeit, Endpreis mit Versand und Lieferzeit mit.','','Vielen Dank!'].join('\r\n');
    form.elements.Auswahl.value=list.join(' | ');
    form.elements.Zwischensumme.value=price(sum)+' zzgl. Versand (Richtpreis)';
    const mail='mailto:'+recipient+'?subject='+encodeURIComponent('Zecapi Shop – unverbindliche Vorbestellung')+'&body=';
    const full=mail+encodeURIComponent(body);
    const long=full.length>1850;
    $('#long').hidden=!long;
    $('#mail').href=long ? mail+encodeURIComponent('Hallo Zecapi-Team, bitte schickt mir ein unverbindliches Angebot für die Artikel in der angehängten Auswahl. Vielen Dank!') : full;
    $('#download').href='data:text/plain;charset=utf-8,'+encodeURIComponent(body);
  }
  function drawCart(){
    const lines=$('#lines');
    lines.replaceChildren();
    $('#summary').hidden=!rows.length;
    if(rows.length)$('#sent').hidden=true;
    if(!rows.length && $('#sent').hidden)lines.append(el('p','','Dein Warenkorb ist noch leer.'));
    rows.forEach((row,index)=>{
      const item=itemById(row.id);
      const line=el('div','line'),data=el('div'),label=el('div','sum'),total=el('strong','',price(item.cents*row.qty));
      label.append(el('span','',heading(item)),total);
      const controls=el('div','action');
      const del=button('Entfernen',()=>{
        rows.splice(index,1);persist();drawCart();
        const buttons=$('#lines').querySelectorAll('button.remove');
        (buttons[index]||buttons[index-1]||$('#back')).focus();
      },'remove');
      del.setAttribute('aria-label',heading(item)+' entfernen');
      controls.append(quantity(row.qty,n=>{
        row.qty=n;total.textContent=price(item.cents*n);persist();totals();
      },9999),del);
      data.append(label,el('small','',lineLabel(row)),el('small','',price(item.cents)+' je '+(item.components?'Set':'Stück')),controls);
      line.append(visual(item,row.values[0]),data);lines.append(line);
    });
    totals();
  }
  let sending=false;
  const submit=$('#request'),feedback=$('#response');
  function lock(state) {
    sending=state;
    for(const node of form.querySelectorAll('input, button'))node.disabled=state;
    $('#lines').inert=state;
    submit.textContent=state?'Wird übermittelt …':'Unverbindlich vorbestellen';
  }
  form.onsubmit=async event=>{
    event.preventDefault();
    if(sending || !rows.length || !form.reportValidity() || form.elements._honey.value)return;
    if(location.protocol==='file:'){
      feedback.textContent='Lokale Ansicht. Der Versand ist nur im Online-Shop möglich.';
      feedback.hidden=false;return;
    }
    totals();
    const snapshot=JSON.stringify(rows);
    const data=new FormData(form);
    const controller=new AbortController();
    const timeout=setTimeout(()=>controller.abort(),105000);
    const slow=setTimeout(()=>{
      feedback.textContent='Der Versand dauert länger. Bitte warte auf die Rückmeldung, damit die Anfrage nur einmal ankommt.';
      feedback.hidden=false;
    },12000);
    feedback.hidden=true;
    $('#mail').hidden=true;
    $('#long').hidden=true;
    lock(true);
    try {
      const result=await fetch('https://formsubmit.co/ajax/'+recipient,{
        method:'POST',headers:{Accept:'application/json'},
        body:data,signal:controller.signal,credentials:'omit'
      });
      if(!result.ok)throw Error('HTTP '+result.status);
      const ack=await result.json();
      if(ack.success!==true && ack.success!=='true')throw Error('No acknowledgement');
      feedback.hidden=true;
      form.reset();
      if(JSON.stringify(rows)===snapshot){rows=[];persist()}
      const sent=$('#sent');
      sent.textContent='Vielen Dank! Deine unverbindliche Vorbestellung wurde an den Versanddienst übergeben. Wir melden uns per E-Mail. Ein Liefertermin steht noch nicht fest.';
      drawCart();sent.hidden=false;
      cart.scrollTop=0;
      if(cart.open)sent.focus();
    } catch {
      feedback.textContent='Die Übermittlung wurde nicht bestätigt. Deine Auswahl bleibt erhalten. Bei Bedarf kannst du uns direkt per E-Mail erreichen.';
      feedback.hidden=false;
      // Das Formular und der Warenkorb bleiben für eine manuelle Anfrage erhalten.
    } finally {
      clearTimeout(timeout);clearTimeout(slow);lock(false);
      $('#mail').hidden=false;totals();
    }
  };
  function openCart(){
    drawCart();cart.showModal();cart.scrollTop=0;
  }
  $('#openCart').onclick=openCart;
  $('#back').onclick=()=>cart.close();
  $('.contact').textContent=recipient;
  for(const d of [cart,detail]){
    d.querySelector('.exit').onclick=()=>d.close();
    d.onclick=e=>{
      if(e.target!==d)return;
      const r=d.getBoundingClientRect();
      if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close();
    };
  }
  $('#query').oninput=render; $('#sortBy').onchange=render;
  $('#reset').onclick=()=>filterBy('Alle',true);
  for (const pin of document.querySelectorAll('.showcase [data-product]')) {
    pin.onclick = () => showProduct(itemById(pin.dataset.product));
  }
  function showCategory(category){
    filterBy(category,true);
    $('#sortiment').scrollIntoView();
    $('#filters [aria-pressed=true]').focus({preventScroll:true});
  }
  $('#gift').onclick=()=>showCategory('Geschenksets');
  $('#showCollege').onclick=()=>showCategory(college);
  window.addEventListener('hashchange',()=>{
    if(location.hash==='#zeta')filterBy(college,true);
  });

  // Eine gemeinsame Uhr mit der Startseite. Vor der Freigabe kein Abruf des zweiten Katalogs.
  let timer,loading=false;
  function refresh(){
    clearTimeout(timer);
    const left=shopRelease-Date.now();
    if(left>0&&!preview){
      if(released)location.reload();
      else timer=setTimeout(refresh,Math.min(left,60000));
      return;
    }
    if(released||loading)return;
    loading=true;
    const script=document.createElement('script');
    script.src='finale.js';
    script.onload=()=>{
      loading=false;
      if(!preview&&Date.now()<shopRelease){refresh();return}
      const late=window.zecapiFinale;
      items=[...late.items,...baseItems];motifs=[...winter.motifs,...late.motifs];
      released=true;
      $('#issue').hidden=true;
      $('#preview').hidden=!preview;
      filters(); restore();
      const jump=location.hash==='#silvester';
      filterBy(jump?'Silvester':active);
      if(jump)$('#sortiment').scrollIntoView();
      if(cart.open)drawCart();
      timer=setTimeout(checkClock,60000);
    };
    script.onerror=()=>{
      loading=false;
      $('#issue').hidden=false;
      script.remove();
      timer=setTimeout(refresh,30000);
    };
    document.head.append(script);
  }
  function checkClock(){
    if(released && (Date.now()>=shopRelease||preview)) {
      clearTimeout(timer);timer=setTimeout(checkClock,60000);
    }else refresh();
  }
  document.addEventListener('visibilitychange',checkClock);
  window.addEventListener('pageshow',checkClock);
  window.addEventListener('storage',e=>{
    if(e.key===key){restore();if(cart.open)drawCart()}
  });
  filters();restore();render();refresh();
})();
