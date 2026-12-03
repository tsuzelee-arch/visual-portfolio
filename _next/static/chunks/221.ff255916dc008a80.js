"use strict";(self.webpackChunk_N_E=self.webpackChunk_N_E||[]).push([[221],{4221:(e,t,a)=>{a.r(t),a.d(t,{backdrop:()=>h,register:()=>eh});var o=a(5269),n=a(9625),r=a(7209),l=a(8760);let i=Math.PI/180,s=`
uniform vec2 uQuad;
varying vec2 vPx;
void main() {
  vPx = position.xy * uQuad;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}`,u=`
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
${u}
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
}`,f=`
uniform vec2 uSize;
uniform float uB;
varying vec2 vPx;
${u}
void main() {
  float s = 18.0;
  float a = edge(uSize.x * 0.5 - abs(vPx.x), s) * edge(uSize.y * 0.5 - abs(vPx.y), s);
  gl_FragColor = vec4(0.0, 0.0, 0.0, 0.85 * a * uB * uAlpha * fade());
}`,c=`
uniform vec2 uQuad;
uniform float uOpacity;
varying vec2 vPx;
${u}
void main() {
  float r = length(vPx / (uQuad * 0.5));
  gl_FragColor = vec4(0.0, 0.0, 0.0, 0.55 * clamp(1.0 - r, 0.0, 1.0) * uOpacity * uAlpha * fade());
}`,p=`
uniform sampler2D uMap;
uniform float uHasMap;
uniform vec3 uColor;
uniform vec2 uQuad;
uniform float uOpacity;
varying vec2 vPx;
${u}
void main() {
  float t = clamp(0.5 - vPx.y / uQuad.y, 0.0, 1.0); // 0 at the top, 1 at the bottom
  vec2 uv = vec2(vPx.x / uQuad.x + 0.5, t * 0.25);
  // Blurred (a coarse mip level) with its sides and top feathered out, so no hard edge shows.
  vec3 c = uHasMap > 0.5 ? textureLod(uMap, uv, 3.0).rgb : uColor;
  float sx = vPx.x / uQuad.x + 0.5; // 0–1 across
  float feather = smoothstep(0.0, 0.12, sx) * smoothstep(0.0, 0.12, 1.0 - sx) * smoothstep(0.0, 0.18, t);
  gl_FragColor = vec4(c, 0.2 * (1.0 - t) * (1.0 - t) * feather * uOpacity * uAlpha * fade());
}`,h={particles:1,rings:1,turn:0,mouse:[-1e5,-1e5]},m=[],g=!1,v=[-1e5,-1e5],x=`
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
}`,b=`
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
}`,y=[[0,0,0,38.1,.39,.46,0],[0,1,42.1,42.4,.39,.46,0],[0,0,88.5,57.2,.39,.46,0],[0,1,149.8,38.6,.39,.46,1],[0,0,192.4,40.3,.39,.46,0],[0,1,236.7,43.6,.39,.46,0],[0,0,284.3,27.2,.39,.46,0],[0,1,315.5,40.5,.39,.46,0],[1,2,0,50.1,.6,.6,0],[1,3,74.1,20.1,.6,.6,0],[1,2,118.2,29.1,.6,.6,0],[1,3,171.3,20,.6,.6,0],[1,2,215.3,50.8,.6,.6,0],[1,3,290.2,45.8,.6,.6,0],[2,0,0,65.4,.7933,.825,0],[2,0,142,49.9,.7523,.825,1],[2,6,197.9,80.5,.7599,.825,.7676,41],[2,6,284.4,19.6,.7648,.825,.7438,8.9],[2,3,71.4,64.6,.76,.76,0],[2,3,310.1,43.9,.76,.76,0],[3,5,0,44.5,.965,1.015,0],[3,2,68.5,34.5,.99,.99,0],[3,4,127.1,14.8,.99,.99,0],[3,2,165.9,36.6,.99,.99,0],[3,5,226.5,18,.965,1.015,0],[3,2,268.5,18,.99,.99,0],[3,4,310.5,25.5,.99,.99,0]],k=y.length,S=new Float32Array(y.flatMap(([e,t,a,o])=>[e,t,a*i,o*i])),M=new Float32Array(y.flatMap(([,e,,,t,a,o,n])=>6===e?[t,a,o,n*i]:[t,a,o,0])),B=1.015*.3/(1-1.015*.15)+.01,A=[-1,.6,-.8,.4],C=[-1,-.75,-.5,-.3],R=[-1e6,-1e6,1e6,1e6],q=`
uniform vec2 uView;
uniform float uRatio;
uniform float uKind; // 0 the rail, 1 the bezel
uniform vec4 uA; // rail: middle x, y, direction x, y; bezel: pivot x, y, base angle, radius
uniform vec4 uB; // rail: half length; scale, main, sub
uniform vec4 uC; // rail: the blocks under the three nearest cards: [place along the rail (px from the middle), strength] x2 ...
uniform vec4 uE; // ... and the third
uniform vec4 uBox;
uniform float uT;
float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float box(float a, float b) { return length(max(vec2(a, b), 0.0)) + min(max(a, b), 0.0); }
// a thin faint line for the ripples: a 1px core and a short glow, no wide halo (so several do not run together)
vec3 thin(float sd) {
  float core = 1.0 - smoothstep(-0.7, 0.7, sd);
  return vec3(0.45, 1.0, 0.22) * (0.85 * core + 0.35 * exp(-max(sd, 0.0) / 2.2));
}
vec3 neon(float sd) {
  float x = max(sd, 0.0);
  float core = 1.0 - smoothstep(-1.0, 1.0, sd);
  vec3 g = vec3(0.4, 1.0, 0.22);
  return vec3(0.5, 1.0, 0.22) * core + (g * 0.5 * exp(-x / 1.6) + g * 0.15 * exp(-x / 7.0)) * (1.0 - core);
}
float sdSeg(vec2 p, vec2 a, vec2 b) { vec2 pa = p - a, ba = b - a; return length(pa - ba * clamp(dot(pa, ba) / dot(ba, ba), 0.0, 1.0)); }
float dot2(vec2 v) { return dot(v, v); }
// iq's heart: tip at the origin, about 1 wide and 1 tall, y up
float sdHeart(vec2 p) {
  p.x = abs(p.x);
  if (p.y + p.x > 1.0) return sqrt(dot2(p - vec2(0.25, 0.75))) - sqrt(2.0) / 4.0;
  return sqrt(min(dot2(p - vec2(0.0, 1.0)), dot2(p - 0.5 * max(p.x + p.y, 0.0)))) * sign(p.x - p.y);
}
// one heartbeat over u in 0..1: P bump, Q dip, R spike, S dip, T bump (unit height)
float ecg(float u) {
  float v = 0.0;
  v += 0.18 * exp(-pow((u - 0.18) / 0.04, 2.0));
  v -= 0.22 * exp(-pow((u - 0.40) / 0.012, 2.0));
  v += 1.00 * exp(-pow((u - 0.44) / 0.012, 2.0));
  v -= 0.35 * exp(-pow((u - 0.48) / 0.014, 2.0));
  v += 0.30 * exp(-pow((u - 0.68) / 0.06, 2.0));
  return v;
}
// The video HUD's rings, drawn along a path. a: angle in degrees, acr: distance across (px), ppd: px per degree.
// Every kind of piece is merged into one distance first and lit once, so where two pieces touch there is no seam.
float segX(float t, float len, float ppd) { return (abs(t - 0.5 * len) - 0.5 * len) * ppd; }
vec3 ringLineA(float a, float acr, float ppd, float s) {
  float st[8] = float[8](0.0, 42.1, 88.5, 149.8, 192.4, 236.7, 284.3, 315.5);
  float ln[8] = float[8](38.1, 42.4, 57.2, 38.6, 40.3, 43.6, 27.2, 40.5);
  float bc[4] = float[4](0.8, 3.15, 5.05, 7.4);
  float bh[4] = float[4](0.8, 0.35, 0.35, 0.8);
  float sdS = 1e3, sdB = 1e3;
  for (int i = 0; i < 8; i++) {
    float t = a - st[i];
    float px = segX(t, ln[i], ppd);
    if (i % 2 == 0) sdS = min(sdS, box(abs(acr) - 4.0 * s, px));
    else {
      float u = mod(t, 9.4), d = 1e3;
      for (int k = 0; k < 4; k++) d = min(d, abs(u - bc[k]) - bh[k]);
      sdB = min(sdB, box(abs(acr) - 4.0 * s, max(d * ppd, px)));
    }
  }
  return neon(sdS) + neon(sdB) * 0.8;
}
vec3 ringLineB(float a, float acr, float ppd, float s) {
  float st[6] = float[6](0.0, 74.1, 118.2, 171.3, 215.3, 290.2);
  float ln[6] = float[6](50.1, 20.1, 29.1, 20.0, 50.8, 45.8);
  float sdL = 1e3, sdD = 1e3;
  for (int i = 0; i < 6; i++) {
    float t = a - st[i];
    float px = segX(t, ln[i], ppd);
    if (i % 2 == 0) sdL = min(sdL, box(abs(acr) - 0.6 * s, px));
    else sdD = min(sdD, max(length(vec2((mod(t, 2.2) - 1.1) * ppd, acr)) - 1.6 * s, px));
  }
  return neon(sdL) * 0.7 + neon(sdD) * 0.8;
}
vec3 ringLineC(float a, float acr, float ppd, float s) {
  float st[6] = float[6](0.0, 142.0, 197.9, 238.9, 284.4, 293.3);
  float ln[6] = float[6](65.4, 49.9, 41.0, 39.5, 8.9, 10.7);
  float dp[6] = float[6](3.5, 8.0, 6.6, 6.6, 8.0, 8.0); // block depth, px (neighbours equal)
  float sdT = 1e3, sdD = 1e3;
  for (int i = 0; i < 6; i++) {
    float px = segX(a - st[i], ln[i], ppd);
    float d = dp[i] * s;
    sdT = min(sdT, box(abs(acr + 0.5 * d) - 0.5 * d, px));
  }
  float ds[2] = float[2](71.4, 310.1);
  float dl[2] = float[2](64.6, 43.9);
  for (int i = 0; i < 2; i++) {
    float t = a - ds[i];
    sdD = min(sdD, max(length(vec2((mod(t, 2.2) - 1.1) * ppd, acr)) - 1.6 * s, segX(t, dl[i], ppd)));
  }
  return neon(sdT) * 0.9 + neon(sdD) * 0.8;
}
vec3 ringLineE(float a, float acr, float ppd, float s) {
  float st[7] = float[7](0.0, 68.5, 127.1, 165.9, 226.5, 268.5, 310.5);
  float ln[7] = float[7](44.5, 34.5, 14.8, 36.6, 18.0, 18.0, 25.5);
  float sdK = 1e3, sdL = 1e3, sdD = 1e3;
  for (int i = 0; i < 7; i++) {
    float t = a - st[i];
    float px = segX(t, ln[i], ppd);
    if (i == 0 || i == 4) sdK = min(sdK, box(abs(acr) - 5.0 * s, max(abs(mod(t, 3.0) - 1.5) * ppd - 0.8 * s, px)));
    else if (i == 1 || i == 3 || i == 5) sdL = min(sdL, box(abs(acr) - 0.6 * s, px));
    else sdD = min(sdD, max(length(vec2((mod(t, 4.5) - 2.25) * ppd, acr)) - 2.2 * s, px));
  }
  return neon(sdK) * 0.8 + neon(sdL) * 0.7 + neon(sdD) * 0.85;
}
// Soft ends for the fan's outer rings (14-BANNER-CLOCK-PLAN.md, user 2026-12-03 "不要 hardcut"): 0 at a piece's
// end, 1 from w px inside it. Pieces that touch (ring c's two-step blocks) count as one, so there is no dip at the joint.
float fadeC(float a, float ppd, float w) {
  float st[6] = float[6](0.0, 142.0, 197.9, 284.4, 71.4, 310.1);
  float ln[6] = float[6](65.4, 49.9, 80.5, 19.6, 64.6, 43.9);
  float f = 0.0;
  for (int i = 0; i < 6; i++) f = max(f, -segX(a - st[i], ln[i], ppd));
  return clamp(f / w, 0.0, 1.0);
}
float fadeE(float a, float ppd, float w) {
  float st[7] = float[7](0.0, 68.5, 127.1, 165.9, 226.5, 268.5, 310.5);
  float ln[7] = float[7](44.5, 34.5, 14.8, 36.6, 18.0, 18.0, 25.5);
  float f = 0.0;
  for (int i = 0; i < 7; i++) f = max(f, -segX(a - st[i], ln[i], ppd));
  return clamp(f / w, 0.0, 1.0);
}
void main() {
  vec2 p = vec2(gl_FragCoord.x, uView.y * uRatio - gl_FragCoord.y) / uRatio;
  float s = uB.y, m = uB.z, sub = uB.w;
  vec3 col = vec3(0.0);
  if (uKind < 0.5) {
    vec2 e = uA.zw, n = vec2(-e.y, e.x); // n points below the row
    vec2 q = p - uA.xy;
    float al = dot(q, e), ac = dot(q, n), H = uB.x;
    float rail = clamp(m / 0.8, 0.0, 1.0), blk = clamp((m - 0.8) / 0.2, 0.0, 1.0);
    // the rail: 2px, drawn from the upper-left end; its fixed ends fade over 60px, the drawing tip over 12px
    // The rail is the innermost arc of one family of similar ellipses (user, 2026-12-03: "做成更大的橢圓，滑塊和線條
    // 弧度一起改變"): the bottom of a 330 x 130 px ellipse centred above the rail's middle (rcy); the rings below are the
    // same ellipse scaled up about that centre, so every arc runs parallel to the one inside it. The block rides the arc.
    float rcy = -60.0 * s, Rxr = 200.0 * s, Ryr = 70.0 * s; // centre: just under the front card's bottom middle
    vec2 rq = vec2(al / Rxr, (ac - rcy) / Ryr);
    float rth = atan(rq.y, rq.x), rthd = degrees(rth);
    float rd = (length(rq) - 1.0) * length(vec2(Rxr * cos(rth), Ryr * sin(rth)));
    float rppd = length(vec2(-Rxr * sin(rth), Ryr * cos(rth))) * 0.01745329;
    float rmask = rq.y > 0.0 ? smoothstep(14.0, 34.0, rthd) * (1.0 - smoothstep(146.0, 166.0, rthd)) : 0.0;
    float rptr = 166.0 - 152.0 * rail; // drawn from the upper-left end round to the right
    if (rail > 0.0 && rmask > 0.0) col += neon(abs(rd) - max(1.0 * s, 0.7)) * 0.9 * rmask * clamp((rthd - rptr) / 6.0, 0.0, 1.0);
    // the block under the front card: 90 x 8px, growing from its middle
    // A block rides under each of the three nearest cards, moving with them along the rail (user, 2026-12-03:
    // "滑塊和卡片一起移動"); a card's block is full at the front and gone one card away, so at a hand-over one
    // fades out while the next fades in. The ticks leave a gap around each block (no overlap).
    // Water ripples (parallel lines): four lines parallel to the rail below it and the same four above the cards
    // (user: "在最上方增加同樣平行的"), further apart and shorter the further out, centred on the blocks,
    // fainter, soft at both ends; lit one after another from the rail outwards with the secondary HUD.
    float gap = 0.0;
    for (int q = 0; q < 2; q++) {
      float bx = q == 0 ? uC.x : uC.z;
      float bw = q == 0 ? uC.y : uC.w;
      if (bw <= 0.0) continue;
      gap = max(gap, bw * (1.0 - smoothstep(58.0 * s, 86.0 * s, abs(al - bx))));
      if (blk > 0.0 && rmask > 0.0) {
        float thb = degrees(acos(clamp(bx / Rxr, -0.98, 0.98)));
        col += neon(box(abs(rd) - 4.0 * s, abs(rthd - thb) * rppd - 45.0 * s * blk)) * bw * rmask;
      }
    }
    // Speed lines (user, 2026-12-03: "以hud原版本的圓圈為線條組成"): the video HUD's four rings (05-HUD-SPEC, same
    // segment tables) unrolled into four straight lines, 360 degrees = the line's length. They turn by themselves
    // at the rings' own multiples (a 1.0 and c 0.8 forwards, b 0.6 and e 0.4 backwards), not following cards or mouse.
    // Concentric rings (user, 2026-12-03 "做成向形狀內側平行，不要有銜接痕跡"): the video HUD's four rings as nested
    // ellipses below the rail, outermost widest, each one smaller and shallower than the last towards the inside,
    // all about the same centre, only their lower arcs showing (fading out at the sides). The segment tables run
    // round each closed ring, so there is no seam anywhere; each ring turns at its own speed.
    for (int j = 0; j < 4; j++) {
      float kr = clamp(sub * 4.0 - float(j) * 0.8, 0.0, 1.0);
      if (kr <= 0.0) continue;
      float fj = float(j);
      float oj = fj; // ring a innermost .. e outermost, as in the video HUD
      float sj = s * (1.0 + 0.3 * oj);
      float cy0 = -60.0 * s;
      float dj = (24.0 * (oj + 1.0) + 8.0 * oj * (oj + 1.0)) * s; // 24, 64, 120, 192px out: tight inside, wider outside (user)
      float Rx = 200.0 * s + dj, Ry = 70.0 * s + dj; // the same offset all round: visually parallel
      vec2 q = vec2(al / Rx, (ac - cy0) / Ry);
      if (q.y <= 0.0) continue;
      float th = atan(q.y, q.x);
      float r = length(q);
      vec2 dir = vec2(cos(th), sin(th));
      float dpx = (r - 1.0) * length(vec2(Rx * dir.x, Ry * dir.y));
      if (abs(dpx) > 30.0 * sj) continue; // only the pixels near this ring pay for it
      float thd = degrees(th);
      float mask = smoothstep(14.0, 34.0, thd) * (1.0 - smoothstep(146.0, 166.0, thd));
      if (mask <= 0.0) continue;
      float ppd = length(vec2(-Rx * dir.y, Ry * dir.x)) * 0.01745329;
      float sp = j == 0 ? 1.0 : j == 1 ? -0.6 : j == 2 ? 0.8 : -0.4;
      float a = mod(thd - sp * 12.0 * uT + 360.0, 360.0);
      vec3 g = vec3(0.0);
      if (j == 0) g = ringLineA(a, dpx, ppd, sj);
      else if (j == 1) g = ringLineB(a, dpx, ppd, sj);
      else if (j == 2) g = ringLineC(a, dpx, ppd, sj);
      else g = ringLineE(a, dpx, ppd, sj);
      col += g * mask * kr * (0.7 - 0.2 * fj); // outermost ring 10% .. innermost 70% (user, 2026-12-03)
    }
    // the panel at the upper right: three social icons and a rising sales trend (uE: left, top, scale)
    if (uE.z > 0.0) {
      float ps = uE.z;
      vec2 pq = (p - uE.xy) / ps; // panel space, 300 x 96, y down
      float pk = clamp(sub * 3.0, 0.0, 1.0); // lit with the secondary HUD
      if (pk > 0.0 && pq.x > -10.0 && pq.x < 310.0 && pq.y > -10.0 && pq.y < 106.0) {
        float px = 1.0 / ps; // one screen pixel in panel units
        float lw = 0.9 * ps;
        vec3 pc = vec3(0.0);
        // three icons, ring r17 at x 24 / 68 / 112, y 48
        for (int n = 0; n < 3; n++) {
          vec2 c = vec2(24.0 + 44.0 * float(n), 48.0);
          vec2 d = pq - c;
          float lit = clamp(pk * 3.0 - float(n) * 0.7, 0.0, 1.0);
          float g = abs(length(d) - 17.0) * ps - lw;
          if (n == 0) { // heart
            vec2 hp = vec2(d.x, -d.y + 1.0) / 17.0 * 0.62 + vec2(0.0, 0.5);
            g = min(g, abs(sdHeart(hp) * 17.0 / 0.62) * ps - lw);
          } else if (n == 1) { // speech bubble
            float bd = box(abs(d.x) - 8.5, abs(d.y + 1.5) - 6.0);
            g = min(g, abs(bd) * ps - lw);
            g = min(g, min(sdSeg(d, vec2(-5.0, 4.5), vec2(-6.5, 9.0)), sdSeg(d, vec2(-6.5, 9.0), vec2(0.0, 4.5))) * ps - lw);
          } else { // share
            vec2 a = vec2(-6.0, 0.0), b = vec2(6.0, -6.5), e2 = vec2(6.0, 6.5);
            g = min(g, abs(length(d - a) - 2.6) * ps - lw);
            g = min(g, abs(length(d - b) - 2.6) * ps - lw);
            g = min(g, abs(length(d - e2) - 2.6) * ps - lw);
            g = min(g, sdSeg(d, a, b) * ps - lw);
            g = min(g, sdSeg(d, a, e2) * ps - lw);
          }
          pc += neon(g) * 0.7 * lit;
        }
        // the trend: 6 bars rising, a line through their tops with a dot at the end; drawn left to right
        float kp = clamp((pk - 0.34) / 0.66, 0.0, 1.0) * clamp((sub - 0.3) / 0.7, 0.0, 1.0);
        kp = clamp(sub * 1.2 - 0.1, 0.0, 1.0);
        float base = 88.0, x0 = 150.0, stepx = 27.0;
        pc += neon(sdSeg(pq, vec2(x0 - 8.0, base), vec2(x0 + 6.0 * stepx - 6.0, base)) * ps - lw) * 0.35 * pk;
        float bi = clamp(floor((pq.x - x0) / stepx), 0.0, 5.0);
        float bh = 14.0 + 12.0 * bi;
        float bl = clamp(kp * 7.0 - bi, 0.0, 1.0);
        float bsd = box(abs(pq.x - (x0 + stepx * bi + 8.0)) - 8.0, abs(pq.y - (base - bh * 0.5)) - bh * 0.5) * ps;
        pc += (neon(bsd - 0.0) * 0.3 + (1.0 - smoothstep(-1.0, 1.0, bsd)) * 0.1) * bl;
        float ld = 1e5;
        for (int n = 0; n < 5; n++) {
          vec2 a = vec2(x0 + stepx * float(n) + 8.0, base - 14.0 - 12.0 * float(n) - 7.0);
          vec2 b = vec2(x0 + stepx * float(n + 1) + 8.0, base - 14.0 - 12.0 * float(n + 1) - 7.0);
          float f = clamp(kp * 6.0 - float(n), 0.0, 1.0);
          if (f > 0.0) ld = min(ld, sdSeg(pq, a, a + (b - a) * f));
        }
        pc += neon(ld * ps - lw) * 0.95;
        if (kp > 0.98) pc += neon(length(pq - vec2(x0 + stepx * 5.0 + 8.0, base - 14.0 - 60.0 - 7.0)) * ps - 3.0 * ps) * 0.95;
        // soft fade at the panel's own edges
        pc *= clamp((pq.x + 10.0) / 12.0, 0.0, 1.0) * clamp((310.0 - pq.x) / 12.0, 0.0, 1.0);
        col += pc;
      }
    }
  } else {
    // 14-BANNER-CLOCK-PLAN.md (user 2026-12-03, round 2): the clock is bigger and its centre is outside the window at the
    // lower right (uA.xy); the hand goes round the whole dial with the works; the outer rings keep the cards' pivot (uE.yz).
    vec2 q = p - uA.xy;
    float rr = length(q), r = uA.w;
    float a = atan(q.y, q.x) - uA.z;
    a = mod(a + 3.14159265, 6.2831853) - 3.14159265;
    float dg = degrees(a); // + clockwise on screen
    float kpx = rr * 0.01745329; // px per degree here
    float sb = s * 1.5; // the dial's own line scale
    float dot_ = clamp(m / 0.2, 0.0, 1.0), arc = clamp((m - 0.2) / 0.6, 0.0, 1.0), blk = clamp((m - 0.8) / 0.2, 0.0, 1.0);
    // the centre: 6px
    if (dot_ > 0.0) col += neon(rr - 3.0 * sb) * dot_;
    if (arc > 0.0) {
      // drawn round from the upper right (+90 degrees) to the lower left (-110), the tip soft over 12px
      float lo = 90.0 - 200.0 * arc;
      float soft = arc >= 1.0 ? 1.0 : clamp((dg - lo) * kpx / 12.0, 0.0, 1.0);
      col += neon(abs(rr - r) - 4.0 * sb) * 0.9 * soft;
      // inside it, a minute tick every 2 degrees (12 x 2px) and an hour tick every 10 (24 x 4px)
      float t = 35.0 - 2.0 * floor((35.0 - dg) / 2.0 + 0.5);
      bool hour = mod(35.0 - t + 0.5, 10.0) < 1.0;
      float len = (hour ? 24.0 : 12.0) * sb, w = (hour ? 2.0 : 1.0) * sb;
      float tsoft = arc >= 1.0 ? 1.0 : clamp((t - lo) * kpx / 12.0 + 1.0, 0.0, 1.0);
      col += neon(box(abs(rr - (r - 4.0 * sb - 0.5 * len)) - 0.5 * len, abs(dg - t) * kpx - max(w, 0.6))) * (hour ? 1.0 : 0.7) * tsoft;
    }
    // the block facing the front card: 14 degrees, 16px, growing from its middle
    // The block (the slider) rides on the dial at the hand's angle, so it moves with the works (user 2026-12-03:
    // "滑塊仍然沒有動"); the hand's tip ends on it.
    float dh = mod(degrees(atan(q.y, q.x)) - uC.x + 540.0, 360.0) - 180.0;
    if (blk > 0.0) col += neon(box(abs(rr - r) - 8.0 * sb, (abs(dh) - 7.0 * blk) * kpx)) * uC.y;
    // The hand: from the centre to the dial, turning once round for every five works (uC.x: its angle on
    // screen, degrees, clockwise from the +x axis); it runs the full circle, not limited to the cards' angles.
    if (blk > 0.0) {
      float an = radians(uC.x);
      vec2 dn = vec2(cos(an), sin(an));
      float u = dot(q, dn), v = q.x * dn.y - q.y * dn.x;
      float u0 = 10.0 * sb, u1 = u0 + (0.78 * r - u0) * blk; // 60% of the radius +30% = 78% (user 2026-12-03)
      float tt = clamp((u - u0) / max(u1 - u0, 1.0), 0.0, 1.0);
      float hw = mix(2.0, 0.75, tt) * sb;
      float hd = length(vec2(v, u - clamp(u, u0, u1))) - max(hw, 0.6);
      col += neon(hd) * clamp((u - u0) / (12.0 * sb), 0.0, 1.0) * uC.y * 0.625; // x0.8 below = 50% in all
    }
    // 15 ticks outside, every 5 degrees (12 x 1.5px), lit from the upper right down
    float i = clamp(floor((35.0 - dg) / 5.0 + 0.5), 0.0, 14.0);
    float k = clamp(sub * 15.0 - i, 0.0, 1.0);
    if (k > 0.0) col += neon(box(abs(rr - (r + 18.0 * sb)) - 6.0 * sb, abs(dg - (35.0 - 5.0 * i)) * kpx - max(0.75 * sb, 0.6))) * 0.8 * k;
    col *= 0.8; // the dial itself (bezel, ticks, block, hand, centre) at 80% (user 2026-12-03)
    // The outer secondary HUD: the video HUD's outer main ring c (40%) and outer ring e (20%) laid flat round the
    // cards' pivot, outside every card, the whole circle; each table squeezed into 90 degrees (four rounds) so the
    // window shows several pieces; every piece soft over 12px at its ends; c turns anticlockwise 0.8 x 6 deg/s, e
    // clockwise 0.4 x 6, on their own clock (not the works' hover). They light with the secondary HUD, c then e.
    vec2 qp = p - uE.yz;
    float rp = length(qp), dgp = degrees(atan(qp.y, qp.x));
    float ppd4 = rp * 0.01745329 * 0.25;
    float rc = 1.62 * uE.x + 30.0 * s, re = rc + 65.0 * s;
    float kc = clamp(sub * 2.0, 0.0, 1.0), ke = clamp(sub * 2.0 - 1.0, 0.0, 1.0);
    if (kc > 0.0 && abs(rp - rc) < 30.0 * s) {
      float ac = mod((dgp + 4.8 * uT) * 4.0 + 3600.0, 360.0);
      col += ringLineC(ac, rp - rc, ppd4, s) * fadeC(ac, ppd4, 12.0 * s) * 0.4 * kc;
    }
    if (ke > 0.0 && abs(rp - re) < 30.0 * s) {
      float ae = mod((dgp - 2.4 * uT) * 4.0 + 3600.0, 360.0);
      col += ringLineE(ae, rp - re, ppd4, s) * fadeE(ae, ppd4, 12.0 * s) * 0.2 * ke;
    }
  }
  col = min(col, vec3(1.0));
  col *= clamp((p.x - uBox.x) / 40.0, 0.0, 1.0) * clamp((uBox.z - p.x) / 40.0, 0.0, 1.0)
       * clamp((p.y - uBox.y) / 40.0, 0.0, 1.0) * clamp((uBox.w - p.y) / 40.0, 0.0, 1.0);
  gl_FragColor = vec4(col, clamp(max(col.r, max(col.g, col.b)), 0.0, 1.0));
}`,T=`
void main() { gl_Position = vec4(position.xy * 2.0, 0.0, 1.0); }`,L=`
#define NS ${k}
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
    // every mark in the accent green (user, 2026-12-03: "全部改 main 配色", 13-LANDING-BANNER-HUD-PLAN.md)
    vec3 tint = vec3(0.4, 1.0, 0.22);
    vec3 hot = vec3(0.5, 1.0, 0.22);
    if (green) {
      // saturated inside, on a curve: deep green at the inner edge rising to bright green at the outer
      float g = smoothstep(0.0, 1.0, pow(across, 0.6));
      hot = mix(vec3(0.16, 0.62, 0.05), vec3(0.5, 1.0, 0.22), g);
    }
    // the outer main ring and the outer ring: dimmer
    float haze = 1.0;
    if (ring >= 2 && !green) {
      haze = 0.6;
      hot *= 0.88;
    }
    col += (hot * core + (tint * inner + vec3(0.4, 1.0, 0.22) * outer) * haze * (1.0 - core)) * opacity(ring) * bright * along * on * flare;
  }
  col = min(col, vec3(1.0));
  col *= clamp((p.x - uBox.x) / 40.0, 0.0, 1.0) * clamp((uBox.z - p.x) / 40.0, 0.0, 1.0)
       * clamp((p.y - uBox.y) / 40.0, 0.0, 1.0) * clamp((uBox.w - p.y) / 40.0, 0.0, 1.0);
  float alpha = clamp(max(col.r, max(col.g, col.b)), 0.0, 1.0);
  gl_FragColor = vec4(col, alpha);
}`,z=null;function F(e){let t=e.section.getBoundingClientRect();if(t.bottom<=0||t.top>=J||!e.info.stage.offsetWidth)return[0,0,0,0];let a=e.info.area.getBoundingClientRect();if(e.info.fan){let t=e.info.stage.getBoundingClientRect();return[a.right,a.bottom,Math.hypot(a.right-(t.left+t.width/2),a.bottom-(t.top+t.height/2)),0]}let o=-1;e.info.poses.forEach((t,a)=>{t.on&&(o<0||t.order>e.info.poses[o].order)&&(o=a)});let n=o>=0?e.info.cards[o]:null,r=e.info.stage.getBoundingClientRect(),l=e.info.stage.offsetWidth?r.width/e.info.stage.offsetWidth:1,i=n?.offsetHeight?r.top+r.height/2+n.offsetHeight*l/2+16:a.top+.8*a.height,s=Math.max(0,...e.sizes.map(e=>e.h));if("marquee"===e.info.mode&&s){let t=e.info.stage.getBoundingClientRect();i=t.top+t.height/2+s*t.width/e.info.stage.offsetWidth/2+16}let u=a.bottom-52-i,d=Math.max(320,Math.min(.36*a.width,440,u/B)),f=Math.min(i,a.bottom-52-d*B);return[a.left+a.width/2,f,d,0]}let E=new WeakMap,P=6*Math.PI/180,j=.02*Math.PI/180,_=90*Math.PI/180,D="function"==typeof matchMedia?matchMedia("(prefers-reduced-motion: reduce)"):null,H=P,N=0,U=0,K=0,O=!1,V=0,Q=!1;function W(){return!D?.matches&&!(0,r.ly)()}let Y=0;function I(e){return Math.min(1,Math.max(0,(e-Y)/1200))}let X=null,Z=!1,$=0,G=0,J=0,ee=new Set,et=[],ea=new o.bdM(1,1),eo="function"==typeof matchMedia?matchMedia("(hover: hover) and (pointer: fine) and (min-width: 48rem)"):null;function en(){!$&&X&&ee.size&&($=requestAnimationFrame(ec))}function er(e,t){return new o.BKk({vertexShader:s,fragmentShader:e,uniforms:{uQuad:{value:[1,1]},uFade:{value:[0,0,0]},uFadeY:{value:[0,0,0]},uAlpha:{value:1},...t},transparent:!0,depthTest:!1,depthWrite:!1})}function el(e){let t=e=>{let t=new o.eaF(ea,e);return t.matrixAutoUpdate=!1,t.frustumCulled=!1,t};return{face:t(er(d,{uMap:{value:null},uHasMap:{value:0},uColor:{value:new o.Q1f(e||"#000")},uSize:{value:[1,1]},uTex:{value:[1,1]},uBlur:{value:0},uB:{value:1},uLit:{value:[0,0]},uSheen:{value:[0,0]}})),shadow:t(er(f,{uSize:{value:[1,1]},uB:{value:1}})),floor:t(er(c,{uOpacity:{value:1}})),reflect:t(er(p,{uMap:{value:null},uHasMap:{value:0},uColor:{value:new o.Q1f(e||"#000")},uOpacity:{value:0}})),tex:null,src:"",loading:null,waiting:null,hover:{from:0,to:0,start:0},rest:0}}function ei(e){for(let t of(e.tex?.dispose(),e.tex=null,e.src="",e.loading=null,[e.face,e.reflect]))t.material.uniforms.uMap.value=null,t.material.uniforms.uHasMap.value=0}function es(e,t){e.info.cards.forEach((a,n)=>{var r;let l,i=e.cards[n],s=t?a?.querySelector("img"):null;if(!s){(i.tex||i.loading)&&ei(i);return}if(!s.complete||!s.currentSrc){i.waiting!==s&&(i.waiting=s,s.addEventListener("load",en,{once:!0}));return}i.src!==s.currentSrc&&(r=s.currentSrc,(l=new Image).decoding="async",l.src=r,i.src=r,i.loading=l,l.decode().then(()=>{if(i.loading!==l||!X)return;i.loading=null,i.tex?.dispose();let e=new o.gPd(l);e.generateMipmaps=!0,e.minFilter=o.$_I,e.magFilter=o.k6q,e.anisotropy=Math.min(4,X.capabilities.getMaxAnisotropy()),e.needsUpdate=!0,et.push(()=>{if(i.src!==r)return e.dispose();X.initTexture(e),i.tex=e;let t=i.face.material.uniforms;t.uMap.value=e,t.uHasMap.value=1,t.uTex.value=[l.naturalWidth,l.naturalHeight],i.reflect.material.uniforms.uMap.value=e,i.reflect.material.uniforms.uHasMap.value=1}),en()}).catch(()=>{i.loading===l&&(i.loading=null)}))})}let eu=new o.kn4,ed=new o.kn4;function ef(e,t){let a=Math.min(1,(t-e.hover.start)/320);return e.hover.from+(e.hover.to-e.hover.from)*function(e){let t,a=e=>.66*e*(1-e)**2+1.08*e*e*(1-e)+e**3,o=0,n=1;for(let t=0;t<16;t++){let t=(o+n)/2;a(t)<e?o=t:n=t}return 3*(t=(o+n)/2)*(1-t)**2+3*t*t*(1-t)+t**3}(a)}function ec(e){$=0;let t=X;if(!t)return;t.setScissorTest(!1),t.clear();let a=[...ee].sort((e,t)=>e.section.compareDocumentPosition(t.section)&Node.DOCUMENT_POSITION_FOLLOWING?-1:1),n=0,r=1/0;for(let e of(a.forEach((e,t)=>{let a=Number(e.section.getAttribute("data-stage-index")),o=e.section.getBoundingClientRect(),i=(0,l.Up)()?Math.abs(a-(0,l.Jb)()):Math.abs(o.top+o.height/2-J/2);i<r&&([r,n]=[i,t])}),a.forEach((e,t)=>es(e,1>=Math.abs(t-n))),et.splice(0,2)))e();let s=et.length>0;for(let t of(function(e,t){let a,n,r,i=X;z??=function(){let e=new Float32Array(960),t=new Float32Array(640);for(let a=0;a<320;a++){let o=.08>Math.random();e.set([Math.random(),Math.random(),o?2.6:1+1.2*Math.random()],3*a),t.set([o?.42:.1+.2*Math.random(),+(.5>Math.random())],2*a)}let a=new o.LoY;a.setAttribute("position",new o.THS(e,3)),a.setAttribute("aLook",new o.THS(t,2));let n={transparent:!0,depthTest:!1,depthWrite:!1},r=new o.ONl(a,new o.BKk({vertexShader:x,fragmentShader:b,uniforms:{uView:{value:[1,1]},uScroll:{value:0},uRatio:{value:1},uAmount:{value:1}},...n}));r.frustumCulled=!1;let l=new o.eaF(ea,new o.BKk({vertexShader:T,fragmentShader:w,uniforms:{uView:{value:[1,1]},uRatio:{value:1},uScroll:{value:0},uAmount:{value:1},uMouse:{value:[-1e5,-1e5]},uTrail:{value:Array.from({length:16},()=>new o.Pq0(-1e5,-1e5,1))}},...n,blending:o.bCz,blendEquation:o.gO9,blendSrc:o.qad,blendDst:o.LiQ,blendSrcAlpha:o.ojh,blendDstAlpha:o.qad}));l.frustumCulled=!1;let i=new o.eaF(ea,new o.BKk({vertexShader:T,fragmentShader:L,uniforms:{uView:{value:[1,1]},uRatio:{value:1},uAt:{value:[0,0,0,0]},uTurn:{value:0},uFlat:{value:0},uSpeed:{value:A},uBox:{value:R},uSegA:{value:S},uSegB:{value:M}},...n,blending:o.EZo,premultipliedAlpha:!0}));i.frustumCulled=!1;let s=new o.Z58;s.add(l,r);let u=new o.Z58;u.add(i);let d=new o.eaF(ea,new o.BKk({vertexShader:T,fragmentShader:q,uniforms:{uView:{value:[1,1]},uRatio:{value:1},uKind:{value:0},uA:{value:[0,0,1,0]},uB:{value:[0,1,0,0]},uC:{value:[0,1,0,0]},uE:{value:[0,0,0,0]},uBox:{value:R},uT:{value:0}},...n,blending:o.EZo,premultipliedAlpha:!0}));d.frustumCulled=!1;let f=new o.Z58;return f.add(d),{scene:s,ringScene:u,markScene:f,camera:new o.qUd,dots:r,lines:l,rings:i,marks:d}}();let s=i.getPixelRatio(),u=[G,J],d=z.dots.material.uniforms;d.uView.value=u,d.uRatio.value=s,d.uScroll.value=(0,l._y)(),d.uAmount.value=h.particles*I(t);let f=z.lines.material.uniforms;f.uView.value=u,f.uRatio.value=s,f.uScroll.value=(0,l._y)(),f.uAmount.value=d.uAmount.value;let c=W()&&!!eo?.matches;c||(m.length=0),f.uMouse.value=c?h.mouse:v;let p=f.uTrail.value;g=!1;for(let e=0;e<16;e++){let a=m[e],o=a?(t-a.at)/1200:1;p[e].set(a?.x??-1e5,a?.y??-1e5,Math.min(1,Math.max(0,o))),o<1&&(g=!0)}z.dots.geometry.setDrawRange(0,Math.min(320,Math.round(G*J/7e3))),i.render(z.scene,z.camera);let y=(a=!1,(r=(n=e.map(e=>{if(void 0!==e.info.ring.level)return e.info.ring.level;if("flock"===e.info.mode||e.info.fan)return 0;let t=e.section.getBoundingClientRect();if(t.bottom<=0||t.top>=J)return 0;let a=Math.min(t.height,J),o=(Math.min(t.bottom,J)-Math.max(t.top,0))/Math.max(1,a),n=(e,t)=>Math.min(1,Math.max(0,(o-e)/(t-e)));return Math.max(e.info.ring.floor,.25*n(.6,.7)+.75*n(.8,.9))})).indexOf(Math.max(...n)),n.map((t,a)=>a!==r||e.some((e,t)=>t!==a&&(E.get(e)??0)>.15)?0:t)).forEach((t,o)=>{let n=E.get(e[o])??0;E.set(e[o],t),t!==n&&(a=!0)}),a);!function(e){let t=U?Math.min(100,e-U):0;U=e,Q&&W()&&t>0&&(V+=t/1e3);let a=(0,l._y)(),o=t>0?Math.abs(a-K)/(t/1e3):0;if(K=a,!W()||0===t)return;let n=Math.min(_,P+o*j);H=n>H?n:P+(H-P)*Math.exp(-t/600),N+=t/1e3*H}(t);let k=z.rings.material.uniforms;k.uView.value=u,k.uRatio.value=s,k.uTurn.value=h.turn+N;let B=!1;for(let t of e){let e=(E.get(t)??0)*h.rings;if(e<=0)continue;let a=F(t);if(!(a[2]<=0)){if(a[3]=e,k.uAt.value=a,k.uFlat.value=+!!t.info.fan,k.uSpeed.value=t.info.fan?C:A,t.info.fan){let e=t.section.getBoundingClientRect();k.uBox.value=[e.left,e.top,Math.min(G,e.right),e.bottom]}else k.uBox.value=R;B=!0,i.render(z.ringScene,z.camera)}}O=B;let D=z.marks.material.uniforms;for(let t of(D.uView.value=u,D.uRatio.value=s,D.uT.value=V,Q=!1,e)){let e=t.info.ring.marks;if(!e||e[0]<=0&&e[1]<=0||h.rings<=0)continue;let a=function(e,t){let a=e.section.getBoundingClientRect();if(a.bottom<=0||a.top>=J||!e.info.stage.offsetWidth)return null;let o=e.info.area.getBoundingClientRect(),n=e.info.stage.getBoundingClientRect(),r=n.width/e.info.stage.offsetWidth,l=Math.max(.6,Math.min(1,o.width/956)),i=n.left+n.width/2,s=n.top+n.height/2;if(e.info.fan){let a=Math.hypot(o.right-i,o.bottom-s),n=e.info.ring.needle??[-90,1],r=o.right+244*l,u=o.bottom+86*l;return[1,[r,u,Math.atan2(s-u,i-r),414*l],[0,l,t[0],t[1]],[n[0],n[1],0,0],[a,o.right,o.bottom,0]]}let u=e.info.ring.row;if(!u||!u[0])return null;let d=u[0]*r*1.08,f=u[1]*r*1.08*.9,c=Math.hypot(d,f),p=d/c,h=f/c,m=u[2]*r/2+24,g=u[3]??0,v=Math.min(1,Math.max(0,(Math.abs(g)-.4)/.1));return[0,[i-h*m,s+p*m,p,h],[+c+60,l,t[0],t[1]],[g*c,1-v*v*(3-2*v),0,0],[o.right-312*l,o.top+6,l,0]]}(t,e);if(!a)continue;D.uKind.value=a[0],D.uA.value=a[1],D.uB.value=a[2],D.uC.value=a[3],D.uE.value=a[4];let o=t.section.getBoundingClientRect(),n=0===a[0]?Math.max(o.left,t.info.area.getBoundingClientRect().left):o.left;D.uBox.value=0===a[0]?[n,o.top,Math.min(G,o.right),o.bottom]:[-1e5,-1e5,1e5,1e5],i.render(z.markScene,z.camera),Q=!0}return y}(a,e)&&(s=!0),(O||Q)&&W()?s=!0:U=0,1>I(e)&&(s=!0),g&&(s=!0),a))(function(e,t){let a,{info:n,cards:r,sizes:l}=e,s=n.stage.getBoundingClientRect(),u=e.section.getBoundingClientRect();if(u.bottom<=0||u.top>=J||!n.stage.offsetWidth)return!1;let d=s.width/n.stage.offsetWidth,f=s.left+s.width/2,c=s.top+s.height/2,p=Number(getComputedStyle(e.works).opacity),h=X.getPixelRatio(),m="marquee"!==n.mode||n.fan?0:64,g=[s.left*h,s.right*h,m*d*h],v=[0,0,0],x=n.perspective()*d;x>0?(e.persp.projectionMatrix.makePerspective(-f/x,(G-f)*1/x,c/x,-(J-c)/x,1,6*x),e.persp.projectionMatrixInverse.copy(e.persp.projectionMatrix).invert(),e.persp.position.set(0,0,x),e.persp.updateMatrixWorld(),a=e.persp):(Object.assign(e.ortho,{left:-f,right:G-f,top:c,bottom:-(J-c),near:.1,far:2e4}),e.ortho.position.set(0,0,1e4),e.ortho.updateProjectionMatrix(),e.ortho.updateMatrixWorld(),a=e.ortho),e.group.scale.setScalar(d),e.group.updateMatrix();let b=!eo?.matches||"dragging"in n.stage.dataset?null:n.stage.querySelector(".scene-card:hover"),w=!1;n.poses.map((e,t)=>t).sort((e,t)=>n.poses[e].order-n.poses[t].order).forEach((e,a)=>{let s=n.poses[e],u=r[e],{w:d,h:f}=l[e],c=s.on&&d>0;if(u.face.visible=u.shadow.visible=u.floor.visible=c,u.reflect.visible=c&&s.lit>0,!c)return;let h=+(n.cards[e]===b);if(h!==u.hover.to){let e=ef(u,t);u.hover={from:e,to:h,start:t},1===h&&(u.rest=t)}let m=ef(u,t);m!==u.hover.to&&(w=!0);let x=s.scale??1,y=new o.kn4().makeTranslation(s.x,-(s.y??0),s.z).multiply(ed.makeRotationZ(-(s.roll??0)*i)).multiply(ed.makeRotationY(s.turn*i)).multiply(ed.makeScale(x,x,1)),k=new o.kn4().makeRotationY(-16*i*s.side*m),S=new o.kn4().multiplyMatrices(y,k),M=s.blur,B=2*M+22;u.face.matrix.copy(S).multiply(eu.makeScale(d+2*B,f+2*B,1));let A=u.face.material.uniforms;A.uQuad.value=[d+2*B,f+2*B],A.uSize.value=[d,f],A.uBlur.value=M,A.uB.value=s.b,A.uLit.value=[s.lit,+("ring"===n.mode)];let C=u.rest?t-u.rest:1/0;if(C<700){w=!0;let e=C/700;A.uSheen.value=[-.1+1.2*e*e*(3-2*e),.22*Math.sin(Math.PI*e)]}else u.rest=0,A.uSheen.value=[0,0];let R=60+B;u.shadow.matrix.copy(S).multiply(eu.makeTranslation(10,-18,0)).multiply(ed.makeScale(d+2*R,f+2*R,1));let q=u.shadow.material.uniforms;q.uQuad.value=[d+2*R,f+2*R],q.uSize.value=[d,f],q.uB.value=s.b;let T=.9*d*(1+.15*m);u.floor.matrix.copy(y).multiply(eu.makeTranslation(0,-(f/2+16),0)).multiply(ed.makeScale(T,24,1));let L=u.floor.material.uniforms;L.uQuad.value=[T,24],L.uOpacity.value=s.b*(1-.3*m);let z=.25*f;u.reflect.matrix.copy(S).multiply(eu.makeTranslation(0,-(f/2+28+z/2),0)).multiply(ed.makeScale(d,z,1));let F=u.reflect.material.uniforms;for(let[e,t]of(F.uQuad.value=[d,z],F.uOpacity.value=s.b*s.lit,[u.shadow,u.floor,u.reflect,u.face].entries())){t.renderOrder=4*a+e;let o=t.material.uniforms;o.uAlpha.value=p,o.uFade.value=g,o.uFadeY.value=v}});let y=X,k=n.fan?0:Math.max(0,u.top),S=Math.min(J,u.bottom),M=n.fan?0:Math.max(0,u.left);return y.setScissor(M,J-S,(n.fan?G:Math.min(G,u.right))-M,S-k),y.setScissorTest(!0),y.render(e.scene,a),y.setScissorTest(!1),w})(t,e)&&(s=!0);s&&en()}function ep(e){for(let t of(ee.delete(e),e.resize.disconnect(),e.info.stage.removeEventListener("pointerover",e.onHover),e.info.stage.removeEventListener("pointerout",e.onHover),delete e.info.stage.dataset.gl,e.cards))ei(t),t.face.material.dispose(),t.shadow.material.dispose(),t.floor.material.dispose(),t.reflect.material.dispose()}function eh(e){let t=function(){if(X||Z)return X;try{o.ppV.enabled=!1;let e=document.createElement("canvas");e.setAttribute("aria-hidden","true"),e.className="scene-canvas";let t=new n.JeP({canvas:e,antialias:!0,alpha:!0,powerPreference:"high-performance"});t.autoClear=!1,t.setClearColor(new o.Q1f(921104),0),t.setPixelRatio(Math.min(devicePixelRatio,2)),document.body.append(e);let a=()=>{G=e.clientWidth,J=e.clientHeight,t.setPixelRatio(Math.min(devicePixelRatio,2)),t.setSize(G,J,!1),en()};a(),new ResizeObserver(a).observe(e),addEventListener("scroll",en,{passive:!0}),(0,l.GN)(en),addEventListener("pointermove",e=>{if("mouse"!==e.pointerType||!eo?.matches||!W())return;let t=m[m.length-1],a=performance.now();(!t||Math.hypot(e.clientX-t.x,e.clientY-t.y)>=12||a-t.at>50)&&(m.push({x:e.clientX,y:e.clientY,at:a}),m.length>16&&m.shift()),h.mouse=[e.clientX,e.clientY],en()},{passive:!0}),document.documentElement.addEventListener("pointerleave",()=>{let e=h.mouse;e[0]>-1e4&&m.push({x:e[0],y:e[1],at:performance.now()}),m.length>16&&m.shift(),h.mouse=[-1e5,-1e5],en()}),e.addEventListener("webglcontextlost",e=>{e.preventDefault(),function(){for(let e of(Z=!0,cancelAnimationFrame($),$=0,[...ee]))ep(e);X?.domElement.remove(),X?.dispose(),X=null,z=null,delete document.documentElement.dataset.glBg}()}),X=t,(0,r.GS)(en),D?.addEventListener("change",en);let i=performance.now();return Y=document.documentElement.hasAttribute("data-opened")?i:Math.max(i,2400),document.documentElement.dataset.glBg="",t}catch{return Z=!0,null}}();if(!t)return null;let a=new o.Z58,i=new o.YJl;i.matrixAutoUpdate=!0,a.add(i);let s=e.colors.map(el);for(let e of s)i.add(e.shadow,e.floor,e.reflect,e.face);let u=e.cards.map(()=>({w:0,h:0})),d=()=>{e.cards.forEach((e,t)=>u[t]={w:e?.offsetWidth??0,h:e?.offsetHeight??0}),en()},f={info:e,section:e.area.closest("section")??e.area,works:e.area.parentElement??e.area,scene:a,group:i,persp:new o.ubm,ortho:new o.qUd,cards:s,sizes:u,resize:new ResizeObserver(d),onHover:en};return d(),f.resize.observe(e.area),e.stage.addEventListener("pointerover",f.onHover),e.stage.addEventListener("pointerout",f.onHover),ee.add(f),t.domElement.style.visibility="",es(f,!0),Promise.all(f.cards.filter(e=>e.loading).map(e=>e.loading.decode().catch(()=>{}))).then(()=>requestAnimationFrame(()=>{if(ee.has(f)){for(let e of et.splice(0))e();e.stage.dataset.gl="",en()}})),en(),{dirty:en,ringLevel:()=>E.get(f)??0,ringSet:e=>E.set(f,e),ringCenter:()=>F(f),destroy(){ee.has(f)&&(ep(f),!ee.size&&X&&(X.domElement.style.visibility="hidden"))}}}}}]);