// World space is the illustration: x 0..1 left to right, y 0..1 top to bottom, with open sky above 0.
// Simulation textures cover a little more: x -.1..1.1, y -.35..1.05.
export const SHADERS = {};
SHADERS.vert = `#version 300 es
in vec2 a; out vec2 uv;
void main(){ uv = a*.5+.5; gl_Position = vec4(a,0.,1.); }`;

const HEAD = `#version 300 es
precision highp float; precision highp sampler2D;
in vec2 uv; out vec4 o;
const float ASPECT = 1.2*1672./941./1.4;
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
  float ring = wave>0. ? 1.15*smoothstep(0.,.12,wave-length((uv-waveAt)*k)) * step(wave,.79) : 0.;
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
    if(r2<.5*power) s.xy = head+vec2(cos(r1*6.283)/ASPECT,sin(r1*6.283))*.016*r3;
    else s.xy = vec2(r1, .2+.78*h(uv*3.1+fract(time*.9)));
  }
  vec2 drift = vec2(sin(s.y*31.+time*.7+s.w*6.),cos(s.x*27.+time*.5+s.w*9.)-.7)*.005;
  s.xy += dt*(texture(vel,s.xy).xy*.8+drift)/vec2(ASPECT,1.);
  o = s;
}`;

SHADERS.pointVert = `#version 300 es
precision highp float; precision highp sampler2D;
uniform sampler2D src, awake; uniform vec2 centre, view; uniform float size, time;
out float glow;
void main(){
  ivec2 n = textureSize(src,0);
  vec4 s = texelFetch(src, ivec2(gl_VertexID%n.x, gl_VertexID/n.x), 0);
  vec2 q = (s.xy*vec2(1.2,1.4)-vec2(.1,.35)-centre)/view;
  gl_Position = vec4(q.x*2.,-q.y*2.,0.,1.);
  gl_PointSize = size*(1.6+3.4*s.w*s.w);
  float t = smoothstep(0.,.25,s.z)*smoothstep(1.,.7,s.z);
  glow = t*(.55+.45*sin(time*(1.5+3.*s.w)+s.w*40.))*smoothstep(.1,.9,texture(awake,s.xy).x)*(.25+.75*s.w);
}`;
SHADERS.pointFrag = `#version 300 es
precision highp float; in float glow; out vec4 o;
void main(){ float d = length(gl_PointCoord-.5)*2.; float g = exp(-d*d*5.)*step(d,1.);
  o = vec4(vec3(1.,.78,.42)*g*glow*1.1,0.); }`;

// Paper lanterns let go from the workshop. a: xy world position, z size, w opacity; b: brightness, seed.
SHADERS.lanternVert = `#version 300 es
precision highp float;
in vec4 a; in vec2 b; uniform vec2 centre, view; uniform float size; out float glow, seed, bright;
void main(){
  vec2 q = (a.xy-centre)/view;
  gl_Position = vec4(q.x*2.,-q.y*2.,0.,1.); gl_PointSize = size*a.z; glow = a.w; bright = b.x; seed = b.y;
}`;
SHADERS.lanternFrag = `#version 300 es
precision highp float; in float glow, seed, bright; uniform float time; out vec4 o;
void main(){
  vec2 p = (gl_PointCoord-.5)*vec2(4.4,4.4); // the body spans about -1..1
  float tilt = .10*sin(time*.9+seed*20.); p = mat2(cos(tilt),-sin(tilt),sin(tilt),cos(tilt))*p;
  float halfW = mix(.72,.46,smoothstep(-.7,1.,p.y))*sqrt(clamp((p.y+1.05)*2.6,0.,1.));
  float body = smoothstep(.06,-.04,abs(p.x)-halfW)*smoothstep(1.02,.94,p.y);
  float flame = exp(-dot((p-vec2(0.,.62))*vec2(1.3,1.),(p-vec2(0.,.62))*vec2(1.3,1.))*1.5);
  float ribs = 1.-.16*smoothstep(.86,1.,abs(sin(p.x/max(halfW,.1)*4.7)));
  vec3 c = mix(vec3(.62,.20,.07),vec3(1.7,1.05,.45),flame)*ribs*(.9+.1*sin(time*8.+seed*50.));
  float halo = exp(-dot(p,p)*.9)*.20*smoothstep(2.2,1.2,length(p));
  o = vec4((c*body+vec3(1.,.55,.22)*halo*bright)*bright*glow, body*glow);
}`;

