import {
  AdditiveBlending,
  BufferAttribute,
  BufferGeometry,
  Group,
  Mesh,
  Points,
  ShaderMaterial,
  Vector2,
} from 'three'
import {
  createKnot,
  fragment,
  knotRotation,
  rotateKnot,
  vertex,
  type Aim,
  type Finish,
} from './knot'

// Evaluate the same trefoil as the tube, with a moving frame perpendicular
// to its tangent. Only the time and transition uniforms change each frame.
const flowVertex = `
uniform float time, scatter;
uniform vec2 resolution;
varying vec3 tint;
varying float intensity;
const float tau=6.2831853;
void main(){
  float u=position.x, lane=position.y, seed=position.z;
  bool shell=lane<0.;
  float phase=fract((shell ? u+time*.032 : time*.055-u)+abs(lane)*.21);
  float a=tau*phase;
  vec3 center=vec3(sin(a)+2.*sin(2.*a),cos(a)-2.*cos(2.*a),-1.03*sin(3.*a));
  vec3 tangent=normalize(vec3(cos(a)+4.*cos(2.*a),-sin(a)+4.*sin(2.*a),-3.09*cos(3.*a)));
  vec3 axis=normalize(vec3(-tangent.y,tangent.x,0.));
  float angle=2.*a+.65*sin(3.*a+time*.7)-time*.68;
  float radius, size, light;
  if(shell){
    // Rows of points billow like a woven surface. During the scan, lift
    // them off the glass before they settle into the new silhouette.
    angle+=lane*tau+.055*sin(6.*a+time*1.8+12.*lane);
    radius=.67+.08*cos(3.*angle-4.*a)+.045*sin(7.*a+time);
    radius+=sin(scatter*3.141593)*seed*.56;
    size=3.6+seed*2.6;
    #ifdef COMPACT
      size*=1.32;
    #endif
    light=(.45+.55*seed)*(.63+.37*cos(4.*angle-6.*a+time));
  }else{
    // Three filaments, each with a bright leading point and a diffuse wake.
    float dust=step(3.,lane);
    float trail=mod(lane,3.);
    float head=pow(1.-u,8.);
    float spread=(seed-.5)*dust;
    angle+=trail*tau/3.+spread*1.4;
    radius=.98+.10*sin(5.*a-time)+spread*.85;
    size=mix(4.+head*5.,4.+seed*6.,dust);
    light=mix(.18+.51*head,.16+.52*seed,dust);
    if(u==0. && dust==0.) { size=24.; light=3.; }
  }
  vec3 normal=axis*cos(angle)+cross(tangent,axis)*sin(angle);
  vec4 view=modelViewMatrix*vec4(center+radius*normal,1.);
  gl_Position=projectionMatrix*view;
  vec2 ndc=abs(gl_Position.xy/gl_Position.w);
  float fade=1.-smoothstep(.91,1.,max(ndc.x,ndc.y));
  float depth=clamp((view.z+15.)*.21,0.,1.);
  float hue=.5+.5*sin(3.*a+angle+.35*time);
  tint=mix(vec3(.28,.24,1.),vec3(.12,.88,1.),hue);
  if(shell){
    float facing=clamp(dot(normalMatrix*normal,normalize(-view.xyz)),-1.,1.);
    light*=smoothstep(-.2,.35,view.y+.24*view.x+mix(-4.8,4.8,scatter));
    light*=.22+.78*smoothstep(-.4,.4,facing);
    tint+=vec3(.35,.45,.5)*pow(1.-abs(facing),3.);
  }
  intensity=light*fade*(.42+.85*depth);
  gl_PointSize=max(2.,size*resolution.y/640.*(12.6/-view.z));
}`

const flowFragment = `
varying vec3 tint;
varying float intensity;
void main(){
  vec2 p=gl_PointCoord*2.-1.;
  float r2=dot(p,p);
  float halo=max(0.,1.-r2);
  float glow=intensity*(.24*halo*halo+exp(-13.*r2));
  gl_FragColor=vec4(tint*glow,glow*.72);
}`

export function createKnotScene(compact = false) {
  const root = new Group()
  root.rotation.set(...knotRotation)
  const uniforms = {
    time: { value: 0 },
    meshMix: { value: 0 },
    scatter: { value: 0 },
    resolution: { value: new Vector2() },
  }
  const surface = new Mesh(
    createKnot(compact),
    new ShaderMaterial({ uniforms, vertexShader: vertex, fragmentShader: fragment }),
  )

  const samples = compact ? 640 : 1024
  const rows = compact ? 28 : 40
  const trails = 6 * samples
  const ambient = trails + (compact ? 360 : 750)
  const count = ambient + rows * samples
  const data = new BufferAttribute(new Float32Array(count * 3), 3)
  // Pack curve position, strand and a deterministic size variation. Keep
  // the dense shell last so glass and wireframe skip those vertices.
  for (let i = 0; i < count; i++) {
    const seed = (i * 0.618033989) % 1
    if (i < trails) {
      data.setXYZ(i, Math.floor(i / 3) / (samples * 2), i % 3, seed)
    } else if (i < ambient) {
      data.setXYZ(i, (i * 0.414213562) % 1, 3 + (i % 3), seed)
    } else {
      const j = i - ambient
      data.setXYZ(i, (j % samples) / samples, -(1 + Math.floor(j / samples)) / rows, seed)
    }
  }
  const geometry = new BufferGeometry()
  geometry.setAttribute('position', data)
  const flow = new Points(
    geometry,
    new ShaderMaterial({
      uniforms,
      defines: compact ? { COMPACT: 1 } : {},
      vertexShader: flowVertex,
      fragmentShader: flowFragment,
      transparent: true,
      depthWrite: false,
      blending: AdditiveBlending,
      premultipliedAlpha: true,
    }),
  )
  // The buffer holds curve parameters, not world-space bounds.
  flow.frustumCulled = false
  flow.onBeforeRender = (renderer) => renderer.getDrawingBufferSize(uniforms.resolution.value)
  root.add(surface, flow)

  function update(aim: Aim, dt: number, paused: boolean, finish: Finish) {
    const { time, meshMix, scatter } = uniforms
    if (!paused) time.value += dt
    const wire = finish === 'wireframe'
    const particles = finish === 'particles'
    const step = dt * 1.4
    meshMix.value = wire ? Math.min(1, meshMix.value + step) : Math.max(0, meshMix.value - step)
    scatter.value = particles ? Math.min(1, scatter.value + step) : Math.max(0, scatter.value - step)
    surface.visible = scatter.value < 1
    geometry.setDrawRange(0, scatter.value > 0 ? count : ambient)
    root.position.y = 0.075 * Math.sin(time.value * 1.2)
    const rotating = rotateKnot(root.rotation, aim, dt, time.value)
    return rotating || meshMix.value !== Number(wire) || scatter.value !== Number(particles)
  }

  function dispose() {
    surface.geometry.dispose()
    surface.material.dispose()
    geometry.dispose()
    flow.material.dispose()
  }
  return { root, update, dispose }
}
