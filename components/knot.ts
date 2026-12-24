import { Curve, MathUtils, TubeGeometry, Vector3, type Euler } from 'three'

// The poster and both live renderers start with the same camera and pose.
export const knotCamera = { position: [0, 0, 12.6] as [number, number, number], fov: 36 }
export const knotRotation: [number, number, number] = [0.1, Math.PI - 0.14, 0.52]

const tau = Math.PI * 2
class Trefoil extends Curve<Vector3> {
  constructor() {
    super()
  }
  getPoint(t: number, p = new Vector3()) {
    const a = tau * t
    return p.set(
      Math.sin(a) + 2 * Math.sin(2 * a),
      Math.cos(a) - 2 * Math.cos(2 * a),
      -1.03 * Math.sin(3 * a),
    )
  }
}

// Sweep a fluted, oval cross-section along the knot. Bake occlusion between
// strands once so the fragment shader can spend its time on reflections.
export function createKnot(compact = false) {
  const curve = new Trefoil()
  const rings = compact ? 180 : 288,
    sides = compact ? 48 : 80
  const tube = new TubeGeometry(curve, rings, 0.82, sides, true)
  const { position, uv } = tube.attributes
  // Preserve the original parametric coordinates for the inspection grid.
  // The sculpted surface repurposes uv for its material blend and occlusion.
  tube.setAttribute('surface', uv.clone())
  const centers = Array.from({ length: 60 }, (_, i) => curve.getPointAt(i / 60))
  const p = new Vector3()
  for (let i = 0; i <= rings; i++) {
    const u = i / rings
    const center = curve.getPointAt(u)
    const { normals, binormals } = tube
    for (let j = 0; j <= sides; j++) {
      const a = (j / sides) * tau,
        b = a + u * tau * 3
      const width =
        0.69 + 0.064 * Math.cos(2 * b) + 0.028 * Math.sin(4 * b) + 0.05 * Math.sin(u * tau * 6)
      p.copy(center)
        .addScaledVector(normals[i], -width * Math.cos(a))
        .addScaledVector(binormals[i], width * Math.sin(a))
      const k = i * (sides + 1) + j
      position.setXYZ(k, p.x, p.y, p.z)
      let near = 4
      centers.forEach((c, l) => {
        const d = Math.abs(u - l / centers.length)
        if (d > 0.09 && d < 0.91) near = Math.min(near, c.distanceToSquared(p))
      })
      uv.setXY(k, b, MathUtils.smoothstep(near, 0.8, 4))
    }
  }
  tube.computeVertexNormals()
  // Join the duplicate edge vertices for continuous mirror highlights.
  const n = tube.attributes.normal
  const weld = (a: number, b: number) => {
    p.set(n.getX(a) + n.getX(b), n.getY(a) + n.getY(b), n.getZ(a) + n.getZ(b)).normalize()
    n.setXYZ(a, p.x, p.y, p.z)
    n.setXYZ(b, p.x, p.y, p.z)
  }
  for (let i = 0; i <= rings; i++) weld(i * (sides + 1), i * (sides + 1) + sides)
  for (let i = 0; i <= sides; i++) weld(i, rings * (sides + 1) + i)
  return tube
}

export const vertex = `
attribute vec2 surface;
varying vec2 vGrid;
varying vec3 vN, vP;
varying vec2 vUV;
void main(){
  vUV=uv;
  vGrid=surface;
  vN=normalMatrix*normal;
  vec4 view=modelViewMatrix*vec4(position,1.);
  vP=view.xyz;
  gl_Position=projectionMatrix*view;
}`

