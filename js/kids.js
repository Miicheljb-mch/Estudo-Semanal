/* Espaço Kids: trilha, Memória de Pares, Coloque na Ordem, Missão e Cantinho dos Pais.
   Tudo fica só neste aparelho (localStorage). Nada sobre crianças vai para o banco. */
(function(){
var KP={
'2026-w53':[['👼','Anjo Gabriel'],['🏘️','Nazaré'],['💛','Maria'],['💤','José'],['👵','Isabel'],['🌟','Jesus']],
'2027-w01':[['🌠','A estrela'],['🐪','Camelos'],['👑','Herodes'],['🎁','Ouro, incenso e mirra'],['🛣️','Outro caminho'],['👶','Menino Jesus']],
'2027-w02':[['📖','A Palavra'],['🐑','Cordeiro de Deus'],['🏃','André'],['🌳','Natanael'],['🚶','Venham e vejam'],['🌊','João Batista']],
'2027-w03':[['🏜️','Deserto'],['🌊','Rio Jordão'],['🕊️','Pomba'],['💧','Batismo'],['🔊','Voz do Pai'],['🙋','Obedecer']],
'2027-w04':[['🏔️','40 dias'],['📜','Escrituras'],['🏫','Sinagoga'],['🐟','Rede cheia'],['🎣','Pedro'],['🚣','Pescadores']]};
var BASE=[['🕊️','Pomba'],['🌈','Arco-íris'],['🚢','Arca de Noé'],['🦁','Leão de Daniel'],['🐋','Grande peixe'],['⭐','Estrela de Belém'],['🐑','Ovelha'],['🍞','Pão'],['🌊','Mar Vermelho'],['🔥','Sarça ardente'],['👑','Rei'],['📖','Escrituras'],['⛰️','Monte'],['🐟','Peixes'],['🏺','Jarro'],['🪨','Pedra'],['🌳','Árvore'],['🐪','Camelo'],['🪽','Anjo'],['🙏','Oração'],['💧','Água'],['🌾','Trigo'],['🎣','Rede de pesca'],['🏠','Casa']];
function pairsFor(){var w=KP[wid()]||[],seen={},out=[];w.forEach(function(p){seen[p[1]]=1;seen[p[0]]=1;out.push(p)});shuf(BASE).forEach(function(p){if(out.length<16&&!seen[p[1]]&&!seen[p[0]]){seen[p[1]]=1;seen[p[0]]=1;out.push(p)}});window.__KP.last=out;return out}
window.__KP={BASE:BASE,KP:KP};
function wid(){return W[cur].id}
function tr(){var s=kget();s.tr=s.tr||{};return s}
window.kmark=function(k){var s=tr(),id=wid();s.tr[id]=s.tr[id]||{};s.tr[id][k]=1;ksave(s)};
function stat(id){var s=tr(),t=s.tr[id]||{};return{s:!!t.s,g:!!(t.g||(s.st&&s.st[id])),m:!!(s.ms&&s.ms[id]),p:!!(s.st&&s.st[id])}}
function songCard(K){var g=K.song;if(!g)return '';
  return '<div class="card ksong"><p class="muted" style="margin:0">🎵 Música da semana</p><h3 style="margin:2px 0 4px">'+esc(g.t)+'</h3><p class="muted" style="margin:0 0 6px;font-size:13px">'+esc(g.src)+'</p><p style="margin:0 0 10px">'+esc(g.d)+'</p><a class="btn" href="'+esc(g.url)+'" target="_blank" rel="noopener">▶ Ouvir e cantar</a><p class="muted" style="margin:8px 0 0;font-size:12px">Abre no site da Igreja (churchofjesuschrist.org) ou no app Música da Igreja.</p></div>'}
function totalStars(){var s=tr(),n=0;Object.keys(s.tr).forEach(function(k){n+=(s.tr[k].s?1:0)+(s.tr[k].g?1:0)});n+=Object.keys(s.ms||{}).length+Object.keys(s.st||{}).length;return n}
function confetti(host){
  var cs=['#ff6b6b','#ffd23f','#4caf50','#2f7bff','#b388eb','#ff9f1c'],f=document.createElement('div');f.className='kconf';
  for(var i=0;i<46;i++){var p=document.createElement('i');p.style.left=(Math.random()*100)+'%';p.style.background=cs[i%6];p.style.animationDelay=(Math.random()*.4)+'s';p.style.setProperty('--dx',(Math.random()*160-80)+'px');p.style.transform='rotate('+Math.random()*360+'deg)';f.appendChild(p)}
  (host||document.body).appendChild(f);setTimeout(function(){f.remove()},2600)}
function starsRow(n,t){t=t||3;return '<p class="stars" style="text-align:center">'+'★'.repeat(n)+'☆'.repeat(t-n)+'</p>'}

/* ---------- início do Kids ---------- */
window.kids=function(){
  kstop();var K=kdata(),el=$('kids'),st=kget(),id=W[cur].id;
  var head='<div class="khead"><div><h2 style="margin:0">Oi, '+esc(me.nickname)+'!</h2><p class="muted" style="margin:2px 0 0">'+esc(W[cur].title)+'</p></div><div class="kstar" aria-label="Suas estrelas"><span>⭐</span><b>'+totalStars()+'</b></div></div>';
  if(!K){el.innerHTML=head+box('<p><b>Em breve!</b></p><p class="muted">O conteúdo kids desta semana ainda não foi publicado. Escolha outra semana acima ou veja seu álbum.</p>')+'<div class="row"><button class="btn ghost" id="kal" type="button">📒 Meu álbum</button></div>';$('kal').onclick=album;return}
  var S=stat(id),steps=[['story','📖','História',S.s],['play','🎮','Brincar',S.g],['fam','🎯','Missão',S.m],['album','🏆','Prêmio',S.p]],cur1=steps.findIndex(function(x){return !x[3]});
  el.innerHTML=head+'<div class="ktrail" role="list">'+steps.map(function(x,i){return '<button type="button" role="listitem" class="kstep'+(x[3]?' done':'')+(i===cur1?' now':'')+'" data-k="'+x[0]+'"><span class="kc">'+(x[3]?'⭐':x[1])+'</span><b>'+x[2]+'</b></button>'}).join('<i class="kln"></i>')+'</div>'+
    (cur1<0?'<p class="kbig" style="text-align:center;margin:6px 0">🎉 Trilha completa! Você é demais!</p>':'<p class="muted" style="text-align:center;margin:6px 0">Toque na bolinha com brilho para continuar.</p>')+
    songCard(K)+'<div class="row" style="justify-content:center"><button class="btn ghost" id="kpar" type="button">👨‍👩‍👧 Cantinho dos pais</button></div>';
  el.querySelectorAll('.kstep').forEach(function(b){b.onclick=function(){var k=b.dataset.k;if(k==='play')kplaymenu(K);else if(k==='album')album();else ({story:kstory,fam:kfam})[k](K)}});
  $('kpar').onclick=function(){parents(K)}
};
function kplaymenu(K){
  var el=$('kids'),T=[['paint','🎨','Pinte de memória'],['pairs','🃏','Memória de pares'],['order','🔢','Coloque na ordem'],['quiz','❓','Quiz kids'],['verse','🧠','Memorize o versículo']];
  el.innerHTML=kbar()+'<h2>Vamos brincar!</h2><div class="kgrid">'+T.map(function(x){return '<button type="button" data-k="'+x[0]+'"><i>'+x[1]+'</i>'+x[2]+'</button>'}).join('')+'</div>';kback();
  el.querySelectorAll('.kgrid button').forEach(function(b){b.onclick=function(){({paint:kpaint,pairs:kpairs,order:korder,quiz:kquiz,verse:kverse})[b.dataset.k](K)}})
}

/* ---------- memória de pares ---------- */
function kpairs(K){
  var el=$('kids'),P=pairsFor();
  var cards=shuf(P.reduce(function(a,p,i){a.push({p:i,t:'e',v:p[0]});a.push({p:i,t:'l',v:p[1]});return a},[])),open=[],found=0,tries=0,lock=false;
  el.innerHTML=kbar()+'<h2 style="margin:6px 0">🃏 Memória de pares</h2><p class="muted">Ache a figura e o nome que combinam. Tentativas: <b id="ktr">0</b></p><div class="kpairs k16">'+cards.map(function(c,i){return '<button type="button" class="kcard" data-i="'+i+'" aria-label="Carta virada para baixo"><span class="f"><i>?</i></span><span class="b '+c.t+(c.t==="e"?" e":"")+'">'+esc(c.v)+'</span></button>'}).join('')+'</div>';kback();
  el.querySelectorAll('.kcard').forEach(function(b){b.onclick=function(){
    if(lock||b.classList.contains('up')||b.classList.contains('ok'))return;b.classList.add('up');open.push(b);
    if(open.length===2){tries++;$('ktr').textContent=tries;lock=true;var a=cards[+open[0].dataset.i],c=cards[+open[1].dataset.i];
      if(a.p===c.p){open.forEach(function(x){x.classList.add('ok')});open=[];lock=false;found++;if(found===P.length)setTimeout(fin,500)}
      else setTimeout(function(){open.forEach(function(x){x.classList.remove('up')});open=[];lock=false},900)}}});
  function fin(){kmark('g');var n=tries<=22?3:tries<=32?2:1;
    el.innerHTML=kbar()+'<div class="card" style="text-align:center">'+starsRow(n)+'<h3 style="margin:0">Você achou todos os pares!</h3><p class="kbig">Em '+tries+' tentativas</p></div><div class="row" style="justify-content:center"><button class="btn" id="kag" type="button">Jogar de novo</button><button class="btn ghost" id="kbk" type="button">Voltar à trilha</button></div>';
    kback();confetti(el);$('kag').onclick=function(){kpairs(K)};$('kbk').onclick=function(){kids()}}
}

/* ---------- coloque na ordem ---------- */
function korder(K){
  var el=$('kids'),S=K.story,idx=[0,Math.floor(S.length/2),S.length-1],tries=0,pick=[],order=shuf(idx);
  if(order.join()===idx.join())order=order.slice().reverse();
  function draw(){
    el.innerHTML=kbar()+'<h2 style="margin:6px 0">🔢 Coloque na ordem</h2><p class="muted">Toque nas cenas na ordem em que aconteceram: primeiro, depois, por último.</p><div class="kord">'+order.map(function(i){var n=pick.indexOf(i);return '<button type="button" class="kor'+(n>-1?' set':'')+'" data-i="'+i+'">'+kScene(wid(),i,S[i][0])+'<span class="kn">'+(n>-1?n+1:'')+'</span></button>'}).join('')+'</div><div class="row" style="justify-content:center"><button class="btn ghost" id="kclr" type="button">Limpar</button></div><p id="kmsg" class="kbig" style="text-align:center" aria-live="polite"></p>';
    kback();el.querySelectorAll('.kor').forEach(function(b){b.onclick=function(){var i=+b.dataset.i,n=pick.indexOf(i);if(n>-1){pick.splice(n,1)}else pick.push(i);draw();if(pick.length===3)check()}});
    $('kclr').onclick=function(){pick=[];draw()}}
  function check(){
    if(pick.join()===idx.join()){kmark('g');var n=tries===0?3:tries===1?2:1;el.querySelector('.kord').insertAdjacentHTML('afterend',starsRow(n)+'<p class="kbig" style="text-align:center">Isso! Na ordem certinha! 🎉</p><div class="row" style="justify-content:center"><button class="btn" id="kag" type="button">Jogar de novo</button><button class="btn ghost" id="kbk" type="button">Voltar à trilha</button></div>');$('kmsg').textContent='';confetti(el);
      el.querySelectorAll('.kor').forEach(function(b){b.disabled=true});$('kag').onclick=function(){korder(K)};$('kbk').onclick=function(){kids()}}
    else{tries++;$('kmsg').textContent='💛 Quase! Vamos tentar de novo?';setTimeout(function(){pick=[];draw()},1100)}}
  draw()
}

/* ---------- missão ---------- */
window.kfam=function(K){
  var el=$('kids'),st=kget(),id=wid(),done=!!(st.ms&&st.ms[id]);
  el.innerHTML=kbar()+'<div class="card" style="text-align:center"><p class="muted">Missão da semana</p><p class="kbig">'+esc(K.mission)+'</p><button class="kmiss'+(done?' done':'')+'" id="km" type="button">'+(done?'Missão cumprida! ⭐':'Cumpri a Missão!')+'</button>'+(done?'<p class="muted">Toque de novo se quiser desmarcar.</p>':'')+'</div><div class="row" style="justify-content:center"><button class="btn ghost" id="kpar" type="button">👨‍👩‍👧 Cantinho dos pais</button></div>';
  kback();$('kpar').onclick=function(){parents(K)};
  $('km').onclick=function(){var s=kget();s.ms=s.ms||{};if(s.ms[id]){delete s.ms[id];ksave(s);kfam(K)}else{s.ms[id]=1;ksave(s);$('km').className='kmiss done pop';$('km').textContent='Missão cumprida! ⭐';confetti(el);setTimeout(function(){kids()},1900)}}
};

/* ---------- cantinho dos pais (janela) ---------- */
function parents(K){
  var sh=$('sheet'),sum=K.story.map(function(s){return s[1]}).join(' ');
  sh.innerHTML='<div class="grab"></div><button class="ibtn close" id="shx" type="button" aria-label="Fechar"><svg class="ic" aria-hidden="true"><use href="#i-close"/></svg></button><span class="sh-ref">Para os pais</span><h3 class="sh-t">Cantinho dos pais</h3>'+
   '<h4 style="margin:6px 0">Resumo em 30 segundos</h4><p class="sh-x" style="font-size:16px">'+esc(sum)+'</p>'+
   (K.verse?'<h4 style="margin:14px 0 6px">Versículo da semana</h4><p class="sh-x" style="font-size:16px"><b>'+esc(K.verse.ref)+'</b> — '+esc(K.verse.text)+'</p>':'')+
   (K.song?'<h4 style="margin:14px 0 6px">Música da semana</h4><p class="sh-x" style="font-size:16px"><b>'+esc(K.song.t)+'</b> ('+esc(K.song.src)+'). '+esc(K.song.d)+' <a href="'+esc(K.song.url)+'" target="_blank" rel="noopener">Ouvir e cantar no site da Igreja</a></p>':'')+'<h4 style="margin:14px 0 6px">Para conversar no jantar</h4><ul>'+K.talk.map(function(t){return '<li>'+esc(t)+'</li>'}).join('')+'</ul>'+
   '<p class="muted">Dica: leia o resumo, deixe a criança ouvir a história, brincar e cumprir a missão. Tudo que a criança faz aqui fica só neste aparelho.</p>';
  document.body.classList.add('sheet-open');sh.scrollTop=0;$('shx').onclick=closeSheet
}
})();
