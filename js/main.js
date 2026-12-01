(function(){
  var $=function(i){return document.getElementById(i)}, n=0;
  document.querySelectorAll('.chips[data-group]').forEach(function(box){
    box.dataset.group.split('|').forEach(function(s){
      var l=document.createElement('label');l.className='chip';
      var i=document.createElement('input');i.type='checkbox';i.value=s;i.id='s'+(n++);
      var t=document.createElement('span');t.textContent=s;l.append(i,t);box.append(l);
    });
  });
  var boxes=[].slice.call(document.querySelectorAll('.chips[data-group] input'));
  function picked(){return boxes.filter(function(b){return b.checked}).map(function(b){return b.value})}
  function message(){
    var s=picked(), m=['Hola, Magic Sound Music. Quiero una cotización.','','Servicios:'];
    m=m.concat(s.length?s.map(function(x){return '• '+x}):['• (por definir)']);
    var extra=[['Nombre','nombre'],['Nombre artístico','artista'],['Proyecto','detalle']];
    var rows=extra.filter(function(e){return $(e[1]).value.trim()}).map(function(e){
      return e[0]+': '+$(e[1]).value.trim()});
    if(rows.length) m=m.concat([''],rows);
    return m.join('\n');
  }
  function update(){
    var m=message();$('preview').textContent=m;
    $('send').href='https://wa.me/573192049647?text='+encodeURIComponent(m);
    var c=picked().length;
    $('hint').textContent=c?c+(c===1?' servicio seleccionado':' servicios seleccionados'):'Aún no has marcado servicios.';
    document.querySelectorAll('[data-add]').forEach(function(b){
      var on=picked().indexOf(b.dataset.add)>-1;
      b.textContent=on?'✓ Agregado · ver cotización':'Agregar a mi cotización';
    });
  }
  document.querySelectorAll('[data-add]').forEach(function(b){
    b.addEventListener('click',function(){
      var box=boxes.filter(function(x){return x.value===b.dataset.add})[0];
      if(box.checked){$('cotizar').scrollIntoView();return}
      box.checked=true;update();
    });
  });
  $('form').addEventListener('input',update);
  $('form').addEventListener('change',update);
  $('form').addEventListener('submit',function(e){e.preventDefault()});
  $('copy').addEventListener('click',function(){
    function fail(){var r=document.createRange();r.selectNodeContents($('preview'));var s=getSelection();s.removeAllRanges();s.addRange(r);$('hint').textContent='Texto seleccionado: cópialo manualmente.'}
    try{navigator.clipboard.writeText(message()).then(function(){$('hint').textContent='Cotización copiada.'},fail)}catch(e){fail()}
  });
  update();

  var MESES=['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre'];
  var SEMANA=['15:00-17:00','17:00-19:00','19:30-21:30','21:30-23:30'];
  /* Sábado: cualquier rango entre 12:00 y 15:00, en pasos de 30 min y mínimo 1 hora */
  var SABADO=[];
  (function(){function hm(x){return pad(Math.floor(x/60))+':'+pad(x%60)}
    for(var a=720;a<=840;a+=30)for(var z=a+60;z<=900;z+=30)SABADO.push(hm(a)+'-'+hm(z))})();
  function pad(x){return (x<10?'0':'')+x}
  function iso(d){return d.getUTCFullYear()+'-'+pad(d.getUTCMonth()+1)+'-'+pad(d.getUTCDate())}
  function date(y,m,d){return new Date(Date.UTC(y,m,d))}
  function add(d,k){return new Date(d.getTime()+k*864e5)}
  /* Colombia es UTC-5 todo el año */
  function nowCo(){return new Date(Date.now()-5*36e5).toISOString()}
  function today(){return nowCo().slice(0,10)}
  function easter(y){
    var a=y%19,b=Math.floor(y/100),c=y%100,h=(19*a+b-Math.floor(b/4)-Math.floor((b-Math.floor((b+8)/25)+1)/3)+15)%30,
    l=(32+2*(b%4)+2*Math.floor(c/4)-h-c%4)%7,m=Math.floor((a+11*h+22*l)/451),t=h+l-7*m+114;
    return date(y,Math.floor(t/31)-1,t%31+1);
  }
  var cache={};
  function holidays(y){
    if(cache[y])return cache[y];
    var o={};
    function put(d,name){o[iso(d)]=o[iso(d)]?o[iso(d)]+' / '+name:name}
    function monday(m,d,name){var x=date(y,m-1,d);put(add(x,(8-x.getUTCDay())%7),name)}
    [[1,1,'Año Nuevo'],[5,1,'Día del Trabajo'],[7,20,'Independencia'],[8,7,'Batalla de Boyacá'],[12,8,'Inmaculada Concepción'],[12,25,'Navidad']].forEach(function(f){put(date(y,f[0]-1,f[1]),f[2])});
    monday(1,6,'Reyes Magos');monday(3,19,'San José');monday(6,29,'San Pedro y San Pablo');monday(8,15,'Asunción de la Virgen');monday(10,12,'Diversidad Étnica y Cultural');monday(11,1,'Todos los Santos');monday(11,11,'Independencia de Cartagena');
    if(y>=2027)monday(7,9,'Virgen de Chiquinquirá'); /* Ley 2578 de 2026 */
    var e=easter(y);
    [[-3,'Jueves Santo'],[-2,'Viernes Santo'],[43,'Ascensión del Señor'],[64,'Corpus Christi'],[71,'Sagrado Corazón']].forEach(function(f){put(add(e,f[0]),f[1])});
    return cache[y]=o;
  }
  function slotsFor(key){
    var d=new Date(key+'T00:00:00Z'),w=d.getUTCDay(),now=nowCo();
    if(key<today()||w===0||holidays(d.getUTCFullYear())[key])return [];
    var list=w===6?SABADO:SEMANA;
    return key===today()?list.filter(function(h){return h.slice(0,5)>now.slice(11,16)}):list;
  }
  function parts(t){var h=+t.slice(0,2);return {txt:((h%12)||12)+':'+t.slice(3,5),suf:t==='12:00'?'m.':(h<12?'a. m.':'p. m.')}}
  function hour(t){var p=parts(t);return p.txt+' '+p.suf}
  function range(r){
    var a=parts(r.slice(0,5)),z=parts(r.slice(6));
    return a.txt+(a.suf!==z.suf?' '+a.suf:'')+' a '+z.txt+' '+z.suf;
  }
  var first=+today().slice(0,4)*12+(+today().slice(5,7))-1, view=first, LAST=first+12;
  function draw(){
    var y=Math.floor(view/12),m=view%12,box=$('days'),hol=holidays(y);
    $('month').textContent=MESES[m]+' '+y;
    $('prev').disabled=view<=first;$('next').disabled=view>=LAST;
    box.textContent='';$('holist').textContent='';
    for(var i=(date(y,m,1).getUTCDay()+6)%7;i>0;i--)box.append(document.createElement('span'));
    var total=date(y,m+1,0).getUTCDate();
    for(var n=1;n<=total;n++){(function(n){
      var key=iso(date(y,m,n)),b=document.createElement('button'),open=slotsFor(key).length>0;
      b.type='button';b.className='day';b.textContent=n;b.dataset.date=key;b.disabled=!open;
      b.setAttribute('aria-pressed',$('b-fecha').value===key);
      var label=n+' de '+MESES[m];
      if(hol[key]){
        b.classList.add('hol');label+=', festivo: '+hol[key];b.title='Festivo: '+hol[key];
        var li=document.createElement('li');li.textContent='Festivo '+n+' de '+MESES[m]+': '+hol[key];$('holist').append(li);
      }else if(!open)label+=', no disponible';
      b.setAttribute('aria-label',label);
      b.addEventListener('click',function(){$('b-fecha').value=key;$('b-hora').value='';draw();drawSlots();refresh()});
      box.append(b);
    })(n)}
  }
  function option(sel,v,text){var o=document.createElement('option');o.value=v;o.textContent=text;sel.append(o)}
  function fillTo(){
    var a=$('from').value;$('to').textContent='';option($('to'),'','Elige la hora');
    slotsFor($('b-fecha').value).forEach(function(r){if(a&&r.slice(0,5)===a)option($('to'),r.slice(6),hour(r.slice(6)))});
    $('to').disabled=!a;
  }
  function drawSlots(){
    var key=$('b-fecha').value,box=$('slots');box.textContent='';$('free').hidden=true;
    if(!key){$('slot-title').textContent='Elige un día para ver las horas.';return}
    var day=(+key.slice(8))+' de '+MESES[+key.slice(5,7)-1];
    if(new Date(key+'T00:00:00Z').getUTCDay()===6){
      $('slot-title').textContent='Sábado '+day+': elige desde y hasta qué hora.';
      $('free').hidden=false;$('from').textContent='';option($('from'),'','Elige la hora');
      slotsFor(key).map(function(r){return r.slice(0,5)}).filter(function(v,i,a){return a.indexOf(v)===i}).forEach(function(v){option($('from'),v,hour(v))});
      fillTo();return;
    }
    $('slot-title').textContent='Bloque de 2 horas para el '+day+':';
    slotsFor(key).forEach(function(t,i){
      var l=document.createElement('label');l.className='chip';
      var r=document.createElement('input');r.type='radio';r.name='slot';r.id='h'+i;r.value=t;
      var x=document.createElement('span');x.textContent=range(t);l.append(r,x);box.append(l);
      r.addEventListener('change',function(){$('b-hora').value=t;refresh()});
    });
  }
  $('from').addEventListener('change',function(){$('b-hora').value='';fillTo();refresh()});
  $('to').addEventListener('change',function(){$('b-hora').value=this.value?$('from').value+'-'+this.value:'';refresh()});
  $('prev').addEventListener('click',function(){if(view>first){view--;draw()}});
  $('next').addEventListener('click',function(){if(view<LAST){view++;draw()}});
  function val(i){return $(i).value.trim()}
  function type(){var r=document.querySelector('input[name=tipo]:checked');return r?r.value:''}
  function booking(){
    var f=val('b-fecha').split('-').reverse().join('/');
    var m=['Hola, Magic Sound Music. Quiero AGENDAR una sesión para un tema en proceso.','',
      'Sesión: '+(type()||'—'),'Artista: '+(val('b-artista')||'—'),'Tema: '+(val('b-tema')||'—'),
      'Fecha: '+(f||'—'),'Hora: '+(val('b-hora')?range(val('b-hora')):'—')];
    if(val('b-notas')) m.push('Notas: '+val('b-notas'));
    return m.join('\n');
  }
  function missing(){
    var a=[];if(!type())a.push('tipo de sesión');
    [['b-artista','nombre artístico'],['b-tema','nombre del tema'],['b-fecha','día'],['b-hora','hora']].forEach(function(e){if(!val(e[0]))a.push(e[1])});
    if(val('b-hora')&&slotsFor(val('b-fecha')).indexOf(val('b-hora'))<0)a.push('una hora que aún esté disponible');
    return a;
  }
  function refresh(){
    $('b-preview').textContent=booking();
    $('b-send').href='https://wa.me/573192049647?text='+encodeURIComponent(booking());
    $('b-hint').textContent='';$('b-hint').className='small';
  }
  $('b-send').addEventListener('click',function(e){
    var a=missing();if(a.length){e.preventDefault();$('b-hint').className='small error';$('b-hint').textContent='Para solicitar la fecha, completa: '+a.join(', ')+'.'}
  });
  $('book').addEventListener('input',refresh);$('book').addEventListener('change',refresh);
  $('book').addEventListener('submit',function(e){e.preventDefault()});
  $('b-copy').addEventListener('click',function(){
    function fail(){var r=document.createRange();r.selectNodeContents($('b-preview'));var s=getSelection();s.removeAllRanges();s.addRange(r);$('b-hint').textContent='Texto seleccionado: cópialo manualmente.'}
    try{navigator.clipboard.writeText(booking()).then(function(){$('b-hint').textContent='Agendamiento copiado.'},fail)}catch(e){fail()}
  });
  /* proyectos: si una portada no carga, queda visible el nombre */
  document.querySelectorAll('.cover img').forEach(function(im){
    function gone(){im.hidden=true}
    im.addEventListener('error',gone);if(im.complete&&!im.naturalWidth)gone();
  });
  var blocked=false;
  function closePlayer(btn){
    var box=$(btn.getAttribute('aria-controls'));box.textContent='';box.hidden=true;
    btn.setAttribute('aria-expanded','false');btn.textContent='▶ Escuchar aquí';
  }
  function notice(box){box.textContent='';var p=document.createElement('p');p.textContent='Esta vista previa no permite el reproductor. Usa "Abrir en Spotify". En la página publicada se escucha aquí.';box.append(p)}
  document.addEventListener('securitypolicyviolation',function(e){
    if(!/frame|child|default/.test(e.effectiveDirective)||String(e.blockedURI).indexOf('spotify')<0)return;
    blocked=true;document.querySelectorAll('.player:not([hidden])').forEach(notice);
  });
  document.querySelectorAll('.play').forEach(function(btn){
    btn.addEventListener('click',function(){
      if(btn.getAttribute('aria-expanded')==='true'){closePlayer(btn);return}
      document.querySelectorAll('.play[aria-expanded=true]').forEach(closePlayer);
      var box=$(btn.getAttribute('aria-controls'));box.hidden=false;
      btn.setAttribute('aria-expanded','true');btn.textContent='✕ Cerrar reproductor';
      if(blocked){notice(box);return}
      var f=document.createElement('iframe');f.src=btn.dataset.embed;f.title='Reproductor de Spotify: '+btn.dataset.title;
      f.allow='autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture';box.append(f);
    });
  });

  draw();refresh();
  function arrow(){$('top').hidden=window.scrollY<500}
  window.addEventListener('scroll',arrow,{passive:true});arrow();
  $('top').addEventListener('click',function(e){e.preventDefault();window.scrollTo({top:0,behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})});
  window.msmAgenda={holidays:holidays,slotsFor:slotsFor,range:range};
})();
