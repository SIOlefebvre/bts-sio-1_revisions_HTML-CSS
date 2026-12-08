"use strict";
const ids=["margin","border","padding"];
function updateBox(){
  const m=Number(document.getElementById("margin").value);
  const b=Number(document.getElementById("border").value);
  const p=Number(document.getElementById("padding").value);
  for(const [id,v] of [["margin",m],["border",b],["padding",p]])document.getElementById(id+"-out").textContent=v+" px";
  document.getElementById("margin-layer").style.padding=m+"px";
  document.getElementById("border-layer").style.borderWidth=b+"px";
  document.getElementById("padding-layer").style.padding=p+"px";
  document.querySelector("#margin-layer>.zone-label").style.visibility=m<14?"hidden":"visible";
  document.querySelector("#padding-layer>.zone-label").style.visibility=p<14?"hidden":"visible";
  document.getElementById("box-code").textContent=".exemple {\n  width: 140px;\n  margin: "+m+"px;\n  border: "+b+"px solid #9a6b22;\n  padding: "+p+"px;\n}";
  const w=140+2*(b+p);
  document.getElementById("box-width").textContent="Largeur de la boîte (hors marges) : "+w+" px. Espace horizontal avec marges : "+(w+2*m)+" px.";
}
if(document.getElementById("margin")){
  for(const id of ids)document.getElementById(id).addEventListener("input",updateBox);
  document.getElementById("reset-box").addEventListener("click",()=>{document.getElementById("margin").value=20;document.getElementById("border").value=4;document.getElementById("padding").value=20;updateBox();});
  updateBox();
}
const width=document.getElementById("flex-width");
if(width){width.addEventListener("input",()=>{document.getElementById("flex-demo").style.width=width.value+"%";document.getElementById("flex-out").textContent=width.value+" %";});}