// The picture is drawn in two parts. Everything soft (aurora, reflections, beams, mist)
// is worked out on a small canvas; the drawing, the stars and the light are laid over
// it at full sharpness. Each pixel only pays for what can be seen there.
const VIEW = `#version 300 es
precision highp float; precision highp sampler2D;
in vec2 uv;
const float ASPECT = 1672./941.;
uniform sampler2D back, front, maps, dye, awake, noise, cloudy;
uniform vec2 centre, view, tilt, head, texel; uniform float time, power, aurora, veil;
uniform vec4 isles; // how awake: observatory, signal, workshop, greenhouse
uniform vec4 focus; // the chosen place: xy, strength, size
uniform vec4 marks[4]; // the named stars: xy, brightness
uniform vec4 rings[4]; // light rings: xy, radius, strength
const vec2 K = vec2(ASPECT,1.);
vec2 S(vec2 p){ return (p+vec2(.1,.35))/vec2(1.2,1.4); }
float lum(vec3 c){ return dot(c,vec3(.3,.59,.11)); }
float N(vec2 p){ return texture(noise,p).x; }
float fbm(vec2 p){ return texture(cloudy,p).x; }
float awakeAt(vec2 p, float l){ return textureLod(awake,S(p),l).x; }
float dyeAt(vec2 p, float l){ return textureLod(dye,S(p),l).x; }
// The picture stops at its edges; past them it folds back, hidden by mist.
vec2 fold(vec2 p){ return vec2(abs(p.x)>1.?2.-p.x:abs(p.x), clamp(p.y,.003,.997)); }
vec2 ripple(vec2 pb, float depth){
  vec2 rp = vec2(pb.x*ASPECT,pb.y)*vec2(2.6,17.)/(.35+depth);
  return vec2(textureLod(noise,rp*.18+vec2(time*.006,time*.011),0.).x,textureLod(noise,rp*.31-vec2(time*.008,-time*.013),0.).x)-.5;
}
float openSea(vec2 pb, vec3 b){ return smoothstep(.175,.2,pb.y)*smoothstep(.02,.16,b.b-b.r)*smoothstep(.34,.16,lum(b)); }
`;

// Layered noise, worked out once and kept.
SHADERS.cloudy = `#version 300 es
precision highp float; in vec2 uv; out vec4 o; uniform sampler2D noise;
float N(vec2 p){ return textureLod(noise,p,0.).x; }
void main(){ o = vec4(N(uv)*.55+N(uv*2.+.37)*.28+N(uv*4.+.71)*.17,0.,0.,1.); }`;

