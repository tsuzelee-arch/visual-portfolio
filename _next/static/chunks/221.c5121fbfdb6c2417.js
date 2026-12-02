"use strict";(self.webpackChunk_N_E=self.webpackChunk_N_E||[]).push([[221],{4221:(e,t,a)=>{a.r(t),a.d(t,{backdrop:()=>h,register:()=>ec});var o=a(5269),n=a(9625),r=a(7209),i=a(8760);let l=Math.PI/180,u=`
uniform vec2 uQuad;
varying vec2 vPx;
void main() {
  vPx = position.xy * uQuad;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}`,s=`
uniform vec3 uFade;
uniform vec3 uFadeY; // the fan row's top and bottom fade too (07-FAN-PLAN.md): top, bottom (device px, y up), width
uniform float uAlpha;
float edge(float d, float s) { return s < 0.5 ? clamp(d + 0.5, 0.0, 1.0) : smoothstep(-1.5 * s, 1.5 * s, d); }
float fade() {
  float f = 1.0;
  if (uFade.z > 0.0) {
    float x = gl_FragCoord.x;
    f = clamp((x - uFade.x) / uFade.z, 0.0, 1.0) * clamp((uFade.y - x) / uFade.z, 0.0, 1.0);
  }
  if (uFadeY.z > 0.0) {
    float y = gl_FragCoord.y;
    f *= clamp((uFadeY.x - y) / uFadeY.z, 0.0, 1.0) * clamp((y - uFadeY.y) / uFadeY.z, 0.0, 1.0);
  }
  return f;
}`,d=`
uniform sampler2D uMap;
uniform float uHasMap;
uniform vec3 uColor;
uniform vec2 uSize;
uniform vec2 uTex;
uniform float uBlur;
uniform float uB;
uniform vec2 uLit; // the front card's light (0–1), side dimming on (1) or off (0)
uniform vec2 uSheen; // the sweep band: (centre, strength), centre 0 top left to 1 bottom right
varying vec2 vPx;
${s}
void main() {
  vec2 uv = clamp(vPx / uSize + 0.5, 0.0, 1.0);
  vec3 c = uColor;
  if (uHasMap > 0.5) {
    // The mipmap level a blur of uBlur px needs, never sharper than the screen allows.
    vec2 t = uv * uTex;
    float screen = log2(max(max(length(dFdx(t)), length(dFdy(t))), 1e-4));
    float lod = max(screen, log2(max(1.0, 2.5 * uBlur * uTex.x / uSize.x)));
    vec2 r = exp2(lod) * 0.5 / uTex;
    c = textureLod(uMap, uv, lod).rgb * 0.4
      + (textureLod(uMap, uv + vec2(r.x, r.y), lod).rgb + textureLod(uMap, uv + vec2(-r.x, r.y), lod).rgb
      + textureLod(uMap, uv + vec2(r.x, -r.y), lod).rgb + textureLod(uMap, uv - r, lod).rgb) * 0.15;
  }
  // Light (03-NEXT-PLAN.md item 4): the side works x0.65 in the ring. The sheen (08-MIRROR-PLAN.md) is one
  // soft diagonal band (a Gaussian, no edge) that sweeps over the card the mouse has just come onto.
  c *= 1.0 - 0.35 * uLit.y * (1.0 - uLit.x);
  float s = (uv.x + 1.0 - uv.y) * 0.5; // 0 top left, 1 bottom right
  c += (1.0 - c) * uSheen.y * exp(-pow((s - uSheen.x) / 0.1, 2.0));
  // The homepage cards' box-shadow (Hero.tsx): a 3px edge stepped down to the lower right
  // (rgb 37, 34, 31) and a 1px hairline of white at 8% all round. uB is the depth opacity.
  vec2 q = vec2(vPx.x, -vPx.y); // CSS px from the centre, y down
  vec2 h = uSize * 0.5;
  float a = 1.0;
  if (abs(q.x) > h.x || abs(q.y) > h.y) {
    float k = 0.0;
    for (int i = 1; i <= 3; i++) {
      vec2 o = q - float(i);
      if (k == 0.0 && abs(o.x) <= h.x && abs(o.y) <= h.y) k = float(i);
    }
    if (k > 0.0) c = vec3(40.0 - 3.0 * k) / 255.0;
    else if (abs(q.x) <= h.x + 1.0 && abs(q.y) <= h.y + 1.0) { c = vec3(1.0); a = 0.08; }
    else a = 0.0;
  }
  // Neon edge (user, 2026-12-02), the floor rings' neon shape applied to the card's outline, in
  // black (user: no accent, then dimmed, then black): a core on the edge, a tight glow and a wide faint halo, on
  // both sides of the edge, all decaying smoothly and gone well inside the quad's margin (never cut).
  vec2 e = abs(q) - h;
  float x = abs(length(max(e, 0.0)) + min(max(e.x, e.y), 0.0));
  float tail = 1.0 - smoothstep(14.0, 20.0, x);
  float core = 1.0 - smoothstep(0.0, 1.5, x);
  float glow = 0.25 * exp(-x / 2.5) * tail;
  float halo = 0.07 * exp(-x / 7.0) * tail;
  // Black (user, 2026-12-02): the same soft shape as a dark edge instead of a light.
  float l = core * 0.45 + glow + halo;
  float o = min(1.0, a + l * (1.0 - a));
  if (o > 0.0) c = c * a * (1.0 - l) / o;
  gl_FragColor = vec4(c, o * uB * uAlpha * fade());
}`,c=`
uniform vec2 uSize;
uniform float uB;
varying vec2 vPx;
${s}
void main() {
  float s = 18.0;
  float a = edge(uSize.x * 0.5 - abs(vPx.x), s) * edge(uSize.y * 0.5 - abs(vPx.y), s);
  gl_FragColor = vec4(0.0, 0.0, 0.0, 0.85 * a * uB * uAlpha * fade());
}`,f=`
uniform vec2 uQuad;
uniform float uOpacity;
varying vec2 vPx;
${s}
void main() {
  float r = length(vPx / (uQuad * 0.5));
  gl_FragColor = vec4(0.0, 0.0, 0.0, 0.55 * clamp(1.0 - r, 0.0, 1.0) * uOpacity * uAlpha * fade());
}`,m=`
uniform sampler2D uMap;
uniform float uHasMap;
uniform vec3 uColor;
uniform vec2 uQuad;
uniform float uOpacity;
varying vec2 vPx;
${s}
void main() {
  float t = clamp(0.5 - vPx.y / uQuad.y, 0.0, 1.0); // 0 at the top, 1 at the bottom
  vec2 uv = vec2(vPx.x / uQuad.x + 0.5, t * 0.25);
  // Blurred (a coarse mip level) with its sides and top feathered out, so no hard edge shows.
  vec3 c = uHasMap > 0.5 ? textureLod(uMap, uv, 3.0).rgb : uColor;
  float sx = vPx.x / uQuad.x + 0.5; // 0–1 across
  float feather = smoothstep(0.0, 0.12, sx) * smoothstep(0.0, 0.12, 1.0 - sx) * smoothstep(0.0, 0.18, t);
  gl_FragColor = vec4(c, 0.2 * (1.0 - t) * (1.0 - t) * feather * uOpacity * uAlpha * fade());
}`,h={particles:1,rings:1,turn:0,mouse:[-1e5,-1e5]},p=[],g=!1,v=[-1e5,-1e5],x=`
attribute vec2 aLook; // brightness, kind (0 dot, 1 square)
uniform vec2 uView;
uniform float uScroll;
uniform float uRatio;
uniform float uAmount;
varying float vA;
varying float vKind;
void main() {
  float span = uView.y + 64.0;
  float y = mod(position.y * span - uScroll * 0.5, span) - 32.0;
  float x = position.x * uView.x;
  vA = aLook.x * uAmount;
  vKind = aLook.y;
  gl_PointSize = max(1.0, position.z * uRatio);
  gl_Position = vec4(x / uView.x * 2.0 - 1.0, 1.0 - y / uView.y * 2.0, 0.0, 1.0);
}`,y=`
varying float vA;
varying float vKind;
void main() {
  float a = vA;
  if (vKind < 0.5) a *= 1.0 - smoothstep(0.35, 0.5, length(gl_PointCoord - 0.5));
  gl_FragColor = vec4(0.92, 0.92, 0.95, a);
}`,w=`
uniform vec2 uView;
uniform float uScroll;
uniform float uRatio;
uniform float uAmount;
uniform vec2 uMouse;
uniform vec3 uTrail[16];
float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float lit(vec2 p, vec2 at, float k) { return (1.0 - smoothstep(0.0, 90.0, distance(p, at))) * k; }
void main() {
  vec2 at = vec2(gl_FragCoord.x, uView.y * uRatio - gl_FragCoord.y) / uRatio;
  vec2 cell = vec2(at.x, at.y + uScroll * 0.5) / 16.0;
  vec2 id = floor(cell);
  vec2 q = (fract(cell) - 0.5) * 16.0;
  float edge = length(q) - 5.2;
  if (edge > 0.4) discard;
  vec2 centre = (id + 0.5) * 16.0 - vec2(0.0, uScroll * 0.5);
  float near = lit(centre, uMouse, 1.0);
  for (int i = 0; i < 16; i++) near = max(near, lit(centre, uTrail[i].xy, 1.0 - uTrail[i].z));
  if (near <= 0.0) discard;
  float k = near * near * 0.2 * hash(id) * (1.0 - smoothstep(-0.3, 0.3, edge)) * uAmount; // 0-20% strength, no hard edge
  gl_FragColor = vec4(vec3(0.53, 1.0, 0.29) * k, 1.0); // screen: src + dst * (1 - src)
}`,b=[[0,0,0,38.1,.39,.46,0],[0,1,42.1,42.4,.39,.46,0],[0,0,88.5,57.2,.39,.46,0],[0,1,149.8,38.6,.39,.46,1],[0,0,192.4,40.3,.39,.46,0],[0,1,236.7,43.6,.39,.46,0],[0,0,284.3,27.2,.39,.46,0],[0,1,315.5,40.5,.39,.46,0],[1,2,0,50.1,.6,.6,0],[1,3,74.1,20.1,.6,.6,0],[1,2,118.2,29.1,.6,.6,0],[1,3,171.3,20,.6,.6,0],[1,2,215.3,50.8,.6,.6,0],[1,3,290.2,45.8,.6,.6,0],[2,0,0,65.4,.7933,.825,0],[2,0,142,49.9,.7523,.825,1],[2,6,197.9,80.5,.7599,.825,.7676,41],[2,6,284.4,19.6,.7648,.825,.7438,8.9],[2,3,71.4,64.6,.76,.76,0],[2,3,310.1,43.9,.76,.76,0],[3,5,0,44.5,.965,1.015,0],[3,2,68.5,34.5,.99,.99,0],[3,4,127.1,14.8,.99,.99,0],[3,2,165.9,36.6,.99,.99,0],[3,5,226.5,18,.965,1.015,0],[3,2,268.5,18,.99,.99,0],[3,4,310.5,25.5,.99,.99,0]],M=b.length,S=new Float32Array(b.flatMap(([e,t,a,o])=>[e,t,a*l,o*l])),k=new Float32Array(b.flatMap(([,e,,,t,a,o,n])=>6===e?[t,a,o,n*l]:[t,a,o,0])),A=1.015*.3/(1-1.015*.15)+.01,B=[-1,.6,-.8,.4],C=[-1,-.75,-.5,-.3],R=[-1e6,-1e6,1e6,1e6],F=`
void main() { gl_Position = vec4(position.xy * 2.0, 0.0, 1.0); }`,T=`
#define NS ${M}
uniform vec2 uView;
uniform float uRatio;
uniform vec4 uAt; // floor centre x, y, outer radius R (CSS px), strength (lighting progress)
uniform float uTurn;
uniform float uFlat; // 1: the dial faces the viewer (the fan section, 07-FAN-PLAN.md); 0: laid on the floor
uniform vec4 uSpeed; // each ring's turn speed, inside out (negative: anticlockwise on screen)
uniform vec4 uBox; // soft edges: left, top, right, bottom (CSS px); the dial fades out 40px before them
uniform vec4 uSegA[NS]; // ring, kind, start, length (radians)
uniform vec4 uSegB[NS]; // r in, r out (x R), accent
const float TAU = 6.2831853;
const float CS = 0.300;
const float CK = 0.150;
// opacity of each ring (body and its glow together, so it never looks hollow), inside out (user, 2026-12-02)
float opacity(int ring) { return ring == 0 ? 0.9 : ring == 1 ? 0.25 : ring == 2 ? 0.4 : 0.12; }
float speed(int ring) { return ring == 0 ? uSpeed.x : ring == 1 ? uSpeed.y : ring == 2 ? uSpeed.z : uSpeed.w; }
// signed distance to a box from its two signed axis distances (negative inside)
float box(float a, float b) { return length(max(vec2(a, b), 0.0)) + min(max(a, b), 0.0); }
void main() {
  vec2 p = vec2(gl_FragCoord.x, uView.y * uRatio - gl_FragCoord.y) / uRatio;
  vec2 d = (p - uAt.xy) / uAt.z;
  // Screen -> ground (x R), the exact inverse of the pinhole projection
  //   dx = X / (1 - CK Z),  dy = CS Z / (1 - CK Z)
  float Z = d.y / max(CS + CK * d.y, 0.02);
  vec2 g = uFlat > 0.5 ? d : vec2(d.x * (1.0 - CK * Z), Z);
  float r = length(g);
  // CSS px per ground unit, radially and along the circle (taken before any branch)
  vec2 nr = g / max(r, 1e-4);
  vec2 nt = vec2(-nr.y, nr.x);
  vec2 gx = dFdx(g), gy = dFdy(g);
  float pxR = 1.0 / max(length(vec2(dot(gx, nr), dot(gy, nr))) * uRatio, 1e-7);
  float pxT = 1.0 / max(length(vec2(dot(gx, nt), dot(gy, nt))) * uRatio, 1e-7);
  if (r < 0.33 || r > 1.1) discard;
  float ang = atan(g.y, g.x);
  vec3 col = vec3(0.0);
  for (int i = 0; i < NS; i++) {
    vec4 A = uSegA[i];
    vec4 B = uSegB[i];
    int ring = int(A.x + 0.5);
    int kind = int(A.y + 0.5);
    float on = clamp((uAt.w - float(ring) / 4.0) / 0.25, 0.0, 1.0);
    if (on <= 0.0) continue;
    float flare = 1.0 + 6.0 * on * (1.0 - on);
    float len = A.w;
    float t = mod(ang - uTurn * speed(ring) - A.z, TAU); // from the segment's start
    float dA = t <= len ? -min(t, len - t) : min(t - len, TAU - t); // radians, negative inside
    float sd; // signed distance in CSS px
    float across = 1.0; // 0 at a band's inner edge, 1 at its outer edge
    float bright = 0.9;
    if (kind == 6) {
      // a stepped block as one shape: a shallow band over the whole length, plus the deeper part
      // over its own stretch. (Two boxes meeting edge to edge would leave a 0-distance seam.)
      float cut = B.w;
      float rs = max(B.x, B.z); // the shallow part's inner radius
      across = clamp((r - min(B.x, B.z)) / max(B.y - min(B.x, B.z), 1e-4), 0.0, 1.0);
      float dShallow = box(abs(r - 0.5 * (rs + B.y)) * pxR - 0.5 * (B.y - rs) * pxR, dA * r * pxT);
      bool firstDeep = B.x < B.z;
      float s0 = firstDeep ? 0.0 : cut;
      float l0 = firstDeep ? cut : len - cut;
      float rd = min(B.x, B.z);
      float td = mod(t - s0, TAU);
      float dDeep = box(abs(r - 0.5 * (rd + B.y)) * pxR - 0.5 * (B.y - rd) * pxR,
                        (td <= l0 ? -min(td, l0 - td) : min(td - l0, TAU - td)) * r * pxT);
      sd = min(dShallow, dDeep);
    } else if (kind <= 2) {
      float ri = B.x, ro = B.y;
      if (kind == 2) { ri -= 0.0025; ro += 0.0025; bright = 0.8; }
      // distance from the band's middle, never thinner than 1.4px on screen (no sub-pixel shimmer)
      float rc = 0.5 * (ri + ro);
      across = clamp((r - ri) / max(ro - ri, 1e-4), 0.0, 1.0);
      float dR = abs(r - rc) * pxR - max(0.5 * (ro - ri) * pxR, 0.7);
      float dAng = dA;
      if (kind == 1) {
        // barcode: bars 1.6, 0.7, 0.7, 1.6 degrees with 1.2 degree gaps, repeating from the start
        bright = 0.85;
        float u = mod(degrees(t), 9.2);
        float bd = min(min(max(-u, u - 1.6), max(2.8 - u, u - 3.5)), min(max(4.7 - u, u - 5.4), max(6.6 - u, u - 8.2)));
        bd = min(bd, 9.2 - u); // the next period's first bar
        dAng = max(dA, radians(bd));
      }
      sd = box(dR, dAng * r * pxT);
    } else {
      float step_ = radians(kind == 3 ? 2.2 : kind == 4 ? 4.5 : 3.0);
      float n = floor(len / step_ + 1e-4);
      float k = t <= len ? clamp(floor(t / step_ + 0.5), 0.0, n) : (t - len < TAU - t ? n : 0.0);
      float off = t <= len || k > 0.0 ? t - k * step_ : t - TAU; // radians from the nearest mark
      if (kind == 5) {
        bright = 0.85;
        float rc = 0.5 * (B.x + B.y);
        sd = box(abs(r - rc) * pxR - 0.5 * (B.y - B.x) * pxR, max(abs(off) * r * pxT - 0.00275 * pxT, abs(off) * r * pxT - 0.7));
      } else {
        float rad = kind == 3 ? 0.0064 : 0.0077;
        vec2 gq = vec2(r - B.x, off * r);
        vec2 q = vec2(gq.x * pxR, gq.y * pxT);
        float lq = length(q);
        sd = lq - max(rad * lq / max(length(gq), 1e-6), 1.0);
      }
    }
    // brightness runs along the segment: its middle full, its ends down to 45%, eased (no step)
    float u = clamp(t / max(len, 1e-4), 0.0, 1.0);
    float along = t <= len ? mix(0.7, 1.0, sqrt(sin(3.14159265 * u))) : 0.7;
    // neon: a white-hot core (wide antialiased edge), a tight coloured glow and a wide faint halo
    float x = max(sd, 0.0);
    float core = 1.0 - smoothstep(-1.0, 1.0, sd);
    float inner = 0.5 * exp(-x / 1.6);
    float outer = 0.15 * exp(-x / 7.0); // the wide 7px halo, in the accent green (user, 2026-12-02)
    // green: the accent block, and the one barcode segment at the same angle (user, 2026-12-02)
    bool green = kind != 6 && B.z > 0.5;
    // clean colours, no grey mixing: a clear cool white for white marks, a clear green
    vec3 tint = green ? vec3(0.4, 1.0, 0.22) : vec3(0.96, 0.97, 1.0); // white marks glow neutral white
    vec3 hot = vec3(1.0);
    if (green) {
      // saturated inside, on a curve: deep green at the inner edge rising to bright green at the outer
      float g = smoothstep(0.0, 1.0, pow(across, 0.6));
      hot = mix(vec3(0.16, 0.62, 0.05), vec3(0.5, 1.0, 0.22), g);
    }
    // the outer main ring and the outer ring: dimmer, a light cool tone instead of pure white
    float haze = 1.0;
    if (ring >= 2 && !green) {
      haze = 0.6;
      hot = vec3(0.82, 0.9, 1.0);
    }
    col += (hot * core + (tint * inner + vec3(0.4, 1.0, 0.22) * outer) * haze * (1.0 - core)) * opacity(ring) * bright * along * on * flare;
  }
  col = min(col, vec3(1.0));
  col *= clamp((p.x - uBox.x) / 40.0, 0.0, 1.0) * clamp((uBox.z - p.x) / 40.0, 0.0, 1.0)
       * clamp((p.y - uBox.y) / 40.0, 0.0, 1.0) * clamp((uBox.w - p.y) / 40.0, 0.0, 1.0);
  float alpha = clamp(max(col.r, max(col.g, col.b)), 0.0, 1.0);
  gl_FragColor = vec4(col, alpha);
}`,z=null;function P(e){let t=e.section.getBoundingClientRect();if(t.bottom<=0||t.top>=$||!e.info.stage.offsetWidth)return[0,0,0,0];let a=e.info.area.getBoundingClientRect();if(e.info.fan){let t=e.info.stage.getBoundingClientRect();return[a.right,a.bottom,Math.hypot(a.right-(t.left+t.width/2),a.bottom-(t.top+t.height/2)),0]}let o=-1;e.info.poses.forEach((t,a)=>{t.on&&(o<0||t.order>e.info.poses[o].order)&&(o=a)});let n=o>=0?e.info.cards[o]:null,r=e.info.stage.getBoundingClientRect(),i=e.info.stage.offsetWidth?r.width/e.info.stage.offsetWidth:1,l=n?.offsetHeight?r.top+r.height/2+n.offsetHeight*i/2+16:a.top+.8*a.height,u=Math.max(0,...e.sizes.map(e=>e.h));if("marquee"===e.info.mode&&u){let t=e.info.stage.getBoundingClientRect();l=t.top+t.height/2+u*t.width/e.info.stage.offsetWidth/2+16}let s=a.bottom-52-l,d=Math.max(320,Math.min(.36*a.width,440,s/A)),c=Math.min(l,a.bottom-52-d*A);return[a.left+a.width/2,c,d,0]}let L=new WeakMap,q=6*Math.PI/180,E=.02*Math.PI/180,_=90*Math.PI/180,N="function"==typeof matchMedia?matchMedia("(prefers-reduced-motion: reduce)"):null,H=q,O=0,Q=0,V=0,W=!1;function Y(){return!N?.matches&&!(0,r.ly)()}let U=0;function D(e){return Math.min(1,Math.max(0,(e-U)/1200))}let K=null,I=!1,Z=0,j=0,$=0,X=new Set,G=[],J=new o.bdM(1,1),ee="function"==typeof matchMedia?matchMedia("(hover: hover) and (pointer: fine) and (min-width: 48rem)"):null;function et(){!Z&&K&&X.size&&(Z=requestAnimationFrame(es))}function ea(e,t){return new o.BKk({vertexShader:u,fragmentShader:e,uniforms:{uQuad:{value:[1,1]},uFade:{value:[0,0,0]},uFadeY:{value:[0,0,0]},uAlpha:{value:1},...t},transparent:!0,depthTest:!1,depthWrite:!1})}function eo(e){let t=e=>{let t=new o.eaF(J,e);return t.matrixAutoUpdate=!1,t.frustumCulled=!1,t};return{face:t(ea(d,{uMap:{value:null},uHasMap:{value:0},uColor:{value:new o.Q1f(e||"#000")},uSize:{value:[1,1]},uTex:{value:[1,1]},uBlur:{value:0},uB:{value:1},uLit:{value:[0,0]},uSheen:{value:[0,0]}})),shadow:t(ea(c,{uSize:{value:[1,1]},uB:{value:1}})),floor:t(ea(f,{uOpacity:{value:1}})),reflect:t(ea(m,{uMap:{value:null},uHasMap:{value:0},uColor:{value:new o.Q1f(e||"#000")},uOpacity:{value:0}})),tex:null,src:"",loading:null,waiting:null,hover:{from:0,to:0,start:0},rest:0}}function en(e){for(let t of(e.tex?.dispose(),e.tex=null,e.src="",e.loading=null,[e.face,e.reflect]))t.material.uniforms.uMap.value=null,t.material.uniforms.uHasMap.value=0}function er(e,t){e.info.cards.forEach((a,n)=>{var r;let i,l=e.cards[n],u=t?a?.querySelector("img"):null;if(!u){(l.tex||l.loading)&&en(l);return}if(!u.complete||!u.currentSrc){l.waiting!==u&&(l.waiting=u,u.addEventListener("load",et,{once:!0}));return}l.src!==u.currentSrc&&(r=u.currentSrc,(i=new Image).decoding="async",i.src=r,l.src=r,l.loading=i,i.decode().then(()=>{if(l.loading!==i||!K)return;l.loading=null,l.tex?.dispose();let e=new o.gPd(i);e.generateMipmaps=!0,e.minFilter=o.$_I,e.magFilter=o.k6q,e.anisotropy=Math.min(4,K.capabilities.getMaxAnisotropy()),e.needsUpdate=!0,G.push(()=>{if(l.src!==r)return e.dispose();K.initTexture(e),l.tex=e;let t=l.face.material.uniforms;t.uMap.value=e,t.uHasMap.value=1,t.uTex.value=[i.naturalWidth,i.naturalHeight],l.reflect.material.uniforms.uMap.value=e,l.reflect.material.uniforms.uHasMap.value=1}),et()}).catch(()=>{l.loading===i&&(l.loading=null)}))})}let ei=new o.kn4,el=new o.kn4;function eu(e,t){let a=Math.min(1,(t-e.hover.start)/320);return e.hover.from+(e.hover.to-e.hover.from)*function(e){let t,a=e=>.66*e*(1-e)**2+1.08*e*e*(1-e)+e**3,o=0,n=1;for(let t=0;t<16;t++){let t=(o+n)/2;a(t)<e?o=t:n=t}return 3*(t=(o+n)/2)*(1-t)**2+3*t*t*(1-t)+t**3}(a)}function es(e){Z=0;let t=K;if(!t)return;t.setScissorTest(!1),t.clear();let a=[...X].sort((e,t)=>e.section.compareDocumentPosition(t.section)&Node.DOCUMENT_POSITION_FOLLOWING?-1:1),n=0,r=1/0;for(let e of(a.forEach((e,t)=>{let a=Number(e.section.getAttribute("data-stage-index")),o=e.section.getBoundingClientRect(),l=(0,i.Up)()?Math.abs(a-(0,i.Jb)()):Math.abs(o.top+o.height/2-$/2);l<r&&([r,n]=[l,t])}),a.forEach((e,t)=>er(e,1>=Math.abs(t-n))),G.splice(0,2)))e();let u=G.length>0;for(let t of(function(e,t){let a,n,r,l=K;z??=function(){let e=new Float32Array(960),t=new Float32Array(640);for(let a=0;a<320;a++){let o=.08>Math.random();e.set([Math.random(),Math.random(),o?2.6:1+1.2*Math.random()],3*a),t.set([o?.42:.1+.2*Math.random(),+(.5>Math.random())],2*a)}let a=new o.LoY;a.setAttribute("position",new o.THS(e,3)),a.setAttribute("aLook",new o.THS(t,2));let n={transparent:!0,depthTest:!1,depthWrite:!1},r=new o.ONl(a,new o.BKk({vertexShader:x,fragmentShader:y,uniforms:{uView:{value:[1,1]},uScroll:{value:0},uRatio:{value:1},uAmount:{value:1}},...n}));r.frustumCulled=!1;let i=new o.eaF(J,new o.BKk({vertexShader:F,fragmentShader:w,uniforms:{uView:{value:[1,1]},uRatio:{value:1},uScroll:{value:0},uAmount:{value:1},uMouse:{value:[-1e5,-1e5]},uTrail:{value:Array.from({length:16},()=>new o.Pq0(-1e5,-1e5,1))}},...n,blending:o.bCz,blendEquation:o.gO9,blendSrc:o.qad,blendDst:o.LiQ,blendSrcAlpha:o.ojh,blendDstAlpha:o.qad}));i.frustumCulled=!1;let l=new o.eaF(J,new o.BKk({vertexShader:F,fragmentShader:T,uniforms:{uView:{value:[1,1]},uRatio:{value:1},uAt:{value:[0,0,0,0]},uTurn:{value:0},uFlat:{value:0},uSpeed:{value:B},uBox:{value:R},uSegA:{value:S},uSegB:{value:k}},...n,blending:o.EZo,premultipliedAlpha:!0}));l.frustumCulled=!1;let u=new o.Z58;u.add(i,r);let s=new o.Z58;return s.add(l),{scene:u,ringScene:s,camera:new o.qUd,dots:r,lines:i,rings:l}}();let u=l.getPixelRatio(),s=[j,$],d=z.dots.material.uniforms;d.uView.value=s,d.uRatio.value=u,d.uScroll.value=(0,i._y)(),d.uAmount.value=h.particles*D(t);let c=z.lines.material.uniforms;c.uView.value=s,c.uRatio.value=u,c.uScroll.value=(0,i._y)(),c.uAmount.value=d.uAmount.value;let f=Y()&&!!ee?.matches;f||(p.length=0),c.uMouse.value=f?h.mouse:v;let m=c.uTrail.value;g=!1;for(let e=0;e<16;e++){let a=p[e],o=a?(t-a.at)/1200:1;m[e].set(a?.x??-1e5,a?.y??-1e5,Math.min(1,Math.max(0,o))),o<1&&(g=!0)}z.dots.geometry.setDrawRange(0,Math.min(320,Math.round(j*$/7e3))),l.render(z.scene,z.camera);let b=(a=!1,(r=(n=e.map(e=>{if(void 0!==e.info.ring.level)return e.info.ring.level;if("flock"===e.info.mode||e.info.fan)return 0;let t=e.section.getBoundingClientRect();if(t.bottom<=0||t.top>=$)return 0;let a=Math.min(t.height,$),o=(Math.min(t.bottom,$)-Math.max(t.top,0))/Math.max(1,a),n=(e,t)=>Math.min(1,Math.max(0,(o-e)/(t-e)));return Math.max(e.info.ring.floor,.25*n(.6,.7)+.75*n(.8,.9))})).indexOf(Math.max(...n)),n.map((t,a)=>a!==r||e.some((e,t)=>t!==a&&(L.get(e)??0)>.15)?0:t)).forEach((t,o)=>{let n=L.get(e[o])??0;L.set(e[o],t),t!==n&&(a=!0)}),a);!function(e){let t=Q?Math.min(100,e-Q):0;Q=e;let a=(0,i._y)(),o=t>0?Math.abs(a-V)/(t/1e3):0;if(V=a,!Y()||0===t)return;let n=Math.min(_,q+o*E);H=n>H?n:q+(H-q)*Math.exp(-t/600),O+=t/1e3*H}(t);let M=z.rings.material.uniforms;M.uView.value=s,M.uRatio.value=u,M.uTurn.value=h.turn+O;let A=!1;for(let t of e){let e=(L.get(t)??0)*h.rings;if(e<=0)continue;let a=P(t);if(!(a[2]<=0)){if(a[3]=e,M.uAt.value=a,M.uFlat.value=+!!t.info.fan,M.uSpeed.value=t.info.fan?C:B,t.info.fan){let e=t.section.getBoundingClientRect();M.uBox.value=[e.left,e.top,Math.min(j,e.right),e.bottom]}else M.uBox.value=R;A=!0,l.render(z.ringScene,z.camera)}}return W=A,b}(a,e)&&(u=!0),W&&Y()?u=!0:Q=0,1>D(e)&&(u=!0),g&&(u=!0),a))(function(e,t){let a,{info:n,cards:r,sizes:i}=e,u=n.stage.getBoundingClientRect(),s=e.section.getBoundingClientRect();if(s.bottom<=0||s.top>=$||!n.stage.offsetWidth)return!1;let d=u.width/n.stage.offsetWidth,c=u.left+u.width/2,f=u.top+u.height/2,m=Number(getComputedStyle(e.works).opacity),h=K.getPixelRatio(),p="marquee"!==n.mode||n.fan?0:64,g=[u.left*h,u.right*h,p*d*h],v=[0,0,0],x=n.perspective()*d;x>0?(e.persp.projectionMatrix.makePerspective(-c/x,(j-c)*1/x,f/x,-($-f)/x,1,6*x),e.persp.projectionMatrixInverse.copy(e.persp.projectionMatrix).invert(),e.persp.position.set(0,0,x),e.persp.updateMatrixWorld(),a=e.persp):(Object.assign(e.ortho,{left:-c,right:j-c,top:f,bottom:-($-f),near:.1,far:2e4}),e.ortho.position.set(0,0,1e4),e.ortho.updateProjectionMatrix(),e.ortho.updateMatrixWorld(),a=e.ortho),e.group.scale.setScalar(d),e.group.updateMatrix();let y=!ee?.matches||"dragging"in n.stage.dataset?null:n.stage.querySelector(".scene-card:hover"),w=!1;n.poses.map((e,t)=>t).sort((e,t)=>n.poses[e].order-n.poses[t].order).forEach((e,a)=>{let u=n.poses[e],s=r[e],{w:d,h:c}=i[e],f=u.on&&d>0;if(s.face.visible=s.shadow.visible=s.floor.visible=f,s.reflect.visible=f&&u.lit>0,!f)return;let h=+(n.cards[e]===y);if(h!==s.hover.to){let e=eu(s,t);s.hover={from:e,to:h,start:t},1===h&&(s.rest=t)}let p=eu(s,t);p!==s.hover.to&&(w=!0);let x=u.scale??1,b=new o.kn4().makeTranslation(u.x,-(u.y??0),u.z).multiply(el.makeRotationZ(-(u.roll??0)*l)).multiply(el.makeRotationY(u.turn*l)).multiply(el.makeScale(x,x,1)),M=new o.kn4().makeRotationY(-16*l*u.side*p),S=new o.kn4().multiplyMatrices(b,M),k=u.blur,A=2*k+22;s.face.matrix.copy(S).multiply(ei.makeScale(d+2*A,c+2*A,1));let B=s.face.material.uniforms;B.uQuad.value=[d+2*A,c+2*A],B.uSize.value=[d,c],B.uBlur.value=k,B.uB.value=u.b,B.uLit.value=[u.lit,+("ring"===n.mode)];let C=s.rest?t-s.rest:1/0;if(C<700){w=!0;let e=C/700;B.uSheen.value=[-.1+1.2*e*e*(3-2*e),.22*Math.sin(Math.PI*e)]}else s.rest=0,B.uSheen.value=[0,0];let R=60+A;s.shadow.matrix.copy(S).multiply(ei.makeTranslation(10,-18,0)).multiply(el.makeScale(d+2*R,c+2*R,1));let F=s.shadow.material.uniforms;F.uQuad.value=[d+2*R,c+2*R],F.uSize.value=[d,c],F.uB.value=u.b;let T=.9*d*(1+.15*p);s.floor.matrix.copy(b).multiply(ei.makeTranslation(0,-(c/2+16),0)).multiply(el.makeScale(T,24,1));let z=s.floor.material.uniforms;z.uQuad.value=[T,24],z.uOpacity.value=u.b*(1-.3*p);let P=.25*c;s.reflect.matrix.copy(S).multiply(ei.makeTranslation(0,-(c/2+28+P/2),0)).multiply(el.makeScale(d,P,1));let L=s.reflect.material.uniforms;for(let[e,t]of(L.uQuad.value=[d,P],L.uOpacity.value=u.b*u.lit,[s.shadow,s.floor,s.reflect,s.face].entries())){t.renderOrder=4*a+e;let o=t.material.uniforms;o.uAlpha.value=m,o.uFade.value=g,o.uFadeY.value=v}});let b=K,M=n.fan?0:Math.max(0,s.top),S=Math.min($,s.bottom),k=n.fan?0:Math.max(0,s.left);return b.setScissor(k,$-S,(n.fan?j:Math.min(j,s.right))-k,S-M),b.setScissorTest(!0),b.render(e.scene,a),b.setScissorTest(!1),w})(t,e)&&(u=!0);u&&et()}function ed(e){for(let t of(X.delete(e),e.resize.disconnect(),e.info.stage.removeEventListener("pointerover",e.onHover),e.info.stage.removeEventListener("pointerout",e.onHover),delete e.info.stage.dataset.gl,e.cards))en(t),t.face.material.dispose(),t.shadow.material.dispose(),t.floor.material.dispose(),t.reflect.material.dispose()}function ec(e){let t=function(){if(K||I)return K;try{o.ppV.enabled=!1;let e=document.createElement("canvas");e.setAttribute("aria-hidden","true"),e.className="scene-canvas";let t=new n.JeP({canvas:e,antialias:!0,alpha:!0,powerPreference:"high-performance"});t.autoClear=!1,t.setClearColor(new o.Q1f(921104),0),t.setPixelRatio(Math.min(devicePixelRatio,2)),document.body.append(e);let a=()=>{j=e.clientWidth,$=e.clientHeight,t.setPixelRatio(Math.min(devicePixelRatio,2)),t.setSize(j,$,!1),et()};a(),new ResizeObserver(a).observe(e),addEventListener("scroll",et,{passive:!0}),(0,i.GN)(et),addEventListener("pointermove",e=>{if("mouse"!==e.pointerType||!ee?.matches||!Y())return;let t=p[p.length-1],a=performance.now();(!t||Math.hypot(e.clientX-t.x,e.clientY-t.y)>=12||a-t.at>50)&&(p.push({x:e.clientX,y:e.clientY,at:a}),p.length>16&&p.shift()),h.mouse=[e.clientX,e.clientY],et()},{passive:!0}),document.documentElement.addEventListener("pointerleave",()=>{let e=h.mouse;e[0]>-1e4&&p.push({x:e[0],y:e[1],at:performance.now()}),p.length>16&&p.shift(),h.mouse=[-1e5,-1e5],et()}),e.addEventListener("webglcontextlost",e=>{e.preventDefault(),function(){for(let e of(I=!0,cancelAnimationFrame(Z),Z=0,[...X]))ed(e);K?.domElement.remove(),K?.dispose(),K=null,z=null,delete document.documentElement.dataset.glBg}()}),K=t,(0,r.GS)(et),N?.addEventListener("change",et);let l=performance.now();return U=document.documentElement.hasAttribute("data-opened")?l:Math.max(l,2400),document.documentElement.dataset.glBg="",t}catch{return I=!0,null}}();if(!t)return null;let a=new o.Z58,l=new o.YJl;l.matrixAutoUpdate=!0,a.add(l);let u=e.colors.map(eo);for(let e of u)l.add(e.shadow,e.floor,e.reflect,e.face);let s=e.cards.map(()=>({w:0,h:0})),d=()=>{e.cards.forEach((e,t)=>s[t]={w:e?.offsetWidth??0,h:e?.offsetHeight??0}),et()},c={info:e,section:e.area.closest("section")??e.area,works:e.area.parentElement??e.area,scene:a,group:l,persp:new o.ubm,ortho:new o.qUd,cards:u,sizes:s,resize:new ResizeObserver(d),onHover:et};return d(),c.resize.observe(e.area),e.stage.addEventListener("pointerover",c.onHover),e.stage.addEventListener("pointerout",c.onHover),X.add(c),t.domElement.style.visibility="",er(c,!0),Promise.all(c.cards.filter(e=>e.loading).map(e=>e.loading.decode().catch(()=>{}))).then(()=>requestAnimationFrame(()=>{if(X.has(c)){for(let e of G.splice(0))e();e.stage.dataset.gl="",et()}})),et(),{dirty:et,ringLevel:()=>L.get(c)??0,ringSet:e=>L.set(c,e),ringCenter:()=>P(c),destroy(){X.has(c)&&(ed(c),!X.size&&K&&(K.domElement.style.visibility="hidden"))}}}}}]);