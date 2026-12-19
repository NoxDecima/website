(function(){
'use strict';
/* the mark's outline lives once, in the #mark SVG path in index.html */
var LOGO=document.getElementById('mark').getAttribute('d');

/* ── live clock in the nav: Amsterdam time, awake from 08:00 to 01:00 ── */
(function(){
  var el=document.getElementById('clock');
  function upd(){
    try{
      var d=new Date(), f=new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/Amsterdam',hour:'2-digit',minute:'2-digit',hour12:false,timeZoneName:'short'});
      var parts=f.formatToParts(d), h='', m='', tz='';
      parts.forEach(function(p){ if(p.type==='hour') h=p.value; if(p.type==='minute') m=p.value; if(p.type==='timeZoneName') tz=p.value; });
      if(/GMT\+2/.test(tz)) tz='CEST'; else if(/GMT\+1/.test(tz)) tz='CET';
      var hh=+h; el.textContent=(hh>=8||hh<1?'awake':'asleep')+' · '+h+':'+m+' '+tz;
    }catch(e){}
  }
  upd(); setInterval(upd,15000);
})();

/* ── small math kit ── */
function mkRnd(s){ s=s%2147483647; if(s<=0) s+=2147483646; return function(){ s=(s*16807)%2147483647; return (s-1)/2147483646; }; }
function smooth(x){ x=Math.max(0,Math.min(1,x)); return x*x*(3-2*x); }
function lerp(a,b,t){ return a+(b-a)*t; }
function clamp(x,a,b){ return Math.max(a,Math.min(b,x)); }
var M4={
  persp:function(fy,a,n,f){ var t=1/Math.tan(fy/2); return new Float32Array([t/a,0,0,0, 0,t,0,0, 0,0,(f+n)/(n-f),-1, 0,0,2*f*n/(n-f),0]); },
  look:function(e,c,u){
    var zx=e[0]-c[0], zy=e[1]-c[1], zz=e[2]-c[2], zl=Math.hypot(zx,zy,zz); zx/=zl; zy/=zl; zz/=zl;
    var xx=u[1]*zz-u[2]*zy, xy=u[2]*zx-u[0]*zz, xz=u[0]*zy-u[1]*zx, xl=Math.hypot(xx,xy,xz); xx/=xl; xy/=xl; xz/=xl;
    var yx=zy*xz-zz*xy, yy=zz*xx-zx*xz, yz=zx*xy-zy*xx;
    return new Float32Array([xx,yx,zx,0, xy,yy,zy,0, xz,yz,zz,0, -(xx*e[0]+xy*e[1]+xz*e[2]), -(yx*e[0]+yy*e[1]+yz*e[2]), -(zx*e[0]+zy*e[1]+zz*e[2]), 1]);
  },
  mul:function(a,b){ var o=new Float32Array(16); for(var c=0;c<4;c++) for(var r=0;r<4;r++){ var s=0; for(var k=0;k<4;k++) s+=a[k*4+r]*b[c*4+k]; o[c*4+r]=s; } return o; },
  rotY:function(t){ var c=Math.cos(t), s=Math.sin(t); return new Float32Array([c,0,-s,0, 0,1,0,0, s,0,c,0, 0,0,0,1]); },
  rotX:function(t){ var c=Math.cos(t), s=Math.sin(t); return new Float32Array([1,0,0,0, 0,c,s,0, 0,-s,c,0, 0,0,0,1]); },
  id:function(){ return new Float32Array([1,0,0,0, 0,1,0,0, 0,0,1,0, 0,0,0,1]); },
  inv:function(m){
    var a=m, o=new Float32Array(16);
    var b00=a[0]*a[5]-a[1]*a[4], b01=a[0]*a[6]-a[2]*a[4], b02=a[0]*a[7]-a[3]*a[4], b03=a[1]*a[6]-a[2]*a[5], b04=a[1]*a[7]-a[3]*a[5], b05=a[2]*a[7]-a[3]*a[6];
    var b06=a[8]*a[13]-a[9]*a[12], b07=a[8]*a[14]-a[10]*a[12], b08=a[8]*a[15]-a[11]*a[12], b09=a[9]*a[14]-a[10]*a[13], b10=a[9]*a[15]-a[11]*a[13], b11=a[10]*a[15]-a[11]*a[14];
    var d=b00*b11-b01*b10+b02*b09+b03*b08-b04*b07+b05*b06; if(!d) return M4.id(); d=1/d;
    o[0]=(a[5]*b11-a[6]*b10+a[7]*b09)*d; o[1]=(a[2]*b10-a[1]*b11-a[3]*b09)*d; o[2]=(a[13]*b05-a[14]*b04+a[15]*b03)*d; o[3]=(a[10]*b04-a[9]*b05-a[11]*b03)*d;
    o[4]=(a[6]*b08-a[4]*b11-a[7]*b07)*d; o[5]=(a[0]*b11-a[2]*b08+a[3]*b07)*d; o[6]=(a[14]*b02-a[12]*b05-a[15]*b01)*d; o[7]=(a[8]*b05-a[10]*b02+a[11]*b01)*d;
    o[8]=(a[4]*b10-a[5]*b08+a[7]*b06)*d; o[9]=(a[1]*b08-a[0]*b10-a[3]*b06)*d; o[10]=(a[12]*b04-a[13]*b02+a[15]*b00)*d; o[11]=(a[9]*b02-a[8]*b04-a[11]*b00)*d;
    o[12]=(a[5]*b07-a[4]*b09-a[6]*b06)*d; o[13]=(a[0]*b09-a[1]*b07+a[2]*b06)*d; o[14]=(a[13]*b01-a[12]*b03-a[14]*b00)*d; o[15]=(a[8]*b03-a[9]*b01+a[10]*b00)*d;
    return o;
  },
  xf:function(m,v){ var x=v[0],y=v[1],z=v[2],w=v.length>3?v[3]:1; return [m[0]*x+m[4]*y+m[8]*z+m[12]*w, m[1]*x+m[5]*y+m[9]*z+m[13]*w, m[2]*x+m[6]*y+m[10]*z+m[14]*w, m[3]*x+m[7]*y+m[11]*z+m[15]*w]; }
};
var C={ void:[0.043,0.051,0.078], blue:[0.478,0.635,0.969], violet:[0.733,0.604,0.969], cyan:[0.49,0.812,1.0], teal:[0.451,0.855,0.792], text:[0.784,0.82,0.941], dim:[0.227,0.251,0.376] };

/* ── WebGL2 setup ── */
var stage=document.getElementById('stage'), canvas=document.getElementById('gl');
var gl=null;
try{ gl=canvas.getContext('webgl2',{antialias:false,alpha:false,premultipliedAlpha:false,powerPreference:'high-performance'}); }catch(e){ gl=null; }
var reduce=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;

function sh(type,src){ var s=gl.createShader(type); gl.shaderSource(s,src); gl.compileShader(s); if(!gl.getShaderParameter(s,gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)+'\n'+src.slice(0,200)); return s; }
function prog(vs,fs){
  var p=gl.createProgram(); gl.attachShader(p,sh(gl.VERTEX_SHADER,'#version 300 es\nprecision highp float;\n'+vs)); gl.attachShader(p,sh(gl.FRAGMENT_SHADER,'#version 300 es\nprecision highp float;\n'+fs));
  gl.linkProgram(p); if(!gl.getProgramParameter(p,gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
  var u={}, n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS); for(var i=0;i<n;i++){ var info=gl.getActiveUniform(p,i); u[info.name.replace('[0]','')]=gl.getUniformLocation(p,info.name); }
  var a={}, na=gl.getProgramParameter(p,gl.ACTIVE_ATTRIBUTES); for(i=0;i<na;i++){ var ai=gl.getActiveAttrib(p,i); a[ai.name]=gl.getAttribLocation(p,ai.name); }
  return {p:p,u:u,a:a};
}
function buf(data,usage){ var b=gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER,b); gl.bufferData(gl.ARRAY_BUFFER,data,usage||gl.STATIC_DRAW); return b; }
function attr(P,name,b,size,divisor){ var loc=P.a[name]; if(loc===undefined||loc<0) return; gl.bindBuffer(gl.ARRAY_BUFFER,b); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc,size,gl.FLOAT,false,0,0); gl.vertexAttribDivisor(loc,divisor||0); }
function vao(fn){ var v=gl.createVertexArray(); gl.bindVertexArray(v); fn(); gl.bindVertexArray(null); return v; }

/* camera state, set every frame */
var CAM={V:M4.id(),P:M4.id(),VP:M4.id(),eye:[0,0,10],scale:1,W:1,H:1,dpr:1};
var VIEW={dx:0,dy:0,portrait:false};
function setCamera(eye,target,fovDeg,near,far){
  var asp=CAM.W/CAM.H, fy=fovDeg*Math.PI/180;
  if(asp<1) fy=2*Math.atan(Math.tan(fy/2)*Math.min(2.4,1.12/asp));
  var P=M4.persp(fy,asp,near,far); P[8]-=VIEW.dx; P[9]-=VIEW.dy;
  CAM.V=M4.look(eye,target,[0,1,0]); CAM.P=P; CAM.VP=M4.mul(P,CAM.V); CAM.eye=eye;
  CAM.scale=CAM.H*CAM.dpr/(2*Math.tan(fy/2));
}

/* logo as a point-in-shape test, in logo units (1600 × 2503) */
var logoTest=(function(){
  var c=document.createElement('canvas').getContext('2d'), p=null;
  try{ p=new Path2D(LOGO); }catch(e){}
  return function(x,y){ return p ? c.isPointInPath(p,x,y,'evenodd') : false; };
})();

/* ═════════════ LATTICE ═════════════
   A field of hexagonal pillars (the hexagon from the mark). Writes rise in violet,
   the pointer pushes a swell through the field, and every few seconds the field reads the mark back out. */
function Lattice(){
  var self=this, r=0.5, cols=72, rows=80, sx=Math.sqrt(3)*r, sz=1.5*r;
  this.r=r; var cells=[], rnd=mkRnd(31);
  var MH=16.5, MW=MH*1600/2503, MZ=0.6;
  for(var row=0;row<rows;row++) for(var col=0;col<cols;col++){
    var x=(col-(cols-1)/2)*sx+(row%2?sx/2:0), z=(row-(rows-1)/2)*sz;
    var lx=(x/MW+0.5)*1600, ly=((z-MZ)/MH+0.5)*2503, inM=lx>0&&lx<1600&&ly>0&&ly<2503&&logoTest(lx,ly);
    var ef=1-smooth((Math.max(Math.abs(x)/((cols-1)/2*sx),Math.abs(z)/((rows-1)/2*sz))-0.55)/0.45);
    cells.push({x:x,z:z,ef:ef,m:inM,delay:clamp((z-MZ)/MH+0.5,0,1),ph:rnd()*6.283});
  }
  this.cells=cells; this.n=cells.length;
  // prism: 6 sides + top cap, pointy along z
  var V=[], Nn=[], k, vs=[];
  for(k=0;k<6;k++){ var an=(90+60*k)*Math.PI/180; vs.push([Math.cos(an),Math.sin(an)]); }
  for(k=0;k<6;k++){
    var a=vs[k], b=vs[(k+1)%6], nx=(a[0]+b[0])/2, nz=(a[1]+b[1])/2, nl=Math.hypot(nx,nz); nx/=nl; nz/=nl;
    // counter-clockwise seen from outside, so back-face culling keeps the outer sides and the top cap
    [[a,0],[b,1],[b,0],[a,0],[a,1],[b,1]].forEach(function(q){ V.push(q[0][0],q[1],q[0][1]); Nn.push(nx,0,nz); });
    V.push(0,1,0, b[0],1,b[1], a[0],1,a[1]); Nn.push(0,1,0,0,1,0,0,1,0);
  }
  this.nV=V.length/3;
  this.P=prog(
    'in vec3 aPos; in vec3 aNor; in vec2 iOff; in float iH; in vec3 iTint; in float iGlow; uniform mat4 uVP; uniform float uR;\n'+
    'out vec3 vN; out vec3 vW; out vec3 vT; out float vG; out vec2 vL; out float vY;\n'+
    'void main(){ vec3 w=vec3(aPos.x*uR+iOff.x, aPos.y*iH, aPos.z*uR+iOff.y); vW=w; vN=aNor; vT=iTint; vG=iGlow; vL=aPos.xz; vY=aPos.y; gl_Position=uVP*vec4(w,1.); }',
    'in vec3 vN; in vec3 vW; in vec3 vT; in float vG; in vec2 vL; in float vY; uniform vec3 uEye; uniform vec2 uFog; uniform vec3 uBg; out vec4 o;\n'+
    'float hexD(vec2 p){ p=abs(p); return max(p.x, dot(p,vec2(.5,.8660254)))/.8660254; }\n'+
    'void main(){ vec3 n=normalize(vN), v=normalize(uEye-vW);\n'+
    ' float d1=max(dot(n,normalize(vec3(-.45,.85,.35))),0.), d2=max(dot(n,normalize(vec3(.7,.3,-.6))),0.);\n'+
    ' vec3 c=vT*(.16+.8*d1*vec3(.82,.87,1.)+.5*d2*vec3(.74,.62,.98));\n'+
    ' c+=vec3(.48,.64,.97)*pow(1.-max(dot(n,v),0.),3.)*.18;\n'+
    ' if(n.y>.5){ float e=smoothstep(.78,.94,hexD(vL)); c+=(vT*.55+vec3(.12,.15,.26))*e*.7+vT*e*vG*1.6; }\n'+
    ' else { c*=.45+.55*clamp(vY,0.,1.); }\n'+
    ' c+=vT*vG*.85;\n'+
    ' float f=smoothstep(uFog.x,uFog.y,distance(vW,uEye)); o=vec4(mix(c,uBg,f),1.); }');
  var P=this.P;
  this.off=new Float32Array(this.n*2); this.h=new Float32Array(this.n); this.tint=new Float32Array(this.n*3); this.gl=new Float32Array(this.n);
  cells.forEach(function(c,i){ self.off[i*2]=c.x; self.off[i*2+1]=c.z; });
  this.bV=buf(new Float32Array(V)); this.bN=buf(new Float32Array(Nn)); this.bO=buf(this.off);
  this.bH=buf(this.h,gl.DYNAMIC_DRAW); this.bT=buf(this.tint,gl.DYNAMIC_DRAW); this.bG=buf(this.gl,gl.DYNAMIC_DRAW);
  this.v=vao(function(){ attr(P,'aPos',self.bV,3); attr(P,'aNor',self.bN,3); attr(P,'iOff',self.bO,2,1); attr(P,'iH',self.bH,1,1); attr(P,'iTint',self.bT,3,1); attr(P,'iGlow',self.bG,1,1); });
  this.floor=prog('in vec3 aPos; uniform mat4 uVP; out vec3 vW; void main(){ vW=aPos; gl_Position=uVP*vec4(aPos,1.); }',
    'in vec3 vW; uniform vec3 uEye; uniform vec2 uFog; uniform vec3 uBg; out vec4 o;\n'+
    'void main(){ vec3 col=vec3(.03,.036,.058); float f=smoothstep(uFog.x,uFog.y,distance(vW,uEye)); o=vec4(mix(col,uBg,f),1.); }');
  var Fp=this.floor; this.bF=buf(new Float32Array([-90,0,-90, 90,0,-90, 90,0,90, -90,0,-90, 90,0,90, -90,0,90]));
  this.vF=vao(function(){ attr(Fp,'aPos',self.bF,3); });
  this.writes=[]; this.rnd=rnd; this.nextW=0; this.hit=null;
}
Lattice.prototype.frame=function(t,dt,ptr){
  var ex=Math.sin(t*0.05)*3.5+ptr.x*3, ey=22-ptr.y*2.5;
  setCamera([ex,ey,27],[0,0.6,0.4],34,0.1,120);
  // pointer → field
  this.hit=null;
  if(ptr.inside){
    var inv=M4.inv(CAM.VP), a=M4.xf(inv,[ptr.nx,ptr.ny,-1,1]), b=M4.xf(inv,[ptr.nx,ptr.ny,1,1]);
    a=[a[0]/a[3],a[1]/a[3],a[2]/a[3]]; b=[b[0]/b[3],b[1]/b[3],b[2]/b[3]];
    var dy=b[1]-a[1]; if(Math.abs(dy)>1e-6){ var s=-a[1]/dy; if(s>0) this.hit=[a[0]+(b[0]-a[0])*s, a[2]+(b[2]-a[2])*s]; }
  }
  // writes
  if(t>this.nextW){ this.nextW=t+0.09+this.rnd()*0.12; this.writes.push({i:(this.rnd()*this.n)|0,t0:t}); }
  this.writes=this.writes.filter(function(w){ return t-w.t0<2.2; });
  var pulse=new Float32Array(this.n); this.writes.forEach(function(w){ pulse[w.i]=Math.max(pulse[w.i],Math.exp(-(t-w.t0)*2.0)*smooth((t-w.t0)/0.12)); });
  // the mark cycle: 13 s
  var ph=t%13, m = ph<5?0 : ph<6.6?smooth((ph-5)/1.6) : ph<10?1 : ph<11.6?1-smooth((ph-10)/1.6) : 0;
  var c=this.cells, hit=this.hit;
  for(var i=0;i<this.n;i++){
    var q=c[i], x=q.x, z=q.z;
    var w=0.5+0.5*(0.55*Math.sin(x*0.31+t*0.7)*Math.cos(z*0.27-t*0.45)+0.45*Math.sin((x+z)*0.17-t*0.9+q.ph*0.15));
    var h=0.35+2.1*w*w*w+0.18*Math.sin(q.ph+t*0.3), tr=0.17+0.17*w, tg=0.19+0.18*w, tb=0.3+0.26*w, g=0;
    if(hit){ var d2=(x-hit[0])*(x-hit[0])+(z-hit[1])*(z-hit[1]); var sw=Math.exp(-d2/7); h+=2.4*sw; tr+=0.14*sw; tg+=0.24*sw; tb+=0.46*sw; g+=0.12*sw; }
    var p=pulse[i]; if(p>0){ h+=3.2*p; tr=lerp(tr,C.violet[0],p); tg=lerp(tg,C.violet[1],p); tb=lerp(tb,C.violet[2],p); g+=0.55*p; }
    if(m>0){
      var mc=clamp(m*1.5-q.delay*0.5,0,1); mc=smooth(mc);
      if(q.m){ h=lerp(h,3.4+0.16*Math.sin(t*2.2+x*0.6),mc); tr=lerp(tr,C.blue[0]*0.8,mc); tg=lerp(tg,C.blue[1]*0.8,mc); tb=lerp(tb,C.blue[2]*0.85,mc); g=lerp(g,0.22+0.05*Math.sin(t*3+z),mc); }
      else { h=lerp(h,0.22+h*0.25,mc); tr*=1-0.35*mc; tg*=1-0.35*mc; tb*=1-0.3*mc; }
    }
    var ef=q.ef; h=lerp(0.02,h,ef); tr*=ef; tg*=ef; tb*=ef; g*=ef;
    this.h[i]=h; this.tint[i*3]=tr; this.tint[i*3+1]=tg; this.tint[i*3+2]=tb; this.gl[i]=g;
  }
  gl.bindBuffer(gl.ARRAY_BUFFER,this.bH); gl.bufferSubData(gl.ARRAY_BUFFER,0,this.h);
  gl.bindBuffer(gl.ARRAY_BUFFER,this.bT); gl.bufferSubData(gl.ARRAY_BUFFER,0,this.tint);
  gl.bindBuffer(gl.ARRAY_BUFFER,this.bG); gl.bufferSubData(gl.ARRAY_BUFFER,0,this.gl);
  gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); gl.disable(gl.BLEND); gl.enable(gl.CULL_FACE); gl.cullFace(gl.BACK);
  var F=this.floor; gl.useProgram(F.p); gl.uniformMatrix4fv(F.u.uVP,false,CAM.VP); gl.uniform3fv(F.u.uEye,CAM.eye); gl.uniform2fv(F.u.uFog,[26,54]); gl.uniform3fv(F.u.uBg,C.void);
  gl.disable(gl.CULL_FACE); gl.bindVertexArray(this.vF); gl.drawArrays(gl.TRIANGLES,0,6); gl.enable(gl.CULL_FACE);
  var P=this.P; gl.useProgram(P.p); gl.uniformMatrix4fv(P.u.uVP,false,CAM.VP); gl.uniform1f(P.u.uR,this.r*0.6); gl.uniform3fv(P.u.uEye,CAM.eye); gl.uniform2fv(P.u.uFog,[26,54]); gl.uniform3fv(P.u.uBg,C.void);
  gl.bindVertexArray(this.v); gl.drawArraysInstanced(gl.TRIANGLES,0,this.nV,this.n);
  gl.disable(gl.CULL_FACE);
};

