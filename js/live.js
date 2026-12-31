/* Quiz ao vivo (estilo Kahoot) com Supabase Realtime: Broadcast + Presence, sem tabelas.
   O anfitrião é a autoridade: envia a pergunta sem o gabarito, recebe as respostas e calcula os pontos. */
(function(){
var L=null;
var COL=['#E21B3C','#1368CE','#C98A00','#26890C'];
var SHP=['<path d="M12 4l10 16H2z"/>','<path d="M12 2l9 10-9 10-9-10z"/>','<circle cx="12" cy="12" r="9"/>','<rect x="4" y="4" width="16" height="16" rx="1"/>'];
function shape(i){return '<svg viewBox="0 0 24 24" width="26" height="26" fill="#fff" aria-hidden="true">'+SHP[i]+'</svg>'}
function root(){return $('live')}
function fmt(n){return String(n).replace(/\B(?=(\d{3})+(?!\d))/g,'.')}
function shuf(a){a=a.slice();for(var i=a.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1)),t=a[i];a[i]=a[j];a[j]=t}return a}
function wake(on){try{if(on&&navigator.wakeLock){navigator.wakeLock.request('screen').then(function(w){if(L)L.wl=w}).catch(function(){})}else if(L&&L.wl){L.wl.release();L.wl=null}}catch(e){}}

/* ---------- menu ---------- */
window.liveHome=function(){if(L&&L.ch){paint();return}menu()};
function menu(msg){
  $('weeks').hidden=false;
  var c=W[cur]&&W[cur].c,ok=c&&c.quiz&&c.quiz.length;
  root().innerHTML='<h2>Quiz ao vivo</h2><p class="muted">Um joga como anfitrião e os outros entram com o PIN, cada um no seu celular. Acertar rápido vale mais pontos.</p>'+(msg?'<p class="err" role="alert">'+esc(msg)+'</p>':'')+
   (ok?'<div class="card"><h3 style="margin-top:0">Criar sala</h3><p class="muted" style="margin-top:-4px">Perguntas da semana: '+esc(W[cur].title)+'</p>'+
   '<label>Perguntas<select id="lcn" class="inp"><option value="5">5</option><option value="10" selected>10</option><option value="15">15</option></select></label>'+
   '<label>Tempo por pergunta<select id="lct" class="inp"><option value="15">15 s</option><option value="20" selected>20 s</option><option value="30">30 s</option></select></label>'+
   '<label class="chk"><input type="checkbox" id="lcp" checked><span>Eu também quero jogar neste celular</span></label>'+
   '<button class="btn" id="lcreate" type="button">Criar sala</button></div>':'<div class="card"><p><b>Sem perguntas nesta semana.</b></p><p class="muted">Escolha uma semana com conteúdo no seletor acima para criar uma sala.</p></div>')+
   '<div class="card" style="margin-top:14px"><h3 style="margin-top:0">Entrar numa sala</h3><label>PIN de 6 números<input id="lpin" class="inp" inputmode="numeric" maxlength="6" autocomplete="off" placeholder="000000"></label><button class="btn ghost" id="ljoin" type="button">Entrar</button></div>';
  if(ok)$('lcreate').onclick=function(){create()};
  $('ljoin').onclick=function(){var p=$('lpin').value.trim();if(!/^\d{6}$/.test(p)){menu('Digite o PIN de 6 números.');return}join(p)};
}
function create(){
  var cfg={n:+$('lcn').value,T:+$('lct').value,plays:$('lcp').checked},pin=String(Math.floor(100000+Math.random()*900000));
  connect(pin,true,cfg)
}
function join(pin){connect(pin,false,null)}

