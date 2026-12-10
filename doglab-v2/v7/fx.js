(function(){
  "use strict";
  if (document.documentElement.classList.contains("prm")) return;
  var host=document.getElementById("fx");
  if(!host) return;
  var P=window.DoglabPointer;
  
  var layers=[];
  for(var i=0;i<3;i++){
    var el=document.createElement("div");
    el.style.cssText="position:absolute;left:"+(8+i*30)+"%;top:"+(15+i*22)+"%;opacity:.35;font-size:"+(28+i*10)+"px";
    el.textContent="🦴";
    host.appendChild(el); layers.push({el:el, z:0.02+i*0.03});
  }
  var base=layers.map(function(){return {x:0,y:0}});
  function frame(){
    var cx=innerWidth/2, cy=innerHeight/2;
    var mx=P.on?P.x:cx, my=P.on?P.y:cy;
    layers.forEach(function(L,i){
      var x=(mx-cx)*L.z, y=(my-cy)*L.z;
      base[i].x+=(x-base[i].x)*0.08; base[i].y+=(y-base[i].y)*0.08;
      L.el.style.transform="translate("+base[i].x+"px,"+base[i].y+"px) rotate("+(base[i].x*0.2)+"deg)";
    });
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);

})();