/* ═════════════ post: MSAA scene → bloom (two levels) → composite ═════════════ */
var POST=null;
function tex(w,h){ var t=gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D,t); gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE); return t; }
function fbo(t){ var f=gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER,f); gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t,0); return f; }
function setupPost(w,h){
  if(POST){ POST.del.forEach(function(d){ d(); }); }
  var Q='out vec2 vUv; void main(){ vec2 p=vec2(float((gl_VertexID<<1)&2),float(gl_VertexID&2)); vUv=p; gl_Position=vec4(p*2.-1.,0.,1.); }';
  var P=POST&&POST.progs||{
    bright:prog(Q,'in vec2 vUv; uniform sampler2D uT; uniform float uTh; out vec4 o; void main(){ vec3 c=texture(uT,vUv).rgb; float l=max(c.r,max(c.g,c.b)); o=vec4(c*smoothstep(uTh,uTh+.3,l),1.); }'),
    blur:prog(Q,'in vec2 vUv; uniform sampler2D uT; uniform vec2 uD; out vec4 o; void main(){ vec3 c=texture(uT,vUv).rgb*.2270; c+=(texture(uT,vUv+uD*1.3846).rgb+texture(uT,vUv-uD*1.3846).rgb)*.3162; c+=(texture(uT,vUv+uD*3.2308).rgb+texture(uT,vUv-uD*3.2308).rgb)*.0703; o=vec4(c,1.); }'),
    comp:prog(Q,'in vec2 vUv; uniform sampler2D uS; uniform sampler2D uB1; uniform sampler2D uB2; uniform float uK1; uniform float uK2; uniform vec2 uRes; out vec4 o;\n'+
      'float ign(vec2 p){ return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715)))); }\n'+
      'void main(){ vec3 c=texture(uS,vUv).rgb+texture(uB1,vUv).rgb*uK1+texture(uB2,vUv).rgb*uK2; vec2 q=vUv-.5; c*=1.-.35*dot(q,q); c+=(ign(gl_FragCoord.xy)-.5)/255.; o=vec4(c,1.); }')
  };
  var hw=Math.max(1,w>>1), hh=Math.max(1,h>>1), qw=Math.max(1,w>>2), qh=Math.max(1,h>>2);
  var sceneT=tex(w,h), sceneF=fbo(sceneT), h1=tex(hw,hh), h1F=fbo(h1), h2=tex(hw,hh), h2F=fbo(h2), q1=tex(qw,qh), q1F=fbo(q1), q2=tex(qw,qh), q2F=fbo(q2);
  var msF=null, msC=null, msD=null, samples=Math.min(4,gl.getParameter(gl.MAX_SAMPLES)||0);
  try{
    msF=gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER,msF);
    msC=gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER,msC); gl.renderbufferStorageMultisample(gl.RENDERBUFFER,samples,gl.RGBA8,w,h); gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.RENDERBUFFER,msC);
    msD=gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER,msD); gl.renderbufferStorageMultisample(gl.RENDERBUFFER,samples,gl.DEPTH_COMPONENT24,w,h); gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,msD);
    if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE) throw 0;
  }catch(e){ msF=null; }
  var depthRB=null;
  if(!msF){ gl.bindFramebuffer(gl.FRAMEBUFFER,sceneF); depthRB=gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER,depthRB); gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT24,w,h); gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,depthRB); }
  gl.bindFramebuffer(gl.FRAMEBUFFER,null);
  var empty=gl.createVertexArray();
  POST={progs:P,w:w,h:h,hw:hw,hh:hh,qw:qw,qh:qh,sceneT:sceneT,sceneF:sceneF,h1:h1,h1F:h1F,h2:h2,h2F:h2F,q1:q1,q1F:q1F,q2:q2,q2F:q2F,msF:msF,empty:empty,
    del:[function(){ [sceneT,h1,h2,q1,q2].forEach(function(t){ gl.deleteTexture(t); }); [sceneF,h1F,h2F,q1F,q2F,msF].forEach(function(f){ if(f) gl.deleteFramebuffer(f); }); [msC,msD,depthRB].forEach(function(r){ if(r) gl.deleteRenderbuffer(r); }); gl.deleteVertexArray(empty); }]};
}
function pass(P,target,w,h,setup){ gl.bindFramebuffer(gl.FRAMEBUFFER,target); gl.viewport(0,0,w,h); gl.useProgram(P.p); setup(P); gl.bindVertexArray(POST.empty); gl.drawArrays(gl.TRIANGLES,0,3); }
function bindT(P,name,t,unit){ gl.activeTexture(gl.TEXTURE0+unit); gl.bindTexture(gl.TEXTURE_2D,t); gl.uniform1i(P.u[name],unit); }
function postProcess(bloom){
  var S=POST, P=S.progs;
  if(S.msF){ gl.bindFramebuffer(gl.READ_FRAMEBUFFER,S.msF); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,S.sceneF); gl.blitFramebuffer(0,0,S.w,S.h,0,0,S.w,S.h,gl.COLOR_BUFFER_BIT,gl.NEAREST); }
  gl.disable(gl.DEPTH_TEST); gl.disable(gl.BLEND);
  pass(P.bright,S.h1F,S.hw,S.hh,function(p){ bindT(p,'uT',S.sceneT,0); gl.uniform1f(p.u.uTh,bloom.th); });
  pass(P.blur,S.h2F,S.hw,S.hh,function(p){ bindT(p,'uT',S.h1,0); gl.uniform2f(p.u.uD,1/S.hw,0); });
  pass(P.blur,S.h1F,S.hw,S.hh,function(p){ bindT(p,'uT',S.h2,0); gl.uniform2f(p.u.uD,0,1/S.hh); });
  pass(P.blur,S.q1F,S.qw,S.qh,function(p){ bindT(p,'uT',S.h1,0); gl.uniform2f(p.u.uD,2/S.qw,0); });
  pass(P.blur,S.q2F,S.qw,S.qh,function(p){ bindT(p,'uT',S.q1,0); gl.uniform2f(p.u.uD,0,2/S.qh); });
  pass(P.blur,S.q1F,S.qw,S.qh,function(p){ bindT(p,'uT',S.q2,0); gl.uniform2f(p.u.uD,3/S.qw,0); });
  pass(P.blur,S.q2F,S.qw,S.qh,function(p){ bindT(p,'uT',S.q1,0); gl.uniform2f(p.u.uD,0,3/S.qh); });
  pass(P.comp,null,S.w,S.h,function(p){ bindT(p,'uS',S.sceneT,0); bindT(p,'uB1',S.h1,1); bindT(p,'uB2',S.q2,2); gl.uniform1f(p.u.uK1,bloom.k1); gl.uniform1f(p.u.uK2,bloom.k2); gl.uniform2f(p.u.uRes,S.w,S.h); });
}

