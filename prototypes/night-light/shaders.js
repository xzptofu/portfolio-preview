// All simulation textures live in illustration space: x 0..1 left to right, y 0..1 top to bottom.
const SHADERS = {};
SHADERS.vert = `#version 300 es
in vec2 a; out vec2 uv;
void main(){ uv = a*.5+.5; gl_Position = vec4(a,0.,1.); }`;

const HEAD = `#version 300 es
precision highp float; precision highp sampler2D;
in vec2 uv; out vec4 o;
const float ASPECT = 1672./941.;
`;

// Adds a soft streak between two points.
SHADERS.splat = HEAD + `
uniform sampler2D src; uniform vec2 from, to; uniform vec4 amount; uniform float radius;
void main(){
  vec2 k = vec2(ASPECT,1.), p = uv*k, a = from*k, d = to*k-a;
  float t = clamp(dot(p-a,d)/max(dot(d,d),1e-8),0.,1.);
  vec2 q = p-a-d*t;
  o = texture(src,uv) + amount*exp(-dot(q,q)/(radius*radius));
}`;

SHADERS.advect = HEAD + `
uniform sampler2D vel, src; uniform float dt, fade;
void main(){
  vec2 p = uv - dt*texture(vel,uv).xy/vec2(ASPECT,1.);
  o = texture(src,p)*fade;
}`;

SHADERS.curl = HEAD + `
uniform sampler2D vel; uniform vec2 px; uniform float dt;
float c(vec2 p){ return texture(vel,p+vec2(px.x,0.)).y-texture(vel,p-vec2(px.x,0.)).y
                      -texture(vel,p+vec2(0.,px.y)).x+texture(vel,p-vec2(0.,px.y)).x; }
void main(){
  float m = c(uv);
  vec2 g = vec2(abs(c(uv+vec2(0.,px.y)))-abs(c(uv-vec2(0.,px.y))),
                abs(c(uv-vec2(px.x,0.)))-abs(c(uv+vec2(px.x,0.))));
  g /= length(g)+1e-4;
  o = vec4(texture(vel,uv).xy + g*m*9.*dt, 0., 1.);
}`;

SHADERS.divergence = HEAD + `
uniform sampler2D vel; uniform vec2 px;
void main(){ o = vec4(.5*(texture(vel,uv+vec2(px.x,0.)).x-texture(vel,uv-vec2(px.x,0.)).x
                        +texture(vel,uv+vec2(0.,px.y)).y-texture(vel,uv-vec2(0.,px.y)).y),0.,0.,1.); }`;

SHADERS.pressure = HEAD + `
uniform sampler2D prs, div; uniform vec2 px;
void main(){ o = vec4((texture(prs,uv+vec2(px.x,0.)).x+texture(prs,uv-vec2(px.x,0.)).x
                     +texture(prs,uv+vec2(0.,px.y)).x+texture(prs,uv-vec2(0.,px.y)).x
                     -texture(div,uv).x)*.25,0.,0.,1.); }`;

SHADERS.project = HEAD + `
uniform sampler2D vel, prs; uniform vec2 px;
void main(){ vec2 g = .5*vec2(texture(prs,uv+vec2(px.x,0.)).x-texture(prs,uv-vec2(px.x,0.)).x,
                              texture(prs,uv+vec2(0.,px.y)).x-texture(prs,uv-vec2(0.,px.y)).x);
  o = vec4(texture(vel,uv).xy-g,0.,1.); }`;

// How awake each spot is. Light wakes it at once; it drifts back to sleep slowly.
SHADERS.wake = HEAD + `
uniform sampler2D src, dye; uniform vec2 head, waveAt; uniform float dt, floorLevel, wave, power;
void main(){
  vec2 k = vec2(ASPECT,1.);
  float a = texture(src,uv).x;
  a = floorLevel + (a-floorLevel)*exp(-dt/4.);
  float near = power*exp(-pow(length((uv-head)*k)/.17,2.));
  float trail = min(1., textureLod(dye,uv,2.).x*1.1);
  float ring = wave>0. ? 1.15*smoothstep(0.,.16,wave-length((uv-waveAt)*k)) * step(wave,1.1) : 0.;
  a = mix(a, max(a,max(max(near*1.15,trail),ring)), 1.-exp(-dt*9.));
  o = vec4(a,0.,0.,1.);
}`;