// Analytic studio lights and a second, refracted environment sample give
// a polished glass appearance without transmission buffers or an HDR fetch.
export const fragment = `
uniform float meshMix;
uniform float scatter;
uniform float time;
varying vec2 vGrid;
varying vec3 vN, vP;
varying vec2 vUV;
float panel(float x,float center,float width,float edge){
  return 1.-smoothstep(width,width+edge,abs(x-center));
}
vec3 studio(vec3 r){
  float h=r.y+.18*r.x-.14*r.z;
  float side=r.x-.32*r.z;
  vec3 c=vec3(.004,.008,.024);
  c+=vec3(.48,.58,.85)*panel(h,.66,.17,.24);
  c+=vec3(.22,.3,.51)*panel(side,-.72,.08,.28);
  c+=vec3(.32,.42,.72)*panel(h,-.62,.17,.24);
  c+=vec3(1.8,1.95,2.2)*panel(h,.55,.057,.019);
  c+=vec3(.7,.82,1.)*panel(h,.41,.012,.017);
  c+=vec3(1.22,1.32,1.52)*panel(side,-.85,.042,.023);
  c+=vec3(.85,1.,1.25)*panel(side,.83,.075,.036);
  c+=vec3(.45,.65,1.)*panel(h,-.78,.026,.04);
  c+=vec3(.015,.055,.47)*panel(r.z,-.4,.12,.25);
  return c;
}
void main(){
  // A moving edge exposes the particles in the same depth buffer.
  float edge=vP.y+.24*vP.x+mix(-4.8,4.8,scatter);
  if(edge>0.) discard;
  vec3 V=normalize(-vP), N=normalize(vN);
  float facing=clamp(dot(N,V),0.,1.);
  float rim=pow(1.-facing,3.);
  float wave=sin(vUV.x+.3);
  float silver=smoothstep(.06,.12,wave);
  vec3 R=reflect(-V,N);
  vec3 T=refract(-V,N,.65);
  vec3 lights=studio(R);
  vec3 inside=studio(normalize(T+N*.53));
  float focus=sin(10.*T.y+3.*R.x+sin(vUV.x*4.));
  vec3 blue=vec3(.0004,.001,.028)+vec3(.001,.032,.82)*(inside.g+.052);
  blue+=vec3(.005,.32,1.15)*pow(max(0.,focus),5.)*(.57+rim);
  blue+=lights*vec3(.009,.045,.17)+vec3(.008,.25,1.1)*rim;
  blue+=vec3(.02,.37,1.6)*panel(wave,.02,.015,.05);
  blue+=vec3(.15,.7,1.)*panel(focus,.97,.005,.024)*inside.g;
  vec3 chrome=pow(lights*vec3(.86,.83,.81),vec3(1.58))+vec3(.002,.003,.01);
  vec3 col=mix(blue,chrome,silver);
  col*=.24+.76*vUV.y;
  col+=vec3(.32,.54,.99)*pow(1.-facing,10.);
  // Chase a narrow pool of light along the seam between glass and chrome.
  float pulse=pow(.5+.5*cos(18.849556*vGrid.x-2.1*time),12.);
  col+=vec3(.07,.62,1.3)*pulse*panel(wave,.05,.025,.33)*smoothstep(0.,1.,time);
  // Filter the grid in screen pixels so it stays clean along the silhouette.
  if(meshMix>0.) {
    vec2 grid=vGrid*vec2(108.,18.);
    vec2 px=max(fwidth(grid),vec2(.0001));
    vec2 d=abs(fract(grid-.5)-.5)/px;
    float wire=(1.-smoothstep(.12,1.05,min(d.x,d.y)))
        * (1.-smoothstep(.42,1.6,max(px.x,px.y)));
    vec3 ink=mix(vec3(.04,.18,1.),vec3(.38,.92,1.),.24+.76*facing);
    vec3 mesh=vec3(.002,.009,.052)+vec3(.01,.16,.75)*rim+ink*wire*(.42+.58*vUV.y);
    float scan=vP.y+vP.x*.24+mix(-4.8,4.8,meshMix);
    col=mix(col,mesh,smoothstep(-.13,.13,scan))
        +vec3(.16,.76,1.)*(1.-smoothstep(.02,.2,abs(scan)));
  }
  col+=vec3(.15,.65,1.)*smoothstep(-.28,0.,edge);
  gl_FragColor=vec4(col,1.);
  #include <colorspace_fragment>
}`

export type Aim = { x: number; y: number; spin: number }
export type Finish = 'glass' | 'wireframe' | 'particles'

export function rotateKnot(r: Euler, a: Aim, dt: number, t: number) {
  const [x, y, z] = knotRotation
  const pitch = x + 0.2 * a.y + 0.15 * Math.sin(0.32 * t)
  const yaw = y + 0.32 * a.x + 0.26 * Math.sin(0.27 * t) + a.spin
  r.x = MathUtils.damp(r.x, pitch, 5, dt)
  r.y = MathUtils.damp(r.y, yaw, 6, dt)
  r.z = z + 0.061 * t
  return Math.abs(pitch - r.x) + Math.abs(yaw - r.y) > 0.0001
}
