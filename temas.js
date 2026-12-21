// Asistente y realización contextual compartidos por ambas consolas.
const temas = (() => {
  const pc=!!$("cue"), dialog=$("modal"), air=$("directo");
  const quick=document.createElement("div");
  if(!pc){
    quick.id="quickAir";
    air.after(quick);
  }
  const types={
    apertura:["🎬","Apertura del programa","#54dfff"],
    "":["📰","Comentar noticia","#7badff"],
    partida:["🎮","Comentar partida","#53e6ac"],
    mazo:["🃏","Análisis de mazo","#be9aff"],
    carta:["⭐","Carta de la semana","#ffce55"],
    tierlist:["📊","Tierlist","#ff7382"],
    pregunta:["💬","Preguntas del chat","#62dbff"],
    encuesta:["🗳️","Encuesta","#ff73c0"],
    lanzamientos:["📅","Próximos lanzamientos","#65dfff"],
    sobres:["🎁","Apertura de sobres","#ffa672"],
    presupuesto:["💸","Mazo de presupuesto","#6bedaa"],
    combo:["🔥","Combo de la semana","#ff766f"],
    despedida:["👋","Despedida y créditos","#ff996b"]
  };
  for (const [k,[icon,label,color]] of Object.entries(types)){
    SECCIONES[k]=icon+" "+label;
    SEC_COLOR[k]=color;
  }
  const people=Object.keys(NAMES);
  const levels=str=>(str||"S,A,B,C,D").toUpperCase().split(/[,|\s]+/).filter(Boolean);
  const buttons=(values,attr)=>values.map(([k,label])=>`<button ${attr}="${esc(k)}">${esc(label)}</button>`).join("");
  const input=(key,label,hint="",max=140)=>`<label>${label}<input data-field="${key}" maxlength="${max}" placeholder="${esc(hint)}" value="${esc(d[key])}"></label>`;
  const area=(key,label,hint="",max=4000)=>`<label>${label}<textarea maxlength="${max}" data-field="${key}" placeholder="${esc(hint)}">${esc(d[key])}</textarea></label>`;
  const select=(key,label,options)=>`<label>${label}<select data-field="${key}">${options.map(([k,name])=>`<option value="${esc(k)}" ${(d[key]||"")===k?"selected":""}>${esc(name)}</option>`).join("")}</select></label>`;
  const isDeck=()=>["mazo","presupuesto"].includes(d.seccion);
  let rows,lastCategory;
  try{lastCategory=localStorage.getItem("ultimaCategoria")}catch{}
  function products(){
    return rows.map((r,i)=>`<div class="producto">${["Fecha","Producto","Carta clave","Nota / precio"].map((label,j)=>`<label>${label}<input data-row="${i}" data-col="${j}" maxlength="${[20,60,24,30][j]}" value="${esc(r[j])}" placeholder="${["22/01/2027","Nombre","Opcional","Opcional"][j]}"></label>`).join("")}<button data-remove="${i}" ${rows.length===1?"disabled":""}>Quitar</button></div>`).join("")+`<button id="newProduct" ${rows.length>=6?"disabled":""}>＋ Añadir producto · ${rows.length}/6</button>`;
  }
  function parseRows(){
    rows=(d.seccion==="lanzamientos"?d.extra||"":"").split("\n").filter(x=>x.trim()).slice(0,6).map(x=>x.split("|").map(v=>v.trim()));
    if(!rows.length)rows=[[]];
  }
  let d,index,original,step,lists;
  function editar(i){
    if (!estado) return toast("Esperando al directo…");
    if(pc)dismiss();
    index=i;
    original=estado.escaleta?.[i];
    lists={};
    d={titulo:"",notas:"",quien:"",seccion:"",...original};
    if(!original)d.categoria=lastCategory||estado.escaleta?.at(-1)?.categoria||"tcg";
    parseRows();
    dialog.showModal();
    render(original?2:1);
  }
  function faces(attendance=false){
    return `<div class="faces">${people.map(id=>{
      const absent=(d.ausentes||"").split(",").includes(id);
      const marked=attendance?!absent:d.quien===id;
      return `<button style="--face:${COLORS[id]}" data-${attendance?"present":"who"}="${id}" aria-pressed="${marked}" class="${attendance&&absent?"absent":""}">
        <img src="${id}.png" alt="">${NAMES[id]}${attendance?`<small>${absent?"Falta hoy":"✓ En plató"}</small>`:""}</button>`;
    }).join("")}</div>`;
  }
  function details(){
    let s=d.seccion, html=s==="apertura"?"¿Qué presentadores hay hoy?"+faces(true):"";
    html+=input("titulo","Título del tema","Escribe un titular breve");
    if(s==="partida"||s==="combo"){
      const games=new Set([...(estado.partida?.partidas||[]),d.partida].filter(Boolean));
      html+=select("partida","Partida guardada",[["",games.size?"Elige la partida":"No hay partidas guardadas"],...[...games].map(g=>[g,g])]);
      if(s==="combo")html+=input("inicio","Inicio del combo · mm:ss","12:30",8)+input("jugador1","Jugador","Nombre",24);
      else html+='<div class="duo">'+[1,2].map(n=>`<div>${input("jugador"+n,"Jugador "+n,"Nombre",24)}${deck(n)}</div>`).join("")+'</div>';
    }
    if(s==="sobres")html+=input("extra","Producto","BT-27 IGNITION OF X",80);
    if(s==="lanzamientos")html+='<div id="products">'+products()+'</div>';
    if(s==="presupuesto")html+=input("precio","Precio","35 €",20);
    if(isDeck())html+=input("mazo","Nombre del mazo","Imperialdramon",40)+deck(1);
    if(s==="tierlist")html+=`<div class="duo">${select("tipo","¿Qué clasificamos?",[["cartas","Cartas"],["barajas","Barajas"]])}${input("extra","Niveles · de 2 a 7","S,A,B,C,D",60)}</div>`;
    if(s==="carta")html+=`<div class="cardCode">${input("imagen","Código de la carta","BT14-001",24)}<div id="previewCard"></div></div>`;
    if(s==="torneo")html+=area("extra","Top 8","1 | Ana | Imperialdramon | rojo/azul | BT14-001",2000);
    html+="<div>¿Quién presenta?"+(["apertura","despedida"].includes(s)?" · Opcional":"")+"</div>"+faces();
    return html;
  }
  function deck(n){
    const saved=original?.seccion===d.seccion&&original?.[n===1?"mazo":"mazo2"];
    return area("lista"+n,saved?"Mazo guardado · "+esc(saved):"Lista de cartas",saved?"Deja vacío para mantener la lista":"4 Agumon BT14-007\n2 Greymon BT14-012",12000);
  }
  function cardPreview(){
    const url=imgURL(d.imagen);
    $("previewCard").innerHTML=url?`<img src="${esc(url)}" alt="Carta no disponible">`:"🃏";
  }
  const examples={
    lanzamiento:"📅 Resaltar fila",sobre:"🎁 Mostrar carta",camara:"🎥 Cámara",emocion:"😮 Emoción",rotulo:"📰 Rótulo",imagen:"🖼️ Imagen",sonido:"🔔 Sonido",quitar:"✕ Quitar",
    video:"🎬 Vídeo",ultimahora:"🚨 Última hora",titular:"📰 Titular",programa:"# Programa",espera:"⏳ Espera",minijuego:"🎮 Minijuego",apertura:"🎬 Apertura",
    carta:"🃏 Carta",pregunta:"💬 Pregunta",encuesta:"🗳️ Encuesta",resultado:"🏁 Resultado",creditos:"🏁 Créditos",resaltar:"✨ Resaltar",
    tier:"📊 Colocar",gatocarta:"🐾 Carta de Gatomon",dracocarta:"🐉 Carta de Dracomon",duftcarta:"⚔️ Carta de Duftmon",gatchcarta:"🔍 Carta de Gatchmon"
  };
  function toolbar(){
    const own={
      lanzamientos:["lanzamiento 2"],sobres:["sobre BT27-103"],presupuesto:["carta BT14-001"],
      apertura:["programa 12","espera 5:00","minijuego","apertura 5","titular Texto"],
      "":["video enlace","ultimahora Texto"],mazo:["carta BT14-001"],
      carta:["resaltar efecto","resaltar heredado","resaltar datos",({dracomon:"draco",duftmon:"duft",gatchmon:"gatch"}[d.quien]||"gato")+"carta"],
      tierlist:["tier"],pregunta:["pregunta"],encuesta:["encuesta","resultado"],despedida:["creditos Texto | Texto"]
    };
    const tools=arr=>buttons(arr.map(c=>[c,examples[c.split(" ")[0]]+(c.startsWith("resaltar")?c.slice(8):"")]),"data-insert");
    return `<div class="tools">${tools(own[d.seccion]||[])}</div><div class="tools">${tools(["camara close","emocion sorpresa","rotulo Título | Subtítulo","imagen BT14-001","sonido campana","quitar"])}</div>
      <div id="mini"></div>${area("notas","Guion del presentador","Escribe aquí lo que se leerá en antena…")}
      <div class="kicker">Vista del teleprompter</div><div id="tele"></div>`;
  }
  function preview(){
    $("tele").innerHTML=esc(d.notas).replace(/\[([^\]]+)\]/g,(_,cmd)=>{
      const [key,...rest]=cmd.split(" ");
      const label=cmd.includes(";")&&/^[^;]+;[^;]+$/.test(cmd)&&!examples[key]?"📊 Tierlist · "+cmd.replace(";"," → "):(examples[key]||key)+(rest.length&&key!=="video"?" · "+rest.join(" "):"");
      return '<span>'+label+'</span>';
    })||"Tu guion aparecerá aquí.";
  }
  function insert(c){
    const box=dialog.querySelector('[data-field=notas]');
    if(c==="tier"){
      $("mini").innerHTML=`<input maxlength="40" id="entry" placeholder="${d.tipo==="barajas"?"Nombre de la baraja":"Código de la carta"}">${buttons(levels(d.extra).map(x=>[x,x]),"data-rank")}`;
      $("entry").focus();return;
    }
    if(c==="encuesta"){
      $("mini").innerHTML=`<input id="pollTitle" placeholder="Pregunta del chat"><div class="duo">${[1,2,3,4].map(n=>`<input class="pollOpt" placeholder="Opción ${n}${n>2?" (opcional)":""}">`).join("")}</div><label>Segundos<input id="duration" type="number" value="60" min="1"></label><button id="insertPoll">Insertar encuesta</button>`;
      $("pollTitle").focus();return;
    }
    if(/^(gato|gatch|duft|draco)carta$/.test(c)){
      $("mini").innerHTML=buttons(GATO_CARTA.map(([k,name])=>[c+" "+k,name]),"data-insert");return;
    }
    const token="["+c+"]";
    if(box.value.length+token.length-box.selectionEnd+box.selectionStart>4000)return alert("El guion admite hasta 4000 caracteres.");
    box.setRangeText(token,box.selectionStart,box.selectionEnd,"end");
    box.focus();
    d.notas=box.value;
    $("mini").innerHTML="";
    preview();
  }
  function missing(){
    if(!d.titulo.trim())return "Escribe el título";
    if(!d.quien&&!["apertura","despedida","torneo"].includes(d.seccion))return "Elige presentador";
    if(d.seccion==="apertura"&&d.quien&&d.ausentes?.split(",").includes(d.quien))return "Elige a alguien presente";
    if(d.seccion==="carta"&&(!imgURL(d.imagen)||/^https:/i.test(d.imagen)))return "Indica un código válido";
    if(d.seccion==="tierlist"){
      const a=levels(d.extra);
      if(a.length<2||a.length>7||new Set(a).size!==a.length||a.some(x=>x.length>3||/[\[\];]/.test(x)))return "Usa de 2 a 7 niveles distintos de hasta 3 caracteres";
    }
    if(d.seccion==="lanzamientos"){
      if(rows.some(r=>!r[0]?.trim()||!r[1]?.trim()))return "Falta fecha o producto";
      if(rows.some(r=>r.some(v=>v.includes("|"))))return "Retira las barras verticales";
      if(rows.some(r=>r[2]?.trim()&&!/^[a-z]{1,5}\d{0,2}-\d{2,3}(_p\d+)?$/i.test(r[2].trim())))return "Revisa la carta clave";
    }
    if(d.seccion==="sobres"&&!d.extra?.trim())return "Indica el producto";
    if(d.seccion==="presupuesto"&&!d.precio?.trim())return "Indica el precio";
    if(d.seccion==="combo"&&(!/^\d{1,5}:[0-5]\d$/.test(d.inicio)||!d.jugador1?.trim()))return "Indica el inicio mm:ss y el jugador";
    if(["combo","partida"].includes(d.seccion)&&!d.partida)return "Elige la partida";
    if(isDeck()&&!d.mazo?.trim())return "Pon nombre al mazo";
    if((d.seccion==="partida"||isDeck())){
      for(const n of isDeck()?[1]:[1,2]){
        if(d.seccion==="partida"&&!d["jugador"+n]?.trim())return "Indica el jugador "+n;
        const list=d["lista"+n]?.trim();
        if(!list&&(!original?.[n===1?"mazo":"mazo2"]||d.seccion!==original.seccion||(isDeck()&&d.mazo!==original.mazo)))return "Falta la lista del mazo "+n;
        if(list&&!/^\s*\d+\s*[xX]?\s+.+?\s+[a-z]{1,5}\d{0,2}-\d{2,3}(_p\d+)?\s*$/im.test(list))return "Revisa el formato del mazo "+n;
      }
    }
    return "";
  }
  function prepare(){
    lists={};
    const item={...d,titulo:d.titulo.trim()};
    if(d.seccion==="lanzamientos")item.extra=rows.map(r=>[0,1,2,3].map(j=>(r[j]||"").trim()).join(" | ")).join("\n");
    delete item.lista1;delete item.lista2;delete item.position;
    if(d.seccion==="tierlist")item.extra=levels(d.extra).join(",");
    if(d.seccion==="carta")item.imagen=d.imagen.trim().toUpperCase();
    for(const n of d.seccion==="partida"?[1,2]:isDeck()?[1]:[]){
      const key=n===1?"mazo":"mazo2", texto=d["lista"+n]?.trim();
      if(!texto){item[key]=original?.[key];continue}
      let nombre=(isDeck()?d.mazo:d["jugador"+n]+" · "+item.titulo).trim().slice(0,40);
      if(n===2&&nombre.toLowerCase()===item.mazo?.toLowerCase())nombre=nombre.slice(0,36)+" · 2";
      item[key]=nombre;
      lists[key]={nombre,texto};
    }
    return item;
  }
  function summary(){
    const x=prepare(),count=estado.escaleta.length;
    return `<div class="recap">${categorias.etiqueta(x.categoria)}<strong>${esc(x.titulo||"Sin título")}</strong>
      ${[x.precio,x.inicio,NAMES[x.quien],x.partida,x.jugador1,x.mazo,x.jugador2,x.mazo2,x.imagen,x.tipo,x.extra,x.ausentes&&"Faltan "+x.ausentes].filter(Boolean).map(esc).join(" · ")}
      <div id="tele"></div></div>${index<0?select("position","Posición en la escaleta",[["","Al final"],...(estado.current>=0?[["after","Después del tema en antena"]]:[]),...Array.from({length:count+1},(_,i)=>[String(i),"Posición "+(i+1)])]):"Se actualizará el tema "+(index+1)}`;
  }
  function unchanged(){
    if(index>=0&&JSON.stringify(estado.escaleta[index])!==JSON.stringify(original)){
      alert("El tema ha cambiado. Vuelve a abrirlo para evitar sobrescribir cambios.");return false;
    }
    return true;
  }
  function save(){
    if(missing()||!unchanged())return;
    const item=prepare();
    for(const data of Object.values(lists))cmd("/mazo/guardar",data);
    if(index>=0)cmd("/escaleta/item",{index,item});
    else cmd("/escaleta/add",{item,at:d.position==="after"?estado.current+1:d.position?Number(d.position):estado.escaleta.length});
    if(index<0){
      lastCategory=item.categoria;
      try{localStorage.setItem("ultimaCategoria",lastCategory)}catch{}
    }
    dialog.close();
  }
  function render(n){
    step=n;
    dialog.style.setProperty("--accent",n===1?"#45ddff":SEC_COLOR[d.seccion]);
    const labels=["Tipo","Datos","Guion","Resumen"];
    dialog.innerHTML=`<div class="topline"><b>${index<0?"＋ Añadir tema":"Editar tema "+(index+1)}</b><button id="leave" aria-label="Cerrar">✕</button></div>
      <div class="steps">${labels.map((v,i)=>`<span class="${i+1<=n?"done":""}">${i+1} · ${v}</span>`).join("")}</div>
      <div class="work"><strong>${n===1?"¿Qué queremos hacer?":esc(SECCIONES[d.seccion])}</strong>
      ${n===1?`${categorias.selector(d.categoria)}<div class="types">${Object.entries(types).map(([k,[icon,label,color]])=>`<button data-type="${k}" style="--tint:${color}"><span>${icon}</span>${label}</button>`).join("")}</div>`:n===2?details():n===3?toolbar():summary()}
      ${index>=0&&n===2?'<div class="tools"><button data-move="-1">↑ Subir</button><button data-move="1">↓ Bajar</button><button id="delete">Borrar tema</button></div>':""}</div>
      ${n===1?"":`<div class="bottomline"><button id="back">← Atrás</button><button id="forward"></button></div>`}`;
    if(n===2&&d.seccion==="carta")cardPreview();
    if(n>=3)preview();
    validate();
  }
  function validate(){
    if(step===1)return;
    const error=missing();
    $("forward").disabled=!!error;
    $("forward").textContent=error||(step===4?(index>=0?"Guardar cambios":"Añadir a la escaleta"):step===3?"Ver resumen →":"Escribir guion →");
  }
  dialog.oninput=e=>{
    const {row,col}=e.target.dataset;
    if(row!=null){rows[row][col]=e.target.value;validate();return}
    const k=e.target.dataset.field;
    if(!k)return;
    d[k]=e.target.value;
    if(k==="imagen")cardPreview();
    if(k==="notas")preview();
    validate();
  };
  dialog.onclick=e=>{
    const b=e.target.closest("button");if(!b)return;
    const a=b.dataset;
    if(b.id==="leave")return dialog.close();
    if(b.id==="back")return render(step-1);
    if(b.id==="forward")return step===4?save():render(step+1);
    if(a.cat){
      d.categoria=a.cat;
      dialog.querySelectorAll("[data-cat]").forEach(el=>el.setAttribute("aria-pressed",el.dataset.cat===a.cat));
      return;
    }
    if(b.id==="newProduct"||a.remove!=null){
      if(a.remove!=null)rows.splice(+a.remove,1);else rows.push([]);
      $("products").innerHTML=products();validate();return;
    }
    if("type" in a){
      if(a.type!==d.seccion){
        for(const k of ["partida","jugador1","jugador2","mazo","mazo2","lista1","lista2","precio","inicio","extra","ausentes","tipo"])delete d[k];
        if(d.seccion==="carta")d.imagen="";
      }
      d.seccion=a.type;
      if(a.type==="tierlist"){d.tipo||="cartas";d.extra||="S,A,B,C,D"}
      return render(2);
    }
    if(a.present||a.who){
      if(a.present){
        const ids=new Set((d.ausentes||"").split(",").filter(Boolean));
        if(ids.has(a.present))ids.delete(a.present);else ids.add(a.present);
        d.ausentes=[...ids].join(",");
        if(ids.has(d.quien))d.quien="";
      }else d.quien=d.quien===a.who?"":a.who;
      const scroll=dialog.querySelector(".work").scrollTop;
      render(2);dialog.querySelector(".work").scrollTop=scroll;return;
    }
    if(a.insert)return insert(a.insert);
    if(a.rank){
      const name=val("entry");
      if(!name||/[\[\];]/.test(name))return $("entry").focus();
      return insert(name+";"+a.rank);
    }
    if(b.id==="insertPoll"){
      const options=[...dialog.querySelectorAll(".pollOpt")].map(x=>x.value.trim()).filter(Boolean);
      if(!val("pollTitle")||options.length<2||!(+val("duration")>0)||[val("pollTitle"),...options].some(x=>/[\[\]|]/.test(x)))return alert("Escribe una pregunta, 2–4 opciones sin corchetes ni barras y una duración positiva.");
      return insert("encuesta "+[val("pollTitle"),...options,val("duration")].join(" | "));
    }
    if((a.move||b.id==="delete")&&unchanged()){
      if(a.move)cmd("/escaleta/move",{index,dir:+a.move});
      else if(confirm("¿Borrar este tema?"))cmd("/escaleta/del",{index});
      else return;
      dialog.close();
    }
  };

  // Los botones guardan funciones, nunca órdenes interpoladas en HTML.
  let previous="",actions=[],topic="",gameOn=false;
  air.addEventListener("change",e=>{if(e.target.id==="gameOn")gameOn=e.target.checked});
  function gamePanel(game,send,btn){
    const r=game.ronda||{}, playing=!!game.activo;
    const points=rows=>(rows||[]).map(x=>"@"+esc(x.usuario)+" <b>"+Number(x.puntos)+"</b>").join(" · ");
    const phase=!playing?"Parado":r.fase==="podio"?"Podio":r.fase==="revelar"?"Solución · "+esc(r.solucion)+" · "+esc(r.codigo):r.fase==="jugando"?"En juego · "+Math.ceil(r.quedan||0)+" s":"Preparando carta…";
    return '<div class="gamePanel"><div class="gameTitle">Efecto misterioso <span>'+phase+'</span></div>'+
      (r.aciertos?.length&&playing?'<div>Aciertos · '+points(r.aciertos)+'</div>':'')+
      '<div class="gameScores">Marcador · '+(points(game.marcador)||"Sin puntos")+'</div>'+
      send(playing?"Parar":"Iniciar","/minijuego",{on:playing?0:1},"hot")+
      send("Siguiente carta","/minijuego/siguiente")+send("Podio","/minijuego/podio")+
      btn("Reiniciar marcador",()=>{if(confirm("¿Borrar todos los puntos de la espera?"))cmd("/minijuego/reset")})+'</div>';
  }
  function directo(){
    const s=estado,x=s.escaleta?.[s.current],k=x?.seccion||"",pa=s.partida||{},t=s.tierlist||{},poll=s.encuesta||{};
    if(!x||MODO_INV){air.innerHTML=quick.innerHTML="";previous="";return}
    const handlers=[];
    function btn(label,fn,cls=""){
      return `<button class="${cls}" data-air="${handlers.push(fn)-1}">${esc(label)}</button>`;
    }
    const send=(label,path,p={},cls="")=>btn(label,()=>cmd(path,p),cls);
    function panel(label,key,target){
      return btn(label,()=>{
        if(pc){
          openPanel(key);
          if(target==="pz"||target==="pa_mom")$(target)?.scrollIntoView({block:"center"});
          return;
        }
        document.querySelector('[data-t="'+(key==="partida"?"t_par":key==="encuesta"?"t_chat":"t_rot")+'"]').click();
        $(target)?.scrollIntoView({block:"center"});
      });
    }
    const deckButtons=(name,who)=>name?`<div class="line"><b>${esc(who||name)}</b>${send("Completa","/mazo",{nombre:name,modo:"completa"})}${send("En plató","/mazo",{nombre:name,modo:"pantalla"})}</div>`:"";
    let h="",script=x.notas||"";
    const tags=key=>[...script.matchAll(new RegExp("\\["+key+"\\s+([^\\]]+)\\]","gi"))].map(m=>m[1]);
    const hideDeck=send("Quitar mazo","/mazo",{modo:"off"});
    switch(k){
      case "apertura":{
        if(s.espera?.quedan!=null){
          const seconds=Math.ceil(s.espera.quedan);
          h+=`<b class="timer">${String(Math.floor(seconds/60)).padStart(2,"0")}:${String(seconds%60).padStart(2,"0")}</b>`+send("Empezar ya","/espera/fin",{apertura:1},"hot")+send("Quitar espera","/espera/fin",{apertura:0});
        }else h+=$("waitingGame").innerHTML+'<input id="minutesAir" aria-label="Minutos" type="number" min="1" value="5"> min '+btn("Pantalla de espera",()=>cmd("/espera",{segundos:Math.max(1,+val("minutesAir"))*60,juego:gameOn?1:0}));
        h+=gamePanel(s.minijuego||{},send,btn);
        const absent=s.ausentes||[];
        h+=people.map(id=>btn((absent.includes(id)?"Falta · ":"✓ ")+NAMES[id],()=>cmd("/presentes",{ausentes:(absent.includes(id)?absent.filter(v=>v!==id):[...absent,id]).join(",")}),absent.includes(id)?"off":"")).join("");
        h+=`<div class="line">Programa <input type="number" min="0" id="numberAir" value="${Number(s.programa)||0}">${btn("Aplicar",()=>cmd("/programa",{numero:val("numberAir")}))}</div>`;
        h+=send("Apertura 3D","/apertura",{cuenta:5})+panel("Titulares","rot","r_head");
        for(const text of tags("titular"))h+=send(text,"/headline",{text});
        break;
      }
      case "lanzamientos":{
        const l=s.lanzamientos||{};
        for(const [i,r] of (l.items||[]).entries())h+=send([r.fecha,r.producto,r.nota].filter(Boolean).join(" · "),"/lanzamientos/resaltar",{i:i+1},"agenda34"+(l.resaltado===i+1?" hot":""));
        h+=send("Sin resalte","/lanzamientos/resaltar",{i:0})+send("Quitar","/lanzamientos/ocultar");break;
      }
      case "sobres":
        h+='<b>'+esc(x.extra)+'</b><div id="packAir"></div>'+btn("Vaciar",()=>{if(confirm("¿Vaciar las cartas del sobre?"))cmd("/sobres/vaciar")})+send("Quitar","/sobres/ocultar");break;
      case "combo":
        h+=btn("⏮ Volver al combo",()=>{
          const [m,sec]=(x.inicio||"0:00").split(":").map(Number);
          cmd("/partida/ir",{t:m*60+sec});cmd("/partida/play");
        },"hot");
      case "partida":
        h+=send("−10 s","/partida/saltar",{s:-10})+(pa.play?send("Ⅱ Pausa","/partida/pausa",{on:1},"hot"):send("▶ Reproducir","/partida/play",{},"hot"))+send("+10 s","/partida/saltar",{s:10})+
          send(pa.lenta?"Normal":"Lenta","/partida/lenta",{on:pa.lenta?0:1})+send("Repetición","/partida/repeticion",{s:8})+panel("Momentos","partida","pa_mom")+panel("Pizarra","partida","pz")+
          send("Marcador","/partida/marcador",{j1:x.jugador1,j2:x.jugador2,on:1})+deckButtons(x.mazo,x.jugador1)+deckButtons(x.mazo2,x.jugador2)+hideDeck;
        break;
      case "presupuesto":h+="<b>"+esc(x.precio)+"</b>";
      case "mazo":h+=deckButtons(x.mazo)+hideDeck;break;
      case "carta":
        if(imgURL(x.imagen))h+=`<img src="${esc(imgURL(x.imagen))}" alt="${esc(x.imagen)}">`;
        for(const parte of ["efecto","heredado","datos",""])h+=send(parte?"Resaltar "+parte:"Quitar resalte","/carta_semana/resaltar",{parte});
        for(const [key,label] of GATO_CARTA)h+=send(label,"/gesto",{who:x.quien||"gatomon",g:"carta_"+key});
        break;
      case "tierlist":{
        const items=t.items||[];
        if(!t.visible)h+=send("Mostrar tablero","/tierlist/mostrar",{titulo:x.titulo,tipo:x.tipo,niveles:x.extra},"hot");
        else{
          for(const rank of t.niveles||levels(x.extra)){
            h+=`<div class="line rank"><b>${esc(rank)}</b>${items.filter(a=>a.rango===rank).map(a=>send(a.item+" ×","/tierlist/quitar",{item:a.item})).join("")}</div>`;
          }
          for(const m of script.matchAll(/\[([^;\[\]]+);([^;\[\]]+)\]/g)){
            const item=m[1].trim(),rango=m[2].trim().toUpperCase();
            if(!items.some(a=>a.item.toLowerCase()===item.toLowerCase()&&a.rango===rango))h+=send(item+" → "+rango,"/tierlist/colocar",{item,rango},"hot");
          }
          h+=btn("Vaciar",()=>{if(confirm("¿Vaciar el tablero?"))cmd("/tierlist/vaciar")})+send("Ocultar","/tierlist/ocultar");
        }
        break;
      }
      case "pregunta":{
        const q=s.pregunta_actual||{};
        h+=`<div class="line">${esc(q.texto?"@"+q.usuario+" · "+q.texto:"Sin pregunta en pantalla")}</div>`+send("Siguiente pregunta","/pregunta/siguiente",{},"hot")+send("Quitar","/pregunta/ocultar");
        h+=`<div class="line">En cola · ${s.preguntas?.length||0}</div>`;
        for(const a of s.preguntas||[])h+=send("@"+a.usuario+" · "+a.texto,"/pregunta/mostrar",{id:a.id})+send("Descartar","/pregunta/borrar",{id:a.id});
        break;
      }
      case "encuesta":{
        if(poll.opciones?.length){
          const votes=poll.votos||[], max=Math.max(...votes);
          h+=`<div class="line">${esc(poll.pregunta)} · ${poll.fin?"Resultado":Math.ceil(poll.quedan||0)+" s"}</div>`;
          poll.opciones.forEach((v,i)=>h+=`<b class="vote">${poll.fin&&max&&votes[i]===max?"★ ":""}${esc(v)} · ${Number(votes[i])||0}</b>`);
          if(!poll.fin)h+=send("Resultado","/encuesta/fin",{},"hot");
          h+=send("Quitar","/encuesta/ocultar");
        }else{
          for(const spec of tags("encuesta")){
            const a=spec.split("|").map(v=>v.trim()), pregunta=a.shift(), segundos=a.length>=3&&!isNaN(a.at(-1))?+a.pop():60;
            h+=send("Abrir · "+pregunta,"/encuesta",{pregunta,opciones:a.join("|"),segundos},"hot");
          }
          h+=panel("Nueva encuesta","encuesta","e_q");
        }
        break;
      }
      case "despedida":{
        h+=`<textarea id="creditsAir" placeholder="Créditos separados por |">${esc(tags("(?:creditos|cierre)")[0]||"")}</textarea>`;
        for(const [label,path] of [["Créditos","/creditos"],["Cierre","/cierre"]])h+=btn(label,()=>{if(confirm("¿Emitir "+label.toLowerCase()+"?"))cmd(path,{creditos:val("creditsAir"),segundos:32})});
        break;
      }
      case "torneo":
        for(const a of s.torneo?.top||[])h+=send(a.puesto+"º · "+a.jugador,"/torneo/resaltar",{puesto:a.puesto});
        h+=send("Ocultar","/torneo/ocultar");break;
      default:{
        const imgs=[x.imagen,...tags("imagen"),...tags("carta")].filter(Boolean);
        if(imgURL(imgs[0]))h+=`<img src="${esc(imgURL(imgs[0]))}" alt="Imagen del tema">`;
        imgs.forEach((img,i)=>h+=send("Imagen "+(i+1),"/pantalla",{img}));
        tags("video").forEach((v,i)=>h+=send("▶ Vídeo "+(i+1),"/video",{url:v.split(" ")[0],modo:v.includes("completa")?"completa":"pantalla"}));
        h+=panel("Rótulos","rot","r_info")+send("Titular","/headline",{text:x.titulo});
        break;
      }
    }
    if(!pc){
      const controls=panel("Última hora","breaking","r_brk")+btn("Quitar",()=>{
        cmd("/video/off");cmd("/pantalla",{img:""});
        if(s.espera?.quedan)cmd("/espera/fin",{apertura:0});
        for(const name of ["sobres","lanzamientos"])if(s[name]?.visible)cmd("/"+name+"/ocultar");
        if(t.visible)cmd("/tierlist/ocultar");
        for(const type of ["partida","mazo"])if(s[type]?.modo&&s[type].modo!=="off")cmd("/"+type+"/modo",{m:"off"});
        if(s.pregunta_actual?.texto)cmd("/pregunta/ocultar");
        if(poll.opciones)cmd("/encuesta/ocultar");
      });
      if(controls!==quick.innerHTML)quick.innerHTML=controls;
    }
    actions=handlers;
    const id=s.current+":"+k;
    if(h!==previous||id!==topic){
      const minutes=id===topic&&$("minutesAir")?.value;
      const y=air.scrollTop;
      const number=id===topic&&document.activeElement===$("numberAir")?$("numberAir").value:null;
      air.style.setProperty("--accent",SEC_COLOR[k]||"#4ce2ff");
      air.innerHTML=`<div class="kicker">${esc(SECCIONES[k])}</div>`+h;
      if($("gameOn"))$("gameOn").checked=gameOn;
      if(minutes&&$("minutesAir"))$("minutesAir").value=minutes;
      if(number!==null&&$("numberAir")){
        $("numberAir").value=number;
        $("numberAir").focus({preventScroll:true});
      }
      air.scrollTop=id===topic?y:0;
      topic=id;previous=h;
    }
    if(k==="sobres")categorias.sobres($("packAir"),s.sobres||{},cmd,esc);
  }
  air.onclick=quick.onclick=e=>{
    const b=e.target.closest("[data-air]");
    if(b)actions[b.dataset.air]();
  };
  return {editar,directo};
})();