// Sparks: xy position, z remaining life, w brightness seed.
SHADERS.sparks = HEAD + `
uniform sampler2D src, vel, dye; uniform vec2 head; uniform float dt, time, power;
float h(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
void main(){
  vec4 s = texture(src,uv);
  s.z -= dt*(.12+.3*s.w);
  if(s.z<=0.){
    float r1=h(uv+fract(time)), r2=h(uv*1.7+fract(time*1.3)), r3=h(uv*2.3+fract(time*.7));
    s.w = r3; s.z = .35+.65*r1;
    if(r2<.5*power) s.xy = head+vec2(cos(r1*6.283)/ASPECT,sin(r1*6.283))*.022*r3;
    else s.xy = vec2(r1, .1+.88*h(uv*3.1+fract(time*.9)));
  }
  vec2 drift = vec2(sin(s.y*31.+time*.7+s.w*6.),cos(s.x*27.+time*.5+s.w*9.)-.7)*.005;
  s.xy += dt*(texture(vel,s.xy).xy*.8+drift)/vec2(ASPECT,1.);
  o = s;
}`;

SHADERS.pointVert = `#version 300 es
precision highp float; precision highp sampler2D;
uniform sampler2D src, awake; uniform vec2 centre, view, shift; uniform float size, time;
out float glow;
void main(){
  ivec2 n = textureSize(src,0);
  vec4 s = texelFetch(src, ivec2(gl_VertexID%n.x, gl_VertexID/n.x), 0);
  vec2 q = (s.xy-shift-centre)/view;
  gl_Position = vec4(q.x*2.,-q.y*2.,0.,1.);
  gl_PointSize = size*(1.6+3.4*s.w*s.w);
  float t = smoothstep(0.,.25,s.z)*smoothstep(1.,.7,s.z);
  glow = t*(.55+.45*sin(time*(1.5+3.*s.w)+s.w*40.))*smoothstep(.1,.9,texture(awake,s.xy).x)*(.25+.75*s.w);
}`;
SHADERS.pointFrag = `#version 300 es
precision highp float; in float glow; out vec4 o;
void main(){ float d = length(gl_PointCoord-.5)*2.; float g = exp(-d*d*5.)*step(d,1.);
  o = vec4(vec3(1.,.78,.42)*g*glow*1.1,0.); }`;

