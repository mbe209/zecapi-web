(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const local = location.protocol === 'file:' || ['localhost','127.0.0.1','[::1]'].includes(location.hostname);
  const ideas = [
    ['Heute legst du auf! Ich wünsche dir 2027 eine Tanzfläche in jeder Küche.', 'Auf ein Jahr voller Abende, an denen wir noch genau ein Lied hören. Und dann noch eins.'],
    ['Das ganze Stadion ist voll. Und der Applaus gehört dir! Happy New Year!', 'Auf all die kleinen Siege, für die du 2027 ein ganzes Stadion verdient hast.'],
    ['Der Fensterplatz ist für dich reserviert. Auf ein Jahr voller gemeinsamer Abenteuer!', 'Wenn irgendwo auf der Welt das Glück landet, wünsche ich dir einen Platz in der ersten Reihe.']
  ];
  const scenes = ['dj','stadion','air'];
  const names = ['Die Welt als Platte','Honolulu','Zecapi Air'];
  const form = $('form'), wish = $('wish'), player = $('intro');
  const footer = document.querySelector('footer');
  let active, card, previewOrigin, suggestion = 0, lastIdea = '', link = '';
  const stage = createStage();
  function screen(id) {
    if (active === 'show') stage.close();
    if (active === 'movie') player.pause();
    active = id;
    for (const section of document.querySelectorAll('main > section')) section.hidden = section.id !== id;
    footer.hidden = ['editor','sharing','movie'].includes(id);
    $('exit').textContent = previewOrigin ? '← Vorschau beenden' : 'Eigene Silvesterpost gestalten →';
    $(id).tabIndex = -1;
    $(id).focus({preventScroll:true});
    window.scrollTo(0,0);
  }
  function forWhom(name) {return name ? 'Für ' + name : 'Für dich';}
  function update() {
    $('dedication').textContent = forWhom($('to').value.trim());
    $('count').textContent = wish.value.length + ' / 280';
    wish.setCustomValidity('');
  }
  function setIdea() {
    lastIdea = wish.value = ideas[form.elements.motiv.value][suggestion];
    update();
  }
  function selectScene(){
    const n = form.elements.motiv.value;
    $('art').src = 'media/' + scenes[n] + '.webp';
    $('poster').dataset.motif = n;
    suggestion = 0;
    if (!wish.value.trim() || wish.value === lastIdea) setIdea();
    update();
  }
  form.oninput = update;
  form.onchange = e => { if (e.target.name === 'motiv') selectScene(); };
  $('suggest').onclick = () => {
    if (wish.value.trim() && wish.value !== lastIdea && !confirm('Eigenen Gruß durch eine Textidee ersetzen?')) return;
    suggestion = 1 - suggestion;
    setIdea();
  };
  if (matchMedia('(hover:hover) and (prefers-reduced-motion:no-preference)').matches) {
    const poster = $('poster');
    poster.onpointermove = event => {
      const r = poster.getBoundingClientRect();
      const x = (event.clientX - r.left)/r.width, y = (event.clientY - r.top)/r.height;
      poster.style.setProperty('--ry', (x-.5)*8+'deg');
      poster.style.setProperty('--rx', (.5-y)*8+'deg');
      poster.style.setProperty('--shine', 100-x*100+'%');
    };
    poster.onpointerleave = () => poster.removeAttribute('style');
  }

  function compose(){
    if (!wish.value.trim()) wish.setCustomValidity('Schreib noch einen kleinen Gruß.');
    if (!form.reportValidity()) return false;
    const motiv = Number(form.elements.motiv.value);
    // Reuse the validated Christmas codec; the motif also determines the finale.
    card = {motiv, finale:motiv, an:$('to').value.trim(), von:$('from').value.trim(), text:wish.value.trim()};
    try {
      link = KartenLink.encode(card);
      if (!KartenLink.decode(new URL(link).hash)) throw Error('Bitte kürze deinen Gruß etwas.');
      return true;
    } catch (e) {
      wish.setCustomValidity(e.message);
      form.reportValidity();
      return false;
    }
  }
  form.onsubmit = event => {
    event.preventDefault();
    if (!compose()) return;
    $('summary').textContent = forWhom(card.an) + ' · ' + names[card.motiv];
    $('url').value = link;
    $('shareStatus').textContent = '';
    $('native').hidden = local || !navigator.share;
    $('local').hidden = !local;
    $('qrButton').hidden = local;
    $('qrButton').setAttribute('aria-expanded','false');
    $('qr').hidden = true;
    $('copy').classList.toggle('primary', $('native').hidden);
    $('copy').textContent = local ? 'Testlink kopieren' : 'Link kopieren';
    screen('sharing');
  };
  $('edit').onclick = () => screen('editor');
  $('url').onclick = e => e.target.select();
  $('native').onclick = async () => {
    try { await navigator.share({title:'Zecapis Silvesterpost',text:'Ein Neujahrsgruß für dich!',url:link}); }
    catch (e) {if (e.name !== 'AbortError') $('shareStatus').textContent = 'Bitte kopiere den Link und teile ihn in deiner App.';}
  };
  $('copy').onclick = async () => {
    try {await navigator.clipboard.writeText(link); $('shareStatus').textContent = 'Link kopiert.';}
    catch { $('url').focus(); $('url').select(); $('shareStatus').textContent = 'Kopiere den markierten Link.'; }
  };
  $('qrButton').onclick = () => {
    const canvas = $('qr');
    if (canvas.hidden) {
      try { KartenLink.qr(link,canvas); }
      catch { $('shareStatus').textContent = 'Bitte nutze stattdessen den Kartenlink.'; return; }
    }
    canvas.hidden = !canvas.hidden;
    $('qrButton').setAttribute('aria-expanded',String(!canvas.hidden));
  };
  function addressCard() {
    $('coverName').textContent = $('address').textContent = forWhom(card.an);
    $('sender').textContent = card.von ? 'Ein Neujahrsgruß von ' + card.von : 'Ein Neujahrsgruß wartet auf dich.';
    $('message').textContent = card.text;
    $('signature').textContent = card.von;
    $('venue').textContent = names[card.motiv] + '   /   2027';
    $('starName').textContent = card.an ? card.an + ', die Bühne gehört dir!' : 'Die Bühne gehört dir!';
  }
  function readError(){
    if (active !== 'movie') return;
    $('problem').textContent = 'Der Film konnte nicht starten. Du kannst direkt zum Gruß weitergehen.';
    $('retry').hidden = false;
  }
  function play(){
    screen('movie');
    $('problem').textContent = '';
    $('retry').hidden = true;
    if (!player.getAttribute('src') || player.error) player.src = 'media/intro.mp4';
    player.currentTime = 0;
    player.play().catch(readError);
  }
  player.onerror = readError;
  player.onended = $('skip').onclick = () => { if (active === 'movie') screen('letter'); };
  $('open').onclick = $('retry').onclick = $('replay').onclick = play;
  $('preview').onclick = $('review').onclick = () => {
    if (active === 'editor' && !compose()) return;
    previewOrigin = active;
    addressCard();
    play();
  };
  function perform(live) {
    screen('show');
    stage.open(scenes[card.motiv],card.an,live);
  }
  $('live').onclick = () => perform(true);
  $('offline').onclick = () => perform(false);
  $('return').onclick = () => screen('letter');
  $('exit').onclick = () => {
    if (previewOrigin) { screen(previewOrigin); previewOrigin = null; }
    else { location.hash = ''; }
  };
  function route(){
    previewOrigin = null;
    if (!location.hash || location.hash === '#vorschau'){
      form.reset();
      wish.value = '';
      selectScene();
      screen('editor');
    } else {
      card = KartenLink.decode(location.hash);
      if (!card || card.motiv !== card.finale) return screen('invalid');
      addressCard();
      screen('cover');
    }
  }
  window.addEventListener('hashchange', route);
  document.addEventListener('keydown', e => {
    if (e.key !== 'Escape') return;
    if (active === 'show') screen('letter');
    else if (active === 'movie') screen('letter');
    else if (previewOrigin) $('exit').click();
    else if (active === 'sharing') screen('editor');
  });
  document.addEventListener('visibilitychange', () => {if (document.hidden) player.pause();});
  route();
})();