/* ---------- conexão ---------- */
function connect(pin,host,cfg){
  liveLeave(true);
  var ch=SB.channel('live:'+pin,{config:{broadcast:{self:true,ack:false},presence:{key:me.id}}});
  L={ch:ch,pin:pin,host:host,cfg:cfg,id:me.id,name:me.nickname,hostId:host?me.id:null,roster:[],phase:'lobby',sc:{},Q:[],qi:-1,ans:{},cq:null,myAns:null,rv:null,end:null,tm:null,ready:false};
  ch.on('presence',{event:'sync'},onSync);
  ch.on('presence',{event:'join'},function(){if(L&&L.host&&L.phase!=='lobby')setTimeout(sendSync,300)});
  ch.on('broadcast',{event:'ans'},function(m){onAns(m.payload)});
  ['q','reveal','end','sync','reset'].forEach(function(ev){ch.on('broadcast',{event:ev},function(m){onMsg(ev,m.payload)})});
  root().innerHTML='<p class="muted">Conectando à sala…</p>';
  ch.subscribe(function(st){
    if(!L||L.ch!==ch)return;
    if(st==='SUBSCRIBED'){
      ch.track({name:me.nickname,role:host?'host':'p',plays:host?!!cfg.plays:true}).then(function(){if(!L)return;L.ready=true;wake(true);paint();
        if(!host)L.chk=setTimeout(function(){if(L&&!L.hostId){var m=L.pin;liveLeave(true);menu('Não achei a sala '+m+'. Confira o PIN.')}},3500)});
    }else if(st==='CHANNEL_ERROR'||st==='TIMED_OUT'){liveLeave(true);menu('Sem conexão com o tempo real. Tente de novo.')}
  });
}
window.liveLeave=function(silent){
  if(!L)return;var l=L;L=null;clearInterval(l.tm);clearTimeout(l.rt);clearTimeout(l.chk);clearTimeout(l.hl);
  try{if(l.wl)l.wl.release()}catch(e){}
  try{l.ch.untrack();SB.removeChannel(l.ch)}catch(e){}
  if(!silent)menu()
};
function onSync(){
  if(!L)return;var st=L.ch.presenceState(),r=[],hid=null;
  Object.keys(st).forEach(function(k){var m=st[k]&&st[k][0];if(!m)return;if(m.role==='host'){hid=k;if(m.plays)r.push({id:k,name:m.name,host:1})}else r.push({id:k,name:m.name})});
  L.roster=r;
  if(hid){L.hostId=hid;clearTimeout(L.hl);L.hl=null}
  else if(L.ready&&!L.host&&L.hostId&&!L.hl){L.hl=setTimeout(function(){if(!L||L.host)return;var h=L.ch.presenceState();var has=Object.keys(h).some(function(k){return h[k][0]&&h[k][0].role==='host'});if(!has){liveLeave(true);menu('O anfitrião saiu da sala.')}else L.hl=null},6000)}
  if(L.host)r.forEach(function(p){if(!L.sc[p.id])L.sc[p.id]={name:p.name,pts:0,streak:0}});
  if(L.phase==='lobby'||L.phase==='end')paint();else if(L.phase==='q')softHeader();
}
function send(ev,p){if(!L)return;p=p||{};p.h=L.id;L.ch.send({type:'broadcast',event:ev,payload:p})}
function sendSync(){if(!L||!L.host)return;var p={phase:L.phase};if(L.phase==='q'&&L.cq){p.q=L.cq;p.left=Math.max(0,L.cq.T*1000-(Date.now()-L.t0))}send('sync',p)}