SHADERS.scene = HEAD + `
uniform sampler2D back, front, maps, dye, awake, noise;
uniform vec2 centre, view, tilt, head; uniform float time, power;
const vec2 K = vec2(ASPECT,1.);
float lum(vec3 c){ return dot(c,vec3(.3,.59,.11)); }
float fbm(vec2 p){ return texture(noise,p).x*.55+texture(noise,p*2.03+.37).x*.28+texture(noise,p*4.1+.71).x*.17; }
float hash(vec2 p){ p=fract(p*vec2(123.34,345.45)); p+=dot(p,p+34.345); return fract(p.x*p.y); }

vec3 haze(float glow, float y){
  vec3 night = mix(vec3(.13,.17,.33),vec3(.30,.24,.38),smoothstep(.45,1.,y));
  return night + vec3(1.,.62,.30)*glow*.95;
}
void main(){
  vec2 s = vec2(uv.x,1.-uv.y);
  vec2 p = centre+(s-.5)*view;
  vec2 pb = p+tilt*.35, pf = p-tilt+vec2(0.,sin(time*.55)*.0022);

  // Sky and sea
  float sea = smoothstep(.175,.2,pb.y), depth = clamp((pb.y-.17)/.83,0.,1.);
  vec2 rp = vec2(pb.x*ASPECT,pb.y)*vec2(2.6,17.)/(.35+depth);
  float r1 = texture(noise,rp*.18+vec2(time*.006,time*.011)).x-.5, r2 = texture(noise,rp*.31-vec2(time*.008,-time*.013)).x-.5;
  vec3 b0 = texture(back,pb).rgb;
  float open = sea*smoothstep(.02,.16,b0.b-b0.r)*smoothstep(.34,.16,lum(b0));
  vec3 c = texture(back,pb+open*vec2(r1+r2,(r1-r2)*.4)*.006*(.3+depth)).rgb;
  float glow = 1.-exp(-textureLod(dye,p,5.).x*.6-textureLod(dye,p,3.).x*.25);
  float ab = textureLod(awake,pb,2.).x;
  c *= mix(vec3(.62,.72,.92),vec3(1.12,1.05,1.05),smoothstep(.1,1.,ab));
  c += c*vec3(1.6,1.,.55)*glow*1.5;
  // Light on the water: what hangs above it, smeared downwards and broken by ripples
  float mir = 0.;
  for(int i=0;i<6;i++){
    float f = float(i)/5.;
    vec2 q = pb-vec2((r1+r2)*.05*(.4+f),.035+f*.17);
    mir += (textureLod(maps,q,3.5).r*smoothstep(.05,.2,textureLod(awake,q,1.).x)*1.1+min(1.5,textureLod(dye,q,3.).x)*.7)*(1.-f*.75);
  }
  float glint = smoothstep(.0,.22,r1+r2+.05);
  c += open*vec3(1.,.60,.27)*mir*.17*(.25+1.5*glint);
  // Moonlight path and stars
  float moon = exp(-pow((pb.x-.895+(r1+r2)*.05)/.022,2.))*smoothstep(.18,.3,pb.y)*smoothstep(.62,.25,pb.y);
  c += open*moon*glint*vec3(.34,.36,.46);
  vec2 g = pb*K*85.; vec2 id = floor(g); float hs = hash(id);
  vec2 off = vec2(hash(id+3.1),hash(id+7.7))*.7+.15;
  c += step(.93,hs)*smoothstep(.13,.0,length(fract(g)-off))*(.45+.55*sin(time*(1.+3.*hash(id+1.))+hs*90.))*smoothstep(.17,.04,pb.y)*smoothstep(.3,.18,lum(b0))*vec3(.8,.86,1.);

  // Mist behind the islands
  vec2 fp = p*K;
  float w = fbm(fp*.28+vec2(time*.0045,time*.001)), w2 = fbm(fp*.5+w*.35-vec2(time*.007,0.));
  float mist = smoothstep(.47,.78,w2)*smoothstep(.12,.55,p.y)*.62;
  c = mix(c,haze(glow,p.y),mist);

  // Islands
  vec4 f = texture(front,pf); vec4 m = texture(maps,pf);
  float a = texture(awake,pf).x;
  float grain = fbm(pf*K*1.5);
  float edge = (grain-.28)*1.15;
  float lit = smoothstep(edge,edge+.32,a);
  float rim = lit*(1.-lit)*4.*smoothstep(.3,.75,a);
  float l = lum(f.rgb);
  vec3 asleep = mix(vec3(l),f.rgb,.38)*vec3(.24,.33,.55);
  vec3 up = f.rgb*mix(vec3(.80,.86,1.),vec3(1.14,1.06,.98),smoothstep(.35,1.,a));
  vec3 n = f.rgb; vec2 e = vec2(1.6/1672.,1.6/941.);
  vec2 slope = vec2(lum(texture(front,pf+vec2(e.x,0.)).rgb)-lum(texture(front,pf-vec2(e.x,0.)).rgb),
                    lum(texture(front,pf+vec2(0.,e.y)).rgb)-lum(texture(front,pf-vec2(0.,e.y)).rgb));
  vec3 isl = mix(asleep,up,lit);
  isl += f.rgb*vec3(1.,.66,.32)*rim*.55;
  // The moving light, shading the relief of the drawing
  vec2 toL = (head-pf)*K; float d = length(toL);
  float diff = clamp(.62-dot(slope,toL/(d+.02))*2.6,0.,1.8);
  isl += (f.rgb*.9+.03)*vec3(1.,.72,.42)*power*diff*(.95*exp(-d*d/.012)+.3*exp(-d*d/.07));
  isl += f.rgb*vec3(1.,.70,.38)*glow*.9;
  // Lanterns
  float flick = .86+.14*sin(time*6.+floor(pf.x*22.)*2.4)*sin(time*3.7+floor(pf.y*16.)*4.1);
  isl += vec3(1.,.55,.2)*m.r*(.12+.5*lit)*smoothstep(.05,.16,a)*flick;
  // Flowing water
  float s1 = texture(noise,vec2(m.b*3.4-time*.17,pf.x*3.1+pf.y*2.3)).x, s2 = texture(noise,vec2(m.b*8.-time*.36,.4+pf.x*7.)).x;
  float pulse = smoothstep(.42,.8,s1*.6+s2*.55);
  isl += m.g*vec3(.30,.72,1.)*(.12+1.5*pulse)*(.45+.75*lit);
  c = mix(c,isl,f.a);
  c += (1.-f.a)*m.g*vec3(.30,.72,1.)*pulse*.5;

  // Mist in front, thicker low down
  vec2 np = (p-tilt*1.5)*K;
  float v = fbm(np*.36+vec2(-time*.008,time*.002)+3.7), v2 = fbm(np*.62+v*.4+vec2(time*.009,0.));
  float near = smoothstep(.46,.82,v2)*(smoothstep(.55,1.02,p.y)*.85+.12);
  c = mix(c,haze(glow*1.15,p.y),near);

  // The light itself: silk trail and core
  vec4 t = texture(dye,p);
  float body = t.x, fine = max(0.,t.x-textureLod(dye,p,2.).x);
  c += vec3(1.,.63,.26)*(1.-exp(-body*1.5))*.62 + vec3(1.,.86,.60)*(min(1.6,body*body*.45)+min(1.,fine*2.6));
  float hd = length((p-head)*K);
  c += power*(vec3(1.,.90,.70)*exp(-hd*hd/.00005)*1.3+vec3(1.,.62,.28)*(.0010/(hd*hd+.0022))*.55);

  c = 1.-exp(-c*1.32);
  c = mix(c,c*c*(3.-2.*c),.32);
  float vig = length((s-.5)*vec2(1.,.92)); c *= 1.-.42*smoothstep(.35,.8,vig);
  c += (hash(gl_FragCoord.xy+fract(time))-.5)*.012;
  o = vec4(c,1.);
}`;
