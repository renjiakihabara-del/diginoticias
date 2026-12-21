// Componentes comunes de realización y del invitado.
const categorias = (() => {
  const opciones={
    tcg:["Digimon TCG","#19d3ff"],alysion:["Digimon Alysion","#ff5aa8"],
    franquicia:["Digimon franquicia","#ffc928"],bandai:["Bandai Card Game","#ff7575"]
  };
  const fuentes=new Map();
  function etiqueta(k){
    if(!Object.hasOwn(opciones,k))return "";
    const [nombre,color]=opciones[k];
    if(!fuentes.has(k)){
      fuentes.set(k,"");
      const img=new Image();
      img.onload=()=>{
        fuentes.set(k,img.src);
        document.querySelectorAll(".categoria-"+k).forEach(el=>el.replaceChildren(img.cloneNode()));
      };
      img.alt=nombre;
      img.src="../media/logos/"+k+".png";
    }
    const url=fuentes.get(k);
    return '<span class="categoria categoria-'+k+'" style="--cat:'+color+'">'+(url?'<img alt="'+nombre+'" src="../media/logos/'+k+'.png">':nombre)+'</span>';
  }
  function selector(key){
    return '<div class="categorias">'+Object.keys(opciones).map(k=>'<button data-cat="'+k+'" aria-pressed="'+(k===key)+'" style="--cat:'+opciones[k][1]+'">'+opciones[k][0]+'</button>').join("")+'</div>';
  }
  function sobres(root,s,send,esc){
    if(!root.querySelector(".codigoSobre")){
      root.innerHTML='<form class="codigoSobre"><input required maxlength="20" placeholder="BT27-103" aria-label="Código de carta" autocomplete="off" autocapitalize="characters"><button>Mostrar</button></form><div class="historial"></div>';
      const form=root.querySelector("form"),input=form.querySelector("input");
      form.onsubmit=e=>{
        e.preventDefault();
        const carta=input.value.trim().toUpperCase();
        if(!/^[A-Z]{1,5}\d{0,2}-\d{2,3}(_P\d+)?$/.test(carta)){
          input.setCustomValidity("Usa un código como BT27-103");input.reportValidity();return;
        }
        send("/sobres/revelar",{carta});input.value="";input.focus();
      };
      input.oninput=()=>input.setCustomValidity("");
    }
    const cards=s.cartas||[];
    root.querySelector(".historial").innerHTML=cards.length?cards.slice().reverse().map(c=>'<span>'+esc(c.carta)+' <b>'+esc(c.rareza||"…")+'</b></span>').join(""):"Aún no hay cartas";
  }
  return {etiqueta,selector,sobres};
})();