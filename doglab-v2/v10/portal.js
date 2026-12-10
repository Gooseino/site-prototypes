(function(){
  "use strict";
  if (document.documentElement.classList.contains("prm")) return;
  function clamp(v,a,b){return v<a?a:v>b?b:v}
  function lerp(a,b,t){return a+(b-a)*t}
  function smooth(t){t=clamp(t,0,1);return t*t*(3-2*t)}
  
  function makeProgram(gl, fs){
    function sh(type, src){ var s=gl.createShader(type); gl.shaderSource(s,src); gl.compileShader(s); if(!gl.getShaderParameter(s, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(s)); return s; }
    var vs="attribute vec2 p; void main(){ gl_Position=vec4(p,0.0,1.0);}";
    var prog=gl.createProgram();
    gl.attachShader(prog, sh(gl.VERTEX_SHADER, vs));
    gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, fs));
    gl.linkProgram(prog);
    var buf=gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1,1,-1,-1,1, -1,1,1,-1,1,1]), gl.STATIC_DRAW);
    var loc=gl.getAttribLocation(prog,"p");
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc,2,gl.FLOAT,false,0,0);
    gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
    return prog;
  }

  var prog=null;
  var FS="precision mediump float; uniform vec2 uRes; uniform float uTime; uniform float uOpen; void main(){ vec2 uv=(gl_FragCoord.xy-0.5*uRes)/min(uRes.x,uRes.y); float r=length(uv); float a=atan(uv.y,uv.x); float wob=0.025*sin(a*8.0+uTime*2.4); float bands=mix(3.0,10.0,uOpen); float ring=smoothstep(0.045,0.0,abs(fract((r+wob)*bands)-0.5)-0.28); float edge=mix(0.2,0.7,uOpen); float disc=smoothstep(edge, edge-0.03, r); float core=smoothstep(0.12,0.0,r); vec3 col=mix(vec3(0.05,0.35,0.08), vec3(0.85,1.0,0.35), ring); col=mix(col, vec3(1.0), core*0.85); gl_FragColor=vec4(col, disc); }";
  DoglabGate({
    mode:"webgl",
    onResize:function(s){ if(s.ctx&&s.ctx.createShader) prog=makeProgram(s.ctx, FS); },
    onFrame:function(s){
      var gl=s.ctx; if(!prog||!gl.drawArrays) return;
      gl.viewport(0,0,s.canvas.width,s.canvas.height);
      gl.clearColor(0,0,0,0); gl.clear(gl.COLOR_BUFFER_BIT);
      gl.useProgram(prog);
      gl.uniform2f(gl.getUniformLocation(prog,"uRes"), s.canvas.width, s.canvas.height);
      gl.uniform1f(gl.getUniformLocation(prog,"uTime"), s.clock);
      gl.uniform1f(gl.getUniformLocation(prog,"uOpen"), s.p);
      gl.drawArrays(gl.TRIANGLES,0,6);
    }
  });

})();