SHADERS.soft = VIEW + `
layout(location=0) out vec4 light; // rgb light behind the mist, a how awake the place is
layout(location=1) out vec4 air;   // mist behind, mist in front, its shading, warm glow
// Curtains of light: a wavering lower hem, long rays above it.
vec3 curtains(vec2 p){
  vec3 sum = vec3(0.);
  for(int i=0;i<3;i++){
    float f = float(i), x = p.x*ASPECT;
    float hem = .075-f*.075 + .11*(N(vec2(x*.10+f*.31+time*.0035,.2+f*.27))-.5)*2. + .018*sin(x*7.+time*.35+f*2.);
    float up = hem-p.y; // height above the hem
    float fold1 = N(vec2(x*.42+up*.10+f*.5-time*.008,.5+f*.2)), rays = N(vec2(x*2.6+fold1*.5+time*.014,.1+f*.3));
    float body = smoothstep(-.045,.035,up)*exp(-max(up,0.)*(7.5-f))*(.25+1.5*smoothstep(.35,.75,fold1))*(.45+1.1*rays*rays);
    vec3 tint = mix(vec3(.10,.95,.58),vec3(.42,.24,.95),smoothstep(.02,.26,up));
    tint = mix(tint,vec3(.95,.28,.62),smoothstep(.2,.42,up)*.6);
    sum += tint*body*(1.-f*.22);
  }
  return sum;
}
void main(){
  vec2 p = centre+(vec2(uv.x,1.-uv.y)-.5)*view, pb = p+tilt*.35;
  float depth = clamp((pb.y-.17)/.83,0.,1.), above = smoothstep(.05,-.04,pb.y);
  vec3 b0 = texture(back,fold(pb)).rgb;
  float open = openSea(pb,b0), skyMask = smoothstep(.165,.06,pb.y)*mix(smoothstep(.3,.16,lum(b0)),1.,above);
  vec2 r = ripple(pb,depth);
  float r3 = N(vec2(pb.x*ASPECT,pb.y)*vec2(2.34,18.7)/(.35+depth)+vec2(-time*.02,time*.03))-.5;
  float glint = smoothstep(.0,.22,r.x+r.y+.05);
  float glow = 1.-exp(-dyeAt(p,5.)*.6-dyeAt(p,3.)*.25);
  vec3 c = vec3(0.);

  // Aurora in the sky, or its reflection in the sea
  float flip = step(.176,pb.y);
  if(pb.y<.176 || open>.003){
    vec2 pa = mix(pb,vec2(pb.x+(r.x+r.y)*.05,.176-(pb.y-.176)*.75+(r.y+r3)*.11),flip);
    vec3 au = curtains(pa)*aurora;
    c += mix(au*(.25+.75*skyMask)*.95, au*open*(.22+.75*glint)*exp(-depth), flip);
  }
  // Light on the water: what hangs above it, smeared downwards and broken by ripples
  if(open>.003){
    float mir = 0.;
    for(int i=0;i<6;i++){
      float f = float(i)/5.;
      vec2 q = pb-vec2((r.x+r.y+r3*.5)*.05*(.4+f),.035+f*.17);
      mir += (textureLod(maps,q,3.5).r*smoothstep(.05,.2,awakeAt(q,1.))*1.1+min(1.5,dyeAt(q,3.))*.7)*(1.-f*.75);
    }
    c += open*vec3(1.,.60,.27)*mir*.19*(.25+1.6*glint);
    float moon = exp(-pow((pb.x-.895+(r.x+r.y)*.05)/.022,2.))*smoothstep(.18,.3,pb.y)*smoothstep(.62,.25,pb.y);
    c += open*moon*glint*vec3(.34,.36,.46);
  }
  // Observatory: a beam from the open dome
  if(isles.x>.01){
    vec2 a = vec2(.262,.105)*K, dir = normalize(vec2(.20+.10*sin(time*.13),-1.)), v = p*K-a;
    float along = dot(v,dir), across = dot(v,vec2(-dir.y,dir.x)), w = .012+along*.085;
    float dust = .55+.9*N(vec2(across*1.7+time*.01,along*.8-time*.03));
    c += vec3(.62,.80,1.)*smoothstep(0.,.03,along)*exp(-across*across/(w*w))*exp(-along*2.3)*dust*isles.x*.62;
  }
  // Signal station: rings leaving the dish
  if(isles.y>.01){
    vec2 v = (p-vec2(.746,.112))*K; float d = length(v), an = dot(v/max(d,1e-4),normalize(vec2(.75,-.66)));
    float w = fract(d*7.5-time*.42), ring = exp(-pow((w-.5)*9.,2.));
    c += vec3(.35,.85,1.)*ring*smoothstep(.45,.95,an)*exp(-d*3.4)*smoothstep(.015,.05,d)*isles.y*.62;
  }
  light = vec4(c,awakeAt(pb,2.));

  // Mist behind the islands
  vec2 fp = p*K;
  float w = fbm(fp*.28+vec2(time*.0045,time*.001)), w2 = fbm(fp*.5+w*.35-vec2(time*.007,0.));
  float side = smoothstep(.02,-.08,p.x)+smoothstep(.98,1.08,p.x);
  float mist = max(smoothstep(.47,.78,w2)*smoothstep(.12,.55,p.y)*.62, side*smoothstep(.1,.3,p.y)*(.35+.5*w));
  // Mist in front, thicker low down; the opening flight comes down through it
  vec2 np = (p-tilt*1.5)*K;
  float v = fbm(np*.36+vec2(-time*.008,time*.002)+3.7); vec2 at = np*.62+v*.4+vec2(time*.009,0.);
  float v2 = fbm(at), puff = fbm(at+vec2(.03,.075)); // the same mist a step towards the moon
  float near = smoothstep(.46,.82,v2)*(smoothstep(.55,1.02,p.y)*.85+.10*smoothstep(-.05,.2,p.y));
  near = max(near,smoothstep(1.15-veil*1.35,1.5-veil*1.35,v2+.35));
  air = vec4(mist,clamp(near,0.,1.),(1.+clamp((v2-puff)*1.3,-.3,.45))*(.72+.55*v2),glow);
}`;

