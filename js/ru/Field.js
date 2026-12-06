export const T = (v, html, svg, nothing) => html`
<div style="position: relative; width: 100%; height: ${v?.["h"]}; background: ${v?.["bg"]}; overflow: hidden">
<canvas id="${v?.["uid"]}" aria-hidden="true" style="position: absolute; left: 0; top: 0; width: 100%; height: 100%; display: block"></canvas>
</div>
`;
import { DCLogic } from "../../runtime.js";
export const C = (() => {

class Component extends DCLogic {
  constructor(props) {
    super(props);
    this.uid = 'xpf' + Math.floor(Math.random() * 1e9);
    this.m = [-0.25, 0.1];
    this.vis = true;
  }
  presets() {
    return {
      xp:        { f: 7, v: 2, n: 7, bg: '#F1EFEA', c: ['#6E7BFF', '#8FD3FF', '#F4EFA2'], g: 0.06 },
      lensGel:   { f: 7, v: 0, n: 7, bg: '#F1EFEA', c: ['#6E7BFF', '#8FD3FF', '#F4EFA2'], g: 0.06 },
      lensGlass: { f: 7, v: 1, n: 7, bg: '#F1EFEA', c: ['#6E7BFF', '#8FD3FF', '#F4EFA2'], g: 0.05 },
      lensFilm:  { f: 7, v: 2, n: 7, bg: '#F1EFEA', c: ['#6E7BFF', '#8FD3FF', '#F4EFA2'], g: 0.06 },
      lensPastel:{ f: 7, v: 3, n: 7, bg: '#F1EFEA', c: ['#6E7BFF', '#8FD3FF', '#F4EFA2'], g: 0.06 },
      lensFilmN: { f: 7, v: 2, n: 7, nm: 1, bg: '#F3F1EC', c: ['#6E7BFF', '#8FD3FF', '#F4EFA2'], g: 0.05 },
      lensPastelN: { f: 7, v: 3, n: 7, nm: 1, bg: '#F3F1EC', c: ['#6E7BFF', '#8FD3FF', '#F4EFA2'], g: 0.05 },
      lensThree: { f: 7, v: 3, n: 3, bg: '#F1EFEA', c: ['#7C86FF', '#8FD3FF', '#F4EFA2'], g: 0.06 },
      cells:     { f: 8, bg: '#F1EFEA', c: ['#6E7BFF', '#8FD3FF', '#F4EFA2'], g: 0.06 },
      foam:      { f: 9, bg: '#F1EFEA', c: ['#6E7BFF', '#8FD3FF', '#F4EFA2'], g: 0.06 },
      komorebi:  { f: 10, bg: '#E4DFD3', c: ['#6E7BFF', '#8FD3FF', '#F4EFA2'], g: 0.07 },
      ink:       { f: 11, bg: '#F3F1EC', c: ['#6E7BFF', '#8FD3FF', '#F4EFA2'], g: 0.07 },
      union:     { f: 12, bg: '#F3F1EC', c: ['#6E7BFF', '#8FD3FF', '#F4EFA2'], g: 0.05 },
      sphere:    { f: 0, bg: '#EEECE7', c: ['#6E7BFF', '#8FD3FF', '#F4EFA2'], g: 0.07 },
      continuum: { f: 1, bg: '#F1EEE8', c: ['#FF9F7A', '#FFE2BD', '#8EC3FF'], g: 0.07 },
      ocean:     { f: 2, bg: '#E9EEF0', c: ['#123C9C', '#2A8FB8', '#D9FBFF'], g: 0.08 },
      essence:   { f: 0, bg: '#EFEBE6', c: ['#4A1F3D', '#FF6B4A', '#FFC46B'], g: 0.08 },
      prisma:    { f: 3, bg: '#EFEDF0', c: ['#6A4CFF', '#E0457B', '#FFB25B'], g: 0.08 },
      enlight:   { f: 4, bg: '#F3F0E8', c: ['#E2B85C', '#FFF0C4', '#FFFFFF'], g: 0.06 },
      quest:     { f: 5, bg: '#EDEEE8', c: ['#7B5CFF', '#B9F04A', '#F4FFD6'], g: 0.1 },
      heaven:    { f: 6, bg: '#1D1838', c: ['#B79CFF', '#F7A1C4', '#1D1838'], g: 0.18 }
    };
  }
  preset() { const P = this.presets(); return P[this.props.preset] || P.xp; }
  rgb(h) { return [parseInt(h.slice(1, 3), 16) / 255, parseInt(h.slice(3, 5), 16) / 255, parseInt(h.slice(5, 7), 16) / 255]; }
  componentDidMount() { this.tries = 0; this.boot(); }
  componentWillUnmount() { this.dead = true; cancelAnimationFrame(this.raf); if (this.io) this.io.disconnect(); if (this.lio) this.lio.disconnect(); }
  boot() {
    if (this.dead) return;
    const c = document.getElementById(this.uid);
    if (!c) { if (this.tries++ < 120) this.raf = requestAnimationFrame(() => this.boot()); return; }
    // start WebGL only when the field comes near the screen: saves shader work on phones
    if (window.IntersectionObserver) {
      this.lio = new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting) && this.lio) { this.lio.disconnect(); this.lio = null; if (!this.dead) this.init(c); } }, { rootMargin: '300px 0px' });
      this.lio.observe(c);
    } else this.init(c);
  }
  init(c) {
    const g = c.getContext('webgl', { antialias: false });
    if (!g) return;
    const vs = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.0,1.0);}';
    const fs = [
      'precision highp float;',
      'uniform vec2 uR;uniform float uT;uniform float uF;uniform float uG;uniform vec3 uBg;uniform vec3 uA;uniform vec3 uB;uniform vec3 uC;uniform vec2 uM;uniform float uV;uniform float uN;uniform vec4 uFa;uniform vec3 uFb;uniform vec4 uNd[7];uniform float uNM;uniform vec3 uCs[7];',
      'float fo(float i){if(i<0.5)return uFa.x;if(i<1.5)return uFa.y;if(i<2.5)return uFa.z;if(i<3.5)return uFa.w;if(i<4.5)return uFb.x;if(i<5.5)return uFb.y;return uFb.z;}',
      'float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}',
      'float n(vec2 p){vec2 i=floor(p);vec2 f=fract(p);f=f*f*(3.0-2.0*f);return mix(mix(h(i),h(i+vec2(1.0,0.0)),f.x),mix(h(i+vec2(0.0,1.0)),h(i+vec2(1.0,1.0)),f.x),f.y);}',
      'float fb(vec2 p){float v=0.0;float a=0.5;for(int i=0;i<5;i++){v+=a*n(p);p=p*2.02+vec2(3.1,1.7);a*=0.5;}return v;}',
      'float fld(vec2 p,float t){vec2 q=vec2(fb(p+vec2(0.0,t)),fb(p+vec2(5.2,1.3)-t*0.8));return fb(p+2.2*q);}',
      'vec3 tnt(float i){if(i<0.5)return vec3(1.0,0.62,0.48);if(i<1.5)return vec3(0.16,0.56,0.72);if(i<2.5)return vec3(1.0,0.42,0.29);if(i<3.5)return vec3(0.42,0.30,1.0);if(i<4.5)return vec3(0.89,0.72,0.36);if(i<5.5)return vec3(0.73,0.94,0.29);return vec3(0.72,0.61,1.0);}',
      'vec3 pal(float x){x=clamp(x,0.0,1.0);return mix(mix(uA,uB,smoothstep(0.0,0.55,x)),uC,smoothstep(0.45,1.0,x));}',
      'vec3 irid(float x){return 0.5+0.5*cos(6.28318*(x+vec3(0.0,0.33,0.67)));}',
      'vec2 lc(float fi,float N,float t){float ang=fi*6.28318/N+t*0.15;float rr=N<3.5?0.12:0.16;return rr*vec2(cos(ang),sin(ang))+0.04*vec2(sin(t*0.7+fi*1.3),cos(t*0.6+fi*2.1));}',
      'float lr(float fi,float N,float t){return (N<3.5?0.24:0.2)+0.02*sin(fi*2.3+t*0.35);}',
      'vec3 ltint(float fi,float N){if(N<3.5){if(fi<0.5)return uA;if(fi<1.5)return uB;return uC;}return tnt(fi);}',
      'vec3 bd(vec2 p,float t){float f=fb(p*1.3+vec2(t*0.3,-t*0.2));return mix(uBg,pal(f),0.5*smoothstep(0.3,0.75,f));}',
      'vec3 orb(vec2 uv,vec2 c,float r,float t,vec3 base){vec2 d=uv-c;float l=length(d);float f=fld(d*2.0/r+vec2(1.3,0.0),t);vec3 col=pal(f*1.3-0.15+d.y/r*0.35);float s=r*0.16;',
      'vec3 a=vec3(smoothstep(r+s,r-s,l*0.985),smoothstep(r+s,r-s,l),smoothstep(r+s,r-s,l*1.02));vec3 o=base*(1.0-a)+col*a;',
      'float halo=exp(-pow(max(l-r*0.9,0.0)/(r*0.45),2.0));o=mix(o,pal(0.55),0.22*halo*(1.0-a.g));return o;}',
      'void main(){vec2 uv=(gl_FragCoord.xy-0.5*uR)/min(uR.x,uR.y);float t=uT;vec3 col=uBg;',
      'if(uF<0.5){col=orb(uv,vec2(0.06*sin(t*0.7),0.04*cos(t*0.5)),0.34,t,uBg);}',
      'else if(uF<1.5){float w=fb(vec2(uv.x*1.1-t*0.6,uv.y*1.6+t*0.1));float v=uv.y*1.4+0.5+(w-0.5)*0.7;float hz=exp(-pow((uv.y+0.06+0.04*sin(uv.x*2.0+t))*7.0,2.0));col=mix(uBg,pal(v),0.92)+hz*0.16;}',
      'else if(uF<2.5){vec2 p=mod(uv*7.0,6.28318)-250.0;vec2 i=p;float c=1.0;float k=0.005;for(int j=0;j<4;j++){float tt=t*1.6*(1.0-(3.5/float(j+1)));i=p+vec2(cos(tt-i.x)+sin(tt+i.y),sin(tt-i.y)+cos(tt+i.x));c+=1.0/length(vec2(p.x/(sin(i.x+tt)/k),p.y/(cos(i.y+tt)/k)));}',
      'c/=4.0;c=1.17-pow(c,1.4);float L=pow(abs(c),8.0);vec3 water=mix(uA,uB,smoothstep(-0.6,0.6,uv.y+0.2*fb(uv*1.5+t*0.2)));col=water+uC*clamp(L,0.0,1.0)*0.8;}',
      'else if(uF<3.5){float w=1.0/22.0;float lc=fract((uv.x+0.5)/w)-0.5;float dx=lc*w*2.4;vec2 c=vec2(0.12*sin(t*0.5),0.05*cos(t*0.4));',
      'float R=orb(uv+vec2(dx*0.9,0.0),c,0.33,t,uBg).r;float G=orb(uv+vec2(dx*1.1,0.0),c,0.33,t,uBg).g;float B=orb(uv+vec2(dx*1.35,0.0),c,0.33,t,uBg).b;',
      'col=vec3(R,G,B)*(0.94+0.06*cos(lc*6.28318));col+=0.05*smoothstep(0.35,0.5,abs(lc));}',
      'else if(uF<4.5){vec2 d=uv-vec2(0.0,0.08);float l=length(d);float a=atan(d.y,d.x);float rays=0.55+0.45*fb(vec2(a*2.5,t*0.6));float I=exp(-l*l*7.0)*0.95+exp(-l*2.6)*rays*0.45;col=mix(uBg,pal(clamp(1.0-l*1.2,0.0,1.0)),clamp(I,0.0,1.0));col+=vec3(1.0)*exp(-l*l*60.0)*0.35;}',
      'else if(uF<5.5){vec2 c2=vec2(0.25*cos(t*0.4),-0.1+0.12*sin(t*0.5));float d1=length(uv-uM);float d2=length(uv-c2);float w=sin(d1*42.0-t*9.0)*exp(-d1*2.2)+sin(d2*42.0-t*9.0)*exp(-d2*2.2);vec3 base=orb(uv,vec2(0.0),0.36,t,uBg);col=mix(base,pal(0.5+w*0.5),clamp(abs(w),0.0,1.0)*0.55);}',
      'else if(uF<6.5){float f=fld(uv*1.2,t);float f2=fb(uv*2.0-t*0.5);col=mix(uC,mix(uA,uB,f2),smoothstep(0.3,0.8,f));}',
      'else if(uF<7.5){float N=uN;',
      'if(uV<0.5){vec3 acc=uBg;for(int i=0;i<7;i++){float fi=float(i);if(fi>=N)break;vec2 c=uNM>0.5?uNd[i].xy+0.006*vec2(sin(t*1.1+fi*1.7),cos(t*0.9+fi*2.3)):lc(fi,N,t);float r=uNM>0.5?uNd[i].z:lr(fi,N,t);if(r<0.001)continue;float l=length(uv-c);float a=smoothstep(r*1.07,r*0.93,l);float sw=n((uv-c)*3.5+vec2(fi*7.0,t));',
      'vec3 tn=mix(vec3(1.0),ltint(fi,N),0.26+0.1*sw);acc=mix(acc,acc*tn,a);acc+=exp(-pow((l-r)/(r*0.06),2.0))*0.07;}col=acc;}',
      'else if(uV<1.5){col=bd(uv,t);for(int i=0;i<7;i++){float fi=float(i);if(fi>=N)break;vec2 c=uNM>0.5?uNd[i].xy+0.006*vec2(sin(t*1.1+fi*1.7),cos(t*0.9+fi*2.3)):lc(fi,N,t);float r=uNM>0.5?uNd[i].z:lr(fi,N,t);if(r<0.001)continue;float l=length(uv-c);float a=smoothstep(r*1.02,r*0.97,l);',
      'vec2 q=c+(uv-c)*(0.78+0.12*(l/r));vec3 ins=bd(q,t)*1.01+0.02;col=mix(col,ins,a);float e=exp(-pow((l-r)/(r*0.035),2.0));col+=irid(l/r*2.0+fi*0.15+t*0.1)*e*0.2+e*0.07;',
      'col+=exp(-pow(length(uv-c-vec2(-0.38,0.38)*r)/(r*0.2),2.0))*0.07*a;}}',
      'else{vec3 sc=vec3(0.0);float sa=0.0;float rimA=0.0;for(int i=0;i<7;i++){float fi=float(i);if(fi>=N)break;vec2 c=uNM>0.5?uNd[i].xy+0.006*vec2(sin(t*1.1+fi*1.7),cos(t*0.9+fi*2.3)):lc(fi,N,t);float r=uNM>0.5?uNd[i].z:lr(fi,N,t);if(r<0.001)continue;float l=length(uv-c);vec3 ic;float a;',
      'if(uV<2.5){ic=mix(vec3(1.0),irid(0.6*l/r+0.35*n((uv-c)*4.0+vec2(fi*5.0,t))+fi*0.14+t*0.05),0.42);a=smoothstep(r*1.05,r*0.92,l)*0.6;if(uNM>0.5){ic=mix(ic,uCs[i],0.62);}}',
      'else{ic=mix(vec3(1.0),(uNM>0.5?uCs[i]:ltint(fi,N)),0.5+0.22*clamp((c.y-uv.y)/r,-1.0,1.0));a=smoothstep(r*1.28,r*0.72,l)*0.72;}',
      'sc+=ic*a;sa+=a;rimA+=exp(-pow((l-r)/(r*0.05),2.0));}',
      'vec3 mc=sc/max(sa,0.001);col=mix(uBg,mc,clamp(sa,0.0,0.88));float ov=clamp(sa-0.75,0.0,1.0);float lum=dot(col,vec3(0.333));col=mix(vec3(lum),col,1.0+ov*0.35)+ov*0.04;',
      'if(uV<2.5){col+=rimA*0.05;}}',
      '}',
      'else if(uF<8.5){float F=0.0;vec3 sc=vec3(0.0);float sw=0.0;for(int i=0;i<7;i++){float fi=float(i);float ang=fi*0.8976+t*0.12;vec2 c=0.2*vec2(cos(ang),sin(ang))+0.09*vec2(sin(t*0.55+fi*1.7),cos(t*0.45+fi*2.3));float k=fo(fi);float r=(0.085+0.015*sin(fi*2.3+t*0.4))*(0.72+0.5*k);vec2 d=uv-c;float w=r*r/(dot(d,d)+0.0001);F+=w;sc+=mix(vec3(1.0),tnt(fi),0.35+0.65*k)*w*(0.3+k);sw+=w*(0.3+k);}',
      'vec3 tc=sc/max(sw,0.0001);float inside=smoothstep(0.85,1.15,F);vec3 cell=mix(vec3(1.0),tc,0.72+0.15*clamp(F-1.0,0.0,1.5));float mem=exp(-pow((F-1.0)/0.18,2.0));',
      'float L=length(uv);float outer=exp(-pow((L-0.43)/0.006,2.0));float ofill=smoothstep(0.44,0.42,L);',
      'col=mix(uBg,uBg*0.985+0.015,ofill*0.6);col=mix(col,cell,inside*0.9);col+=irid(F*0.6+t*0.08)*mem*0.12+mem*0.05;col+=(irid(atan(uv.y,uv.x)*0.3+t*0.05)*0.25+0.12)*outer*0.6;col=mix(col,col+0.03,smoothstep(0.5,0.95,F)*(1.0-inside));}',
      'else if(uF<9.5){float d1=9.0;float d2=9.0;float id=0.0;for(int i=0;i<12;i++){float fi=float(i);vec2 p=vec2(h(vec2(fi,1.3)),h(vec2(fi,7.1)))-0.5;p*=0.72;p+=0.04*vec2(sin(t*0.6+fi*1.9),cos(t*0.5+fi*1.3));float d=length(uv-p);if(d<d1){d2=d1;d1=d;id=fi;}else if(d<d2){d2=d;}}',
      'float wall=1.0-smoothstep(0.0,0.018,d2-d1);float L=length(uv);float m=smoothstep(0.46,0.40,L);vec3 tn=tnt(mod(id,7.0));',
      'vec3 film=mix(vec3(1.0),mix(tn,irid(d1*5.0+n(uv*3.0+t)*0.6+t*0.05),0.45),0.32);',
      'col=mix(uBg,film,m*0.92);col=mix(col,vec3(1.0),wall*m*0.55);col+=irid(d1*8.0+t*0.1)*exp(-pow((d2-d1)/0.03,2.0))*m*0.08;col+=exp(-pow((L-0.43)/0.02,2.0))*0.05;}',
      'else if(uF<10.5){float sh=smoothstep(0.42,0.62,fb(uv*2.2+vec2(t*0.5,t*0.25)+0.25*vec2(sin(t*0.7),cos(t*0.6))));vec3 lt=vec3(0.0);for(int i=0;i<9;i++){float fi=float(i);vec2 p=(vec2(h(vec2(fi,3.7)),h(vec2(fi,9.2)))-0.5)*vec2(1.3,0.9);p+=0.05*vec2(sin(t*0.8+fi),cos(t*0.7+fi*1.4));',
      'float r=0.07+0.06*h(vec2(fi,2.2));float d=length((uv-p)*vec2(1.0,1.15));vec3 ch=vec3(smoothstep(r*1.03,r*0.78,d),smoothstep(r,r*0.75,d),smoothstep(r*0.98,r*0.72,d));lt+=ch*0.55*mix(vec3(1.0),tnt(mod(fi,7.0)),0.25);}',
      'vec3 base=uBg*(0.93+0.07*(1.0-sh));col=base+lt*(0.35+0.65*(1.0-sh))*vec3(1.0,0.96,0.85)*0.5;col=mix(col,col*vec3(0.93,0.95,0.9),sh*0.35);}',
      'else if(uF<11.5){vec2 q=uv+0.18*vec2(fb(uv*1.8+vec2(t*0.4,0.0))-0.5,fb(uv*1.8+vec2(5.2,-t*0.35))-0.5);vec3 sc=vec3(0.0);float sa=0.0;float edge=0.0;for(int i=0;i<7;i++){float fi=float(i);float ang=fi*0.8976+t*0.1;vec2 s=0.22*vec2(cos(ang),sin(ang));',
      'float dd=exp(-dot(q-s,q-s)/(0.025+0.012*sin(t*0.5+fi)));sc+=tnt(fi)*dd;sa+=dd;edge+=exp(-pow((dd-0.35)/0.07,2.0));}',
      'vec3 mc=sc/max(sa,0.001);vec3 pig=mix(vec3(1.0),mc,0.55);col=mix(uBg,pig,clamp(sa,0.0,0.9));col=mix(col,col*mix(vec3(1.0),mc,0.35),clamp(edge,0.0,1.0)*0.5);}',
      'else{float F=0.0;vec3 sc=vec3(0.0);float sw=0.0;for(int i=0;i<7;i++){vec4 nd=uNd[i];float fi=float(i);vec2 c=nd.xy+0.01*vec2(sin(t*1.3+fi*1.7),cos(t*1.1+fi*2.3));float r=nd.z;vec2 d=uv-c;float w=r*r/(dot(d,d)+0.0001);F+=w;sc+=mix(vec3(1.0),tnt(fi),0.3+0.65*nd.w)*w;sw+=w;}',
      'vec3 tc=sc/max(sw,0.0001);float inside=smoothstep(0.88,1.12,F);vec3 cell=mix(vec3(1.0),tc,0.82+0.1*clamp(F-1.0,0.0,1.0));float mem=exp(-pow((F-1.0)/0.16,2.0));',
      'col=mix(uBg,cell,inside*0.94);col+=irid(F*0.5+t*0.06)*mem*0.16+mem*0.06;col=mix(col,col+0.03,smoothstep(0.4,0.95,F)*(1.0-inside));',
      'float hl=exp(-pow(length(uv-vec2(-0.05,0.07))/0.09,2.0))*smoothstep(1.6,3.5,F)*0.12;col+=hl;}',
      'float vg=smoothstep(1.3,0.4,length(uv));col=mix(col*0.97,col,vg);',
      'float gr=h(floor(gl_FragCoord.xy/1.3)+fract(uT*13.0)*vec2(91.0,37.0))-0.5;col+=gr*uG;',
      'gl_FragColor=vec4(col,1.0);}'
    ].join('\n');
    const sh = (tp, s) => { const o = g.createShader(tp); g.shaderSource(o, s); g.compileShader(o); return o; };
    const pr = g.createProgram();
    g.attachShader(pr, sh(g.VERTEX_SHADER, vs));
    g.attachShader(pr, sh(g.FRAGMENT_SHADER, fs));
    g.linkProgram(pr);
    g.useProgram(pr);
    const bf = g.createBuffer();
    g.bindBuffer(g.ARRAY_BUFFER, bf);
    g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), g.STATIC_DRAW);
    const lp = g.getAttribLocation(pr, 'p');
    g.enableVertexAttribArray(lp);
    g.vertexAttribPointer(lp, 2, g.FLOAT, false, 0, 0);
    const U = {};
    ['uR', 'uT', 'uF', 'uG', 'uBg', 'uA', 'uB', 'uC', 'uM', 'uV', 'uN', 'uFa', 'uFb'].forEach((k) => { U[k] = g.getUniformLocation(pr, k); });
    U.uNd = g.getUniformLocation(pr, 'uNd[0]') || g.getUniformLocation(pr, 'uNd');
    U.uNM = g.getUniformLocation(pr, 'uNM'); U.uCs = g.getUniformLocation(pr, 'uCs[0]') || g.getUniformLocation(pr, 'uCs');
    c.addEventListener('mousemove', (e) => {
      const r = c.getBoundingClientRect();
      const s = Math.min(r.width, r.height);
      this.m = [(e.clientX - r.left - r.width / 2) / s, (r.height / 2 - (e.clientY - r.top)) / s];
    });
    if (window.IntersectionObserver) {
      this.io = new IntersectionObserver((es) => { this.vis = es[0].isIntersecting; });
      this.io.observe(c);
    }
    const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const mob = !!(window.matchMedia && (window.matchMedia('(max-width: 600px)').matches || window.matchMedia('(pointer: coarse)').matches));
    let fc = 0;
    let clock = 0, last = performance.now();
    const frame = (now) => {
      if (this.dead) return;
      const dt = Math.min((now - last) / 1000, 0.1); last = now;
      const sp = parseFloat(this.props.speed ?? 1);
      if (!reduce) clock += dt * 0.12 * (isNaN(sp) ? 1 : sp);
      fc++;
      if (this.vis && !(mob && (fc & 1))) {
        const dpr = Math.min(window.devicePixelRatio || 1, mob ? 1 : 1.5);
        const ddt = Math.min((now - (this.lastDraw || now)) / 1000 || dt, 0.1); this.lastDraw = now;
        const w = Math.max(1, Math.floor(c.clientWidth * dpr)), hh = Math.max(1, Math.floor(c.clientHeight * dpr));
        if (c.width !== w || c.height !== hh) { c.width = w; c.height = hh; }
        const p = this.preset();
        const gr = parseFloat(this.props.grain);
        g.viewport(0, 0, w, hh);
        g.uniform2f(U.uR, w, hh);
        g.uniform1f(U.uT, clock + 3.0);
        g.uniform1f(U.uF, p.f);
        g.uniform1f(U.uG, isNaN(gr) ? p.g : gr);
        g.uniform3fv(U.uBg, this.rgb(p.bg));
        g.uniform3fv(U.uA, this.rgb(p.c[0]));
        g.uniform3fv(U.uB, this.rgb(p.c[1]));
        g.uniform3fv(U.uC, this.rgb(p.c[2]));
        g.uniform2f(U.uM, this.m[0], this.m[1]);
        g.uniform1f(U.uV, p.v ?? 0);
        g.uniform1f(U.uN, p.n ?? 7);
        if (U.uNM) g.uniform1f(U.uNM, p.nm ? 1 : 0);
        const cls = String(this.props.colors || '');
        if (cls !== this.cKey) { this.cKey = cls; const pp = cls ? cls.split('|') : []; const out = []; for (let i = 0; i < 7; i++) { const q = (pp[i] || '').split(',').map(Number); if (q.length === 3 && !q.some(isNaN)) out.push(q[0] / 255, q[1] / 255, q[2] / 255); else out.push(0.85, 0.85, 0.9); } this.cArr = new Float32Array(out); }
        if (U.uCs && this.cArr) g.uniform3fv(U.uCs, this.cArr);
        const fsx = String(this.props.focus || '');
        if (fsx !== this.fKey) {
          this.fKey = fsx;
          const tgt = fsx ? fsx.split(',').map(Number) : [0.6, 0.6, 0.6, 0.6, 0.6, 0.6, 0.6];
          this.fTgt = [0, 1, 2, 3, 4, 5, 6].map((i) => (isNaN(tgt[i]) ? 0.6 : tgt[i]));
        }
        if (!this.fCur) this.fCur = this.fTgt.slice();
        for (let i = 0; i < 7; i++) this.fCur[i] += (this.fTgt[i] - this.fCur[i]) * Math.min(1, ddt * 2.5);
        g.uniform4f(U.uFa, this.fCur[0], this.fCur[1], this.fCur[2], this.fCur[3]);
        g.uniform3f(U.uFb, this.fCur[4], this.fCur[5], this.fCur[6]);
        const nds = String(this.props.nodes || '');
        if (nds !== this.nKey) {
          this.nKey = nds;
          const parts = nds ? nds.split('|') : [];
          this.nTgt = [0, 1, 2, 3, 4, 5, 6].map((i) => { const q = (parts[i] || '').split(',').map(Number); const a = (-90 + i * 360 / 7) * Math.PI / 180; return q.length === 4 && !q.some(isNaN) ? q : [0.3 * Math.cos(a), -0.3 * Math.sin(a), 0.08, 0.8]; });
        }
        if (!this.nCur) this.nCur = this.nTgt.map((q) => q.slice());
        const kk = Math.min(1, ddt * 3.2);
        const flat = [];
        for (let i = 0; i < 7; i++) { for (let j = 0; j < 4; j++) this.nCur[i][j] += (this.nTgt[i][j] - this.nCur[i][j]) * kk; flat.push(...this.nCur[i]); }
        if (U.uNd) g.uniform4fv(U.uNd, new Float32Array(flat));
        g.drawArrays(g.TRIANGLE_STRIP, 0, 4);
      }
      this.raf = requestAnimationFrame(frame);
    };
    this.raf = requestAnimationFrame(frame);
  }
  renderVals() {
    const p = this.preset();
    return { uid: this.uid, bg: p.bg, h: this.props.h ?? '480px' };
  }
}

return Component;
})();