/* ═════════════ loop, layout ═════════════ */
var BLOOM={th:0.55,k1:0.6,k2:0.7};
var cur=null, t0=performance.now(), last=t0, raf=0;
var ptr={x:0,y:0,tx:0,ty:0,nx:0,ny:0,inside:false};
function layout(){
  var w=stage.clientWidth, h=stage.clientHeight, dpr=Math.min(window.devicePixelRatio||1, w*h>1.6e6?1.5:2);
  CAM.W=w; CAM.H=h; CAM.dpr=dpr;
  var narrow=w<=860;
  VIEW.dx = narrow?0:0.34; VIEW.dy = narrow?0.38:0.06; VIEW.portrait=narrow;
  if(!gl) return;
  canvas.width=Math.round(w*dpr); canvas.height=Math.round(h*dpr);
  setupPost(canvas.width,canvas.height);
}
function draw(t,dt){
  gl.bindFramebuffer(gl.FRAMEBUFFER,POST.msF||POST.sceneF); gl.viewport(0,0,POST.w,POST.h);
  gl.clearColor(C.void[0],C.void[1],C.void[2],1); gl.clearDepth(1); gl.depthMask(true); gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
  cur.frame(t,dt,ptr); gl.bindVertexArray(null);
  postProcess(BLOOM);
}
function renderOnce(t){
  if(!cur) return;
  for(var s=0;s<Math.round(t*30);s++){ gl.bindFramebuffer(gl.FRAMEBUFFER,POST.msF||POST.sceneF); cur.frame(s/30,1/30,ptr); }
  draw(t,1/30);
}
function loop(now){
  raf=requestAnimationFrame(loop);
  var dt=Math.min(0.1,(now-last)/1000); last=now;
  ptr.x+=(ptr.tx-ptr.x)*Math.min(1,dt*3); ptr.y+=(ptr.ty-ptr.y)*Math.min(1,dt*3);
  draw((now-t0)/1000,dt);
}
stage.addEventListener('pointermove',function(e){
  var r=stage.getBoundingClientRect(), x=(e.clientX-r.left)/r.width, y=(e.clientY-r.top)/r.height;
  ptr.tx=(x-0.5)*2; ptr.ty=(y-0.5)*2; ptr.nx=x*2-1; ptr.ny=1-y*2; ptr.inside=true;
});
stage.addEventListener('pointerleave',function(){ ptr.tx=0; ptr.ty=0; ptr.inside=false; });
window.addEventListener('resize',function(){ layout(); if(reduce&&cur) renderOnce(8); });
if(gl) canvas.addEventListener('webglcontextlost',function(e){ e.preventDefault(); cancelAnimationFrame(raf); });
layout();
if(gl){
  try{ cur=new Lattice(); }catch(e){ cur=null; }
  if(reduce) renderOnce(8); else if(cur) raf=requestAnimationFrame(loop);
}
})();