SHADERS.scene = VIEW + `
uniform sampler2D softLight, softAir; out vec4 o;
float hash(vec2 p){ p=fract(p*vec2(123.34,345.45)); p+=dot(p,p+34.345); return fract(p.x*p.y); }
vec3 stars(vec2 p, float cells, float rare){
  vec2 g = p*K*cells, id = floor(g); float h = hash(id);
  vec2 off = vec2(hash(id+3.1),hash(id+7.7))*.7+.15;
  float r = length(fract(g)-off), tw = .6+.4*sin(time*(.8+3.*hash(id+1.))+h*90.);
  float big = smoothstep(rare,1.,h);
  return step(rare,h)*(exp(-r*r*(420.-250.*big))*(.5+2.2*big)+exp(-r*r*40.)*big*.10)*tw*mix(vec3(.65,.78,1.),vec3(1.,.86,.68),hash(id+5.));
}
float seg(vec2 p, vec2 a, vec2 b, float grow){ vec2 d=b-a; float t=clamp(dot(p-a,d)/dot(d,d),0.,grow); return length(p-a-d*t); }
vec3 haze(float glow, float y, vec3 sky){
  vec3 night = mix(vec3(.12,.16,.33),vec3(.31,.24,.39),smoothstep(.45,1.,y));
  return night + vec3(1.,.62,.30)*glow*.95 + sky*.16;
}
void main(){
  vec2 p = centre+(vec2(uv.x,1.-uv.y)-.5)*view;
  vec2 pb = p+tilt*.35, pf = p-tilt+vec2(0.,sin(time*.55)*.0022);
  vec4 light = texture(softLight,uv), air = texture(softAir,uv);
  float glow = air.w; vec3 skyglow = aurora*vec3(.12,.62,.50), c = vec3(0.);

  float inside = step(0.,pf.x)*step(pf.x,1.)*step(0.,pf.y)*step(pf.y,1.);
  float away = focus.z*smoothstep(1.,1.4,length((pf-focus.xy-vec2(0.,.055)*focus.w)/(vec2(.20,.195)*focus.w)));
  vec4 f = texture(front,pf,-.7+away*2.6)*vec4(1.,1.,1.,inside), m = texture(maps,pf)*inside;
  // The water map is coarse; the detailed picture says where each strand runs.
  float strand = clamp((f.b-f.r-.16)/.30,0.,1.)*clamp((f.g-.30)/.40,0.,1.);
  m.g = mix(m.g,smoothstep(.02,.3,m.g)*strand,f.a);
  float pulse = 0.;
  if(m.g>.004){
    float fineness = max(0.,log2(1792.*texel.x));
    float s1 = textureLod(noise,vec2(m.b*3.4-time*.17,pf.x*3.1+pf.y*2.3),fineness).x, s2 = textureLod(noise,vec2(m.b*8.-time*.36,.4+pf.x*7.),fineness).x;
    pulse = smoothstep(.42,.8,s1*.6+s2*.55)*(1.+isles.y*.9);
  }

  if(f.a<.996){
    // Sky and sea
    float depth = clamp((pb.y-.17)/.83,0.,1.), above = smoothstep(.05,-.04,pb.y);
    float sharp = log2(float(textureSize(back,0).x)*texel.x)-.7;
    vec2 q0 = fold(pb);
    vec3 b0 = textureLod(back,q0,sharp).rgb; c = b0;
    if(pb.y>.175){
      vec2 r = ripple(pb,depth);
      c = textureLod(back,fold(pb+openSea(pb,b0)*vec2(r.x+r.y,(r.x-r.y)*.4)*.006*(.3+depth)),sharp).rgb;
    }
    if(above>0.){
      vec3 high = mix(vec3(.055,.085,.20),vec3(.018,.030,.095),smoothstep(0.,-.32,pb.y));
      c = mix(c,mix(textureLod(back,vec2(q0.x,.01),6.).rgb,high,smoothstep(.03,-.12,pb.y)),above);
    }
    c *= mix(mix(vec3(.62,.72,.92),vec3(1.12,1.05,1.05),smoothstep(.1,1.,light.a)),vec3(1.),above);
    c += c*vec3(1.6,1.,.55)*glow*1.5+light.rgb;
    if(pb.y<.165){
      // Stars, with a faint river of them across the open sky
      float skyMask = smoothstep(.165,.06,pb.y)*mix(smoothstep(.3,.16,lum(b0)),1.,above);
      float d0 = (pb.y+.20)-(pb.x-.35)*.34;
      float milky = exp(-d0*d0*70.)*smoothstep(.25,.75,textureLod(cloudy,pb*K*.55+.2,0.).x);
      c += skyMask*(stars(pb,46.,.90)+stars(pb+.37,95.,.90-.22*milky)*.65+vec3(.13,.15,.27)*milky*.75);
      // The observatory's constellation, drawn star by star
      if(isles.x>.01 && pb.x<.34 && pb.y<0.){
        vec2 k = pb*K; float grow = isles.x*8.5, line = 0., dots = 0.;
        vec2 st[8]; st[0]=vec2(.06,-.10); st[1]=vec2(.13,-.165); st[2]=vec2(.205,-.125); st[3]=vec2(.265,-.20);
        st[4]=vec2(.245,-.055); st[5]=vec2(.165,-.035); st[6]=vec2(.205,-.125); st[7]=vec2(.308,-.150);
        for(int i=0;i<7;i++){
          vec2 A = st[i]*K, B = st[i+1]*K; if(i==6) A = st[3]*K;
          float g = clamp(grow-float(i),0.,1.);
          if(g>0.){ float dl = seg(k,A,B,g); line = max(line,exp(-dl*dl*900000.*.55)); }
          float ds = length(k-st[i]*K); dots += g*(exp(-ds*ds*60000.)*1.6+exp(-ds*ds*3500.)*.20);
        }
        float de = length(k-st[7]*K); dots += clamp(grow-7.,0.,1.)*(exp(-de*de*60000.)*1.6+exp(-de*de*3500.)*.20);
        c += (vec3(.55,.75,1.)*line*.42+vec3(.85,.93,1.)*dots)*smoothstep(0.,.25,isles.x);
      }
      for(int i=0;i<4;i++) if(marks[i].z>.01){
        vec2 d = (pb-marks[i].xy)*K; float r = dot(d,d), tw = .85+.15*sin(time*1.7);
        vec2 arm = exp(-abs(d)*46.)*exp(-d.yx*d.yx*260000.);
        c += vec3(.80,.90,1.)*(exp(-r*26000.)*2.6+(arm.x+arm.y)*.9*tw+exp(-r*900.)*.22)*marks[i].z;
      }
    }
    c = mix(c,haze(glow,p.y,skyglow),air.x);
    c *= 1.-.30*focus.z*smoothstep(.12,.32,p.y); // the sea steps back too
  }

  if(f.a>.004){
    float a = awakeAt(pf,0.), sharp = log2(float(textureSize(front,0).x)*texel.x)+away*2.6;
    float grain = textureLod(cloudy,pf*K*1.5,max(0.,log2(2730.*texel.x))).x, edge = (grain-.28)*1.15;
    float lit = smoothstep(edge,edge+.32,a), rim = lit*(1.-lit)*4.*smoothstep(.3,.75,a);
    float l = lum(f.rgb);
    vec3 asleep = mix(vec3(l),f.rgb,.38)*vec3(.24,.33,.55);
    vec3 up = f.rgb*mix(vec3(.80,.86,1.),vec3(1.14,1.06,.98),smoothstep(.35,1.,a));
    vec3 isl = mix(asleep,up,lit)+f.rgb*vec3(1.,.66,.32)*rim*.55;
    // Sky light on upward edges
    vec2 e = max(texel*1.2,vec2(.7/1672.,.7/941.)), slope = vec2(0.);
    slope.y = lum(textureLod(front,pf+vec2(0.,e.y),sharp).rgb)-lum(textureLod(front,pf-vec2(0.,e.y),sharp).rgb);
    float crest = clamp(f.a-textureLod(front,pf-vec2(0.,.0035),sharp).a,0.,1.)+clamp(slope.y*1.5,0.,.5);
    isl += crest*(vec3(.10,.15,.28)+skyglow*1.1)*(.35+l);
    // The moving light, shading the relief of the drawing
    vec2 toL = (head-pf)*K; float d = length(toL);
    if(d<.6){
      slope.x = lum(textureLod(front,pf+vec2(e.x,0.),sharp).rgb)-lum(textureLod(front,pf-vec2(e.x,0.),sharp).rgb);
      float diff = clamp(.62-dot(slope,toL/(d+.02))*2.6,0.,1.8);
      isl += (f.rgb*.9+.03)*vec3(1.,.72,.42)*power*diff*(.62*exp(-d*d/.012)+.26*exp(-d*d/.07))*(1.25-l*.8);
    }
    isl += f.rgb*vec3(1.,.70,.38)*glow*.9;
    // Lanterns
    float flick = .86+.14*sin(time*6.+floor(pf.x*22.)*2.4)*sin(time*3.7+floor(pf.y*16.)*4.1);
    isl += vec3(1.,.55,.2)*m.r*(.10+.20*lit)*(1.15-l)*smoothstep(.05,.16,a)*flick;
    // Greenhouse: leaves everywhere answer in waves of cold light
    if(isles.w>.01){
      float r = length((pf-vec2(.785,.63))*K);
      float leaf = smoothstep(-.02,.10,f.g-f.r)*smoothstep(.07,.32,f.g)*(1.-m.g);
      float plant = max(leaf,smoothstep(.03,.12,f.g-f.b)*smoothstep(.02,-.10,f.r-f.g-.07)*exp(-r*r*60.));
      float reach = smoothstep(isles.w*1.5,isles.w*1.5-.35,r), beat = pow(.5+.5*sin(r*16.-time*1.7+grain*5.),3.);
      isl += vec3(.08,.95,.70)*plant*(.25+l*1.7)*reach*(.22+1.25*beat)*exp(-r*1.5)*isles.w*1.25;
    }
    // Flowing water
    isl += m.g*vec3(.30,.72,1.)*(.08+.85*pulse)*(.45+.6*lit);
    isl = mix(isl,mix(vec3(lum(isl)),isl,.5)*vec3(.24,.34,.58)+vec3(.020,.050,.135),away); // distance turns it blue
    c = mix(c,isl,f.a);
  }
  c += (1.-f.a)*m.g*vec3(.30,.72,1.)*pulse*.5*(1.-away*.7);

  // Rings of light from the landing and from clicks
  for(int i=0;i<4;i++) if(rings[i].w>.003){
    float r = length((p-rings[i].xy)*K)-rings[i].z;
    float band = exp(-r*r*2600.)+.45*exp(-r*r*160.)*step(r,0.);
    c += (vec3(1.,.72,.40)*(.10+c*1.5))*band*rings[i].w;
  }

  c = mix(c,haze(glow*1.15,p.y,skyglow)*air.z,air.y);

  // The light itself: silk trail and core
  float body = dyeAt(p,0.), fine = max(0.,body-dyeAt(p,2.));
  c += vec3(1.,.63,.26)*(1.-exp(-body*1.5))*.62 + vec3(1.,.86,.60)*(min(1.6,body*body*.45)+min(1.,fine*2.6));
  float hd = length((p-head)*K);
  c += power*(vec3(1.,.90,.70)*exp(-hd*hd/.00005)*2.2+vec3(1.,.62,.28)*(.0010/(hd*hd+.0022))*.45);
  o = vec4(max(c,0.),1.);
}`;