/* ---------- anfitrião ---------- */
function startGame(){
  var quiz=W[cur].c.quiz,pick=shuf(quiz.map(function(_,i){return i})).slice(0,Math.min(L.cfg.n,quiz.length));
  L.Q=pick.map(function(i){var q=quiz[i],o=shuf([0,1,2,3]);return{q:q[0],opts:o.map(function(k){return q[1][k]}),correct:o.indexOf(q[2]),lvl:q[3],expl:q[4]||''}});
  Object.keys(L.sc).forEach(function(k){L.sc[k].pts=0;L.sc[k].streak=0});L.qi=-1;nextQ()
}
function nextQ(){
  L.qi++;if(L.qi>=L.Q.length){endGame();return}
  var Q=L.Q[L.qi];L.ans={};L.phase='q';L.t0=Date.now();L.rv=null;
  L.cq={i:L.qi,n:L.Q.length,q:Q.q,opts:Q.opts,T:L.cfg.T,lvl:Q.lvl};
  clearTimeout(L.rt);L.rt=setTimeout(reveal,L.cfg.T*1000+1800);
  send('q',L.cq)
}
function expected(){return L.roster.length}
function onAns(p){
  if(!L||!L.host||L.phase!=='q'||!p||p.i!==L.qi||L.ans[p.id])return;
  var r=L.roster.filter(function(x){return x.id===p.id})[0];if(!r)return;
  var Q=L.Q[L.qi],el=Math.min(L.cfg.T*1000,Math.max(0,Date.now()-L.t0)),c=+p.c;if(!(c>=0&&c<4))return;
  var ok=c===Q.correct,pts=ok?Math.round(1000*(1-(el/(L.cfg.T*1000))/2)):0;
  L.ans[p.id]={c:c,ok:ok,pts:pts};
  var s=L.sc[p.id]||(L.sc[p.id]={name:r.name,pts:0,streak:0});s.pts+=pts;s.streak=ok?s.streak+1:0;
  if(Object.keys(L.ans).length>=expected())reveal();else softHeader()
}
function board(){return Object.keys(L.sc).map(function(k){return{id:k,name:L.sc[k].name,pts:L.sc[k].pts}}).filter(function(b){return L.roster.some(function(r){return r.id===b.id})}).sort(function(a,b){return b.pts-a.pts})}
function reveal(){
  if(!L||!L.host||L.phase!=='q')return;clearTimeout(L.rt);L.phase='rev';
  var Q=L.Q[L.qi],cnt=[0,0,0,0],res={},tot={};
  Object.keys(L.ans).forEach(function(k){cnt[L.ans[k].c]++;res[k]={ok:L.ans[k].ok,pts:L.ans[k].pts}});
  var b=board();b.forEach(function(x,i){tot[x.id]={t:x.pts,r:i+1,s:(L.sc[x.id]||{}).streak||0}});
  send('reveal',{i:L.qi,n:L.Q.length,correct:Q.correct,cnt:cnt,expl:Q.expl,res:res,tot:tot,top:b.slice(0,5)})
}
function endGame(){L.phase='end';clearTimeout(L.rt);send('end',{board:board()})}
function resetGame(){L.phase='lobby';L.qi=-1;Object.keys(L.sc).forEach(function(k){L.sc[k].pts=0;L.sc[k].streak=0});send('reset',{})}

/* ---------- mensagens ---------- */
function fromHost(p){return p&&(!L.hostId||p.h===L.hostId)}
function onMsg(ev,p){
  if(!L||!fromHost(p))return;
  if(ev==='q'){L.phase='q';L.cq=p;L.myAns=null;L.recv=Date.now();L.left=p.T*1000;L.rv=null;paint();try{navigator.vibrate&&navigator.vibrate(40)}catch(e){}}
  else if(ev==='reveal'){L.phase='rev';L.rv=p;clearInterval(L.tm);paint()}
  else if(ev==='end'){L.phase='end';L.end=p;clearInterval(L.tm);paint();try{navigator.vibrate&&navigator.vibrate([80,60,80])}catch(e){}}
  else if(ev==='reset'){L.phase='lobby';L.cq=null;L.rv=null;L.end=null;L.myAns=null;paint()}
  else if(ev==='sync'&&!L.host){
    if(p.phase==='q'&&p.q&&(!L.cq||L.cq.i!==p.q.i||L.phase!=='q')){L.phase='q';L.cq=p.q;L.myAns=null;L.recv=Date.now();L.left=p.left;L.late=true;paint()}
    else if(p.phase!==L.phase&&p.phase!=='q'){L.phase=p.phase;paint()}
  }
}
function answer(k){
  if(!L||L.phase!=='q'||L.myAns!==null)return;
  if(Date.now()-L.recv>L.left+300)return;
  L.myAns=k;send('ans',{id:L.id,i:L.cq.i,c:k});paint()
}