const POST = `#version 300 es
precision highp float; precision highp sampler2D;
in vec2 uv; out vec4 o; uniform sampler2D src; uniform vec2 px;
`;
// Bloom: keep what is brighter than its surroundings should be, shrink, then widen back up.
SHADERS.bright = POST + `void main(){
  vec3 c = vec3(0.);
  for(int y=0;y<2;y++) for(int x=0;x<2;x++){ vec3 t = texture(src,uv+(vec2(x,y)-.5)*px*2.).rgb; c += t/(1.+max(t.r,max(t.g,t.b))); }
  c *= .25; c /= max(1.-max(c.r,max(c.g,c.b)),.12);
  float l = max(c.r,max(c.g,c.b)); o = vec4(c*smoothstep(.95,2.2,l),1.); }`;
SHADERS.down = POST + `void main(){
  o = vec4((texture(src,uv).rgb*4.+texture(src,uv-px).rgb+texture(src,uv+px).rgb
    +texture(src,uv+vec2(px.x,-px.y)).rgb+texture(src,uv+vec2(-px.x,px.y)).rgb)/8.,1.); }`;
SHADERS.up = POST + `void main(){
  o = vec4((texture(src,uv+vec2(-px.x*2.,0.)).rgb+texture(src,uv+vec2(px.x*2.,0.)).rgb+texture(src,uv+vec2(0.,px.y*2.)).rgb+texture(src,uv-vec2(0.,px.y*2.)).rgb
    +2.*(texture(src,uv+px).rgb+texture(src,uv-px).rgb+texture(src,uv+vec2(px.x,-px.y)).rgb+texture(src,uv+vec2(-px.x,px.y)).rgb))/12.,1.); }`;
// The finished picture. Beside the text it is a painting on paper: its sky runs out like
// watercolour on every side, while the islands stay whole. Thinned paint keeps its hue,
// where mixing in white would turn it grey.
SHADERS.grade = POST + `uniform sampler2D bloom, noise, front; uniform float time, reach, plaza, vignette;
uniform vec2 centre, view, tilt, window; // the camera, and the window's size
uniform vec4 frame, focus; // the painting's middle, and half its size in window heights; the chosen place
const vec3 PAPER = vec3(251.,248.,241.)/255.; // --paper in home.css
float hash(vec2 p){ p=fract(p*vec2(123.34,345.45)); p+=dot(p,p+34.345); return fract(p.x*p.y); }
float painted(vec2 q){ // how much paint there is, from 0 to 1
  vec2 at = q*vec2(window.x/window.y,1.)*900., d = abs(q-frame.xy)*vec2(window.x/window.y,1.)-frame.zw+.26;
  float mid = textureLod(noise,at/800.+.4,0.).x-.5, fine = textureLod(noise,at/260.,0.).x-.5;
  float rim = length(max(d,0.))+min(max(d.x,d.y),0.)-.26+(textureLod(noise,at/2300.+.13,0.).x-.5)*.13+mid*.056+fine*.016;
  float sky = 1.-smoothstep(-.17,0.,rim), end = q.x+mid*.05+fine*.03, soft = .05+.16*vignette;
  if(sky>=1. || end>reach+soft) return sky;
  vec2 pf = centre+(q-.5)*view-tilt+vec2(0.,sin(time*.55)*.0022);
  if(any(notEqual(clamp(pf,0.,1.),pf))) return sky;
  float isle = smoothstep(.35,.9,textureLod(front,pf,max(0.,log2(float(textureSize(front,0).x)*view.x*px.x))).a);
  isle *= 1.-focus.z*smoothstep(1.,1.4,length((pf-focus.xy-vec2(0.,.055)*focus.w)/(vec2(.20,.195)*focus.w)));
  // Beside the about text the picture ends with the plaza; the paths beyond it fade.
  float kept = max(1.-smoothstep(.50,.55,pf.x+mid*.04),1.-smoothstep(.75,1.2,length((pf-vec2(.522,.462))/vec2(.085,.115))+mid*.5));
  return max(sky,isle*(1.-smoothstep(reach,reach+soft,end))*smoothstep(0.,.05,end)*(1.-smoothstep(.9,.985,q.y+mid*.05+fine*.03))*mix(1.,kept,plaza));
}
void main(){
  float left = frame.z>0. ? painted(vec2(uv.x,1.-uv.y)) : 1.;
  if(left<.005){ o = vec4(PAPER,1.); return; }
  vec3 c = texture(src,uv).rgb;
  vec3 near = (texture(src,uv+vec2(px.x,0.)).rgb+texture(src,uv-vec2(px.x,0.)).rgb+texture(src,uv+vec2(0.,px.y)).rgb+texture(src,uv-vec2(0.,px.y)).rgb)*.25;
  c = max(c+clamp(c-near,-.10,.10)*.8,0.);
  if(left<.7){ // wet paint runs
    vec3 wet = vec3(0.); float far = 12.*(1.-left);
    for(int i=0;i<16;i++){ float r = sqrt((float(i)+.5)/16.), a = float(i)*2.39996; wet += min(textureLod(src,uv+vec2(cos(a),sin(a))*r*far/window,0.).rgb,1.6); }
    c = mix(c,wet/16.,smoothstep(.7,.3,left));
  }
  c += texture(bloom,uv).rgb*.18;
  vec3 raw = c; float top = max(c.r,max(c.g,c.b)); // roll highlights off by brightness, so lamps keep their colour
  c *= mix(1.32,(1.-exp(-top*1.32))/max(top,1e-4),smoothstep(0.,.55,top));
  c = mix(c,1.-exp(-raw*1.32),.72);
  c = mix(c,c*c*(3.-2.*c),.34);
  c = mix(vec3(dot(c,vec3(.3,.59,.11))),c,1.06);
  float v = length((uv-.5)*vec2(1.,.92)); c *= 1.-.36*smoothstep(.38,.8,v)*vignette;
  if(left<1.){
    vec2 at = uv*window;
    float grain = textureLod(noise,at/90.,0.).x+textureLod(noise,at/53.+.3,0.).x-1.;
    left = min(1.,left*(1.+.26*grain*smoothstep(1.,.4,left)*smoothstep(0.,.05,left)));
    float thin = 1.-left;
    vec3 paint = mix(vec3(dot(c,vec3(.3,.59,.11))),c,1.+.45*thin);
    paint = clamp(mix(paint,vec3(.13,.24,.50),.30*thin),.02,1.2);
    c = mix(PAPER*pow(paint,vec3(left)),c,smoothstep(.72,1.,left));
  }
  o = vec4(c+(hash(gl_FragCoord.xy+fract(time))-.5)*.012*min(1.,left*4.),1.);
}`;