/* ---------- telas ---------- */
function leaveBtn(){return '<div class="row" style="justify-content:center;margin-top:18px"><button class="btn ghost" id="lleave" type="button">Sair da sala</button></div>'}
function bindLeave(){var b=$('lleave');if(b)b.onclick=function(){liveLeave()}}
function chips(){return '<div class="chips lv-chips">'+(L.roster.length?L.roster.map(function(p){return '<span class="chip">'+esc(p.name)+(p.id===L.id?' (você)':'')+'</span>'}).join(''):'<span class="muted">Ninguém ainda…</span>')+'</div>'}
function paint(){
  if(!L||!L.ready)return;$('weeks').hidden=true;clearInterval(L.tm);var el=root(),h='';
  if(L.phase==='lobby'){
    h='<h2>Sala de espera</h2><div class="lv-pin"><span class="muted">PIN da sala</span><b>'+L.pin+'</b><div class="row" style="justify-content:center"><button class="btn ghost" id="lcopy" type="button">Copiar convite</button></div></div>'+
      '<p class="muted" style="text-align:center">'+(L.host?'Passe o PIN para a turma e toque em Iniciar quando todos entrarem.':'Aguarde o anfitrião iniciar.')+'</p><h3>Na sala ('+L.roster.length+')</h3>'+chips()+
      (L.host?'<div class="row" style="justify-content:center"><button class="btn gold" id="lstart" type="button"'+(L.roster.length?'':' disabled')+'>Iniciar quiz</button></div><p class="muted" style="text-align:center;font-size:12.5px">'+L.cfg.n+' perguntas · '+L.cfg.T+' s cada</p>':'')+leaveBtn();
    el.innerHTML=h;bindLeave();
    $('lcopy').onclick=function(){copyTxt('Entre no Quiz ao vivo do Estudo da Semana! PIN: '+L.pin+' — https://estudo-semanal.vercel.app (menu Quiz ao vivo)',this,'Copiado!')};
    if($('lstart'))$('lstart').onclick=startGame;return}
  if(L.phase==='q'&&L.cq){
    var q=L.cq;
    h='<div class="lv-top"><span>'+(q.i+1)+' / '+q.n+'</span><span id="lcnt" class="muted"></span><b id="lsec">'+q.T+'</b></div><div class="lv-bar"><i id="lbar"></i></div><h2 class="lv-q">'+esc(q.q)+'</h2>';
    if(L.myAns!==null)h+='<div class="lv-wait">'+shape(L.myAns).replace('width="26"','width="40"').replace('height="26"','height="40"').replace('fill="#fff"','fill="'+COL[L.myAns]+'"')+'<p><b>Resposta enviada!</b></p><p class="muted">Aguardando os outros…</p></div>';
    else{h+='<div class="lv-opts">'+q.opts.map(function(o,i){return '<button type="button" class="lv-o" data-k="'+i+'" style="background:'+COL[i]+'">'+shape(i)+'<span>'+esc(o)+'</span></button>'}).join('')+'</div>';if(L.late)h+='<p class="muted" style="text-align:center">Você entrou no meio da pergunta. Valendo!</p>'}
    h+=leaveBtn();el.innerHTML=h;bindLeave();
    el.querySelectorAll('.lv-o').forEach(function(b){b.onclick=function(){answer(+b.dataset.k)}});
    var t0=L.host?L.t0:L.recv,left=L.host?q.T*1000:L.left;
    function tick(){if(!L)return;var r=Math.max(0,left-(Date.now()-t0)),b=$('lbar'),s=$('lsec');if(b)b.style.width=(r/(q.T*1000)*100)+'%';if(s)s.textContent=Math.ceil(r/1000);
      if(r<=0){clearInterval(L.tm);el.querySelectorAll('.lv-o').forEach(function(x){x.disabled=true})}}
    tick();L.tm=setInterval(tick,150);softHeader();return}
  if(L.phase==='rev'&&L.rv){
    var r=L.rv,mine=r.res[L.id],tot=r.tot[L.id],Q=L.cq,last=r.i+1>=r.n,mx=Math.max.apply(null,r.cnt.concat([1]));
    h='<div class="lv-top"><span>'+(r.i+1)+' / '+r.n+'</span></div>';
    h+='<div class="lv-res '+(mine?(mine.ok?'ok':'bad'):'none')+'"><b>'+(mine?(mine.ok?'Acertou! +'+fmt(mine.pts):'Errou'):'Sem resposta')+'</b>'+(tot?'<span>'+fmt(tot.t)+' pts · '+tot.r+'º lugar'+(tot.s>1?' · 🔥 '+tot.s:'')+'</span>':'')+'</div>';
    h+='<h3 class="lv-q2">'+esc(Q.q)+'</h3><div class="lv-opts rv">'+Q.opts.map(function(o,i){var c=i===r.correct;return '<div class="lv-o rv '+(c?'right':'dim')+'" style="background:'+COL[i]+'">'+shape(i)+'<span>'+esc(o)+'</span><em>'+r.cnt[i]+'</em><i style="width:'+(r.cnt[i]/mx*100)+'%"></i>'+(c?'<b class="lv-ck">✔</b>':'')+'</div>'}).join('')+'</div>';
    if(r.expl)h+='<p class="muted" style="margin-top:12px">'+esc(r.expl)+'</p>';
    h+='<h3>Placar</h3><div class="card">'+r.top.map(function(b,i){return '<div class="rk"'+(b.id===L.id?' style="font-weight:800"':'')+'><span>'+(['🥇','🥈','🥉'][i]||(i+1)+'º')+' '+esc(b.name)+'</span><span>'+fmt(b.pts)+'</span></div>'}).join('')+'</div>';
    if(L.host)h+='<div class="row" style="justify-content:center"><button class="btn gold" id="lnext" type="button">'+(last?'Ver pódio':'Próxima pergunta')+'</button></div>';else h+='<p class="muted" style="text-align:center;margin-top:12px">Aguardando o anfitrião…</p>';
    el.innerHTML=h+leaveBtn();bindLeave();if($('lnext'))$('lnext').onclick=function(){nextQ()};window.scrollTo(0,0);return}
  if(L.phase==='end'&&L.end){
    var b=L.end.board,me1=b.map(function(x){return x.id}).indexOf(L.id),pod=[1,0,2];
    h='<h2 style="text-align:center">Pódio</h2><div class="lv-pod">'+pod.map(function(i){var x=b[i];if(!x)return '<div></div>';return '<div class="p'+(i+1)+'"><span class="nm">'+esc(x.name)+'</span><b>'+fmt(x.pts)+'</b><div class="bk"><i>'+(i+1)+'</i></div></div>'}).join('')+'</div>';
    if(b.length>3)h+='<div class="card">'+b.slice(3).map(function(x,i){return '<div class="rk"'+(x.id===L.id?' style="font-weight:800"':'')+'><span>'+(i+4)+'º '+esc(x.name)+'</span><span>'+fmt(x.pts)+'</span></div>'}).join('')+'</div>';
    var msg=me1>-1?'Fiquei em '+(me1+1)+'º lugar com '+fmt(b[me1].pts)+' pontos no Quiz ao vivo do Estudo da Semana! 🏆 https://estudo-semanal.vercel.app':'Joguei o Quiz ao vivo do Estudo da Semana! https://estudo-semanal.vercel.app';
    h+='<div class="row" style="justify-content:center"><a class="btn gold" target="_blank" rel="noopener" href="https://wa.me/?text='+encodeURIComponent(msg)+'">Enviar no WhatsApp</a>'+(L.host?'<button class="btn ghost" id="lagain" type="button">Nova partida</button>':'')+'</div>';
    el.innerHTML=h+leaveBtn();bindLeave();if($('lagain'))$('lagain').onclick=resetGame;window.scrollTo(0,0);return}
  el.innerHTML='<p class="muted">Aguardando…</p>'+leaveBtn();bindLeave()
}
function softHeader(){var e=$('lcnt');if(!e||!L)return;if(L.host&&L.phase==='q')e.textContent=Object.keys(L.ans).length+' de '+expected()+' responderam';else e.textContent=''}
})();
