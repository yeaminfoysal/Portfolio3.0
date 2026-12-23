/* Alternate YF banner, disabled while the trefoil knot is active.
import {
  AdditiveBlending,
  BoxGeometry,
  BufferGeometry,
  ExtrudeGeometry,
  Float32BufferAttribute,
  Group,
  MathUtils,
  Mesh,
  PlaneGeometry,
  Points,
  ShaderMaterial,
  Shape,
} from 'three'
import { mergeGeometries, toCreasedNormals } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { markOutlines } from './geometry'

export type Aim = { x: number; y: number; spin: number; dragging: boolean }

const rad = MathUtils.degToRad
const turn = Math.PI * 2
// Finish IDs select the corresponding branch of the shared fragment shader.
const metal = 0, glass = 1, light = 2, pearl = 3, sapphire = 4, graphite = 5

function finish(geometry: BufferGeometry, kind: number) {
  const values = new Float32Array(geometry.attributes.position.count).fill(kind)
  geometry.setAttribute('finish', new Float32BufferAttribute(values, 1))
  return geometry
}

function plate(shape: Shape, depth: number, bevel: number, z: number, kind: number, segments = 1) {
  const part = new ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: bevel > 0,
    bevelSize: bevel,
    bevelThickness: bevel,
    bevelSegments: 3,
    curveSegments: segments,
  })
  part.translate(0, 0, z - depth / 2)
  // Preserve the flat caps. Smoothing across them distorts the reflections
  // on the large triangular faces of the letters.
  const cap = part.attributes.normal.array.slice(0, part.groups[0].count * 3)
  toCreasedNormals(part, 0.56)
  part.attributes.normal.array.set(cap)
  return finish(part, kind)
}

function letters() {
  const parts = markOutlines.flatMap((points, i) => {
    const shape = new Shape()
    points.forEach(([x, y], j) => {
      const u = (x - 33) * 0.063 + (i ? 0.055 : -0.055)
      const v = (22 - y) * 0.063
      if (j === 0) shape.moveTo(u, v)
      else shape.lineTo(u, v)
    })
    shape.closePath()
    return [
      plate(shape, 0.4, 0.06, 0.11, i ? sapphire : pearl),
      plate(shape, 0.042, 0.012, -0.186, light),
      plate(shape, 0.17, 0.032, -0.34, graphite),
    ]
  })
  return mergeGeometries(parts)
}

// Build each moving ring as one draw call, including its engraved markings.
function rotor(inner: boolean, compact: boolean) {
  const parts: BufferGeometry[] = []
  function arc(
    r: number,
    width: number,
    start: number,
    end: number,
    z: number,
    depth: number,
    bevel: number,
    material: number,
  ) {
    const a = rad(start), b = rad(end)
    const shape = new Shape()
    shape.absarc(0, 0, r + width / 2, a, b, false)
    shape.absarc(0, 0, r - width / 2, b, a, true)
    shape.closePath()
    const steps = Math.max(4, Math.ceil((end - start) / (compact ? 6 : 3)))
    parts.push(plate(shape, depth, bevel, z, material, steps))
  }

  if (inner) {
    for (const a of [0, 180]) {
      arc(2.96, 0.082, a, a + 160, 0, 0.14, 0.022, metal)
      arc(2.89, 0.018, a, a + 88, 0, 0.1, 0, light)
      arc(2.96, 0.08, a + 163, a + 174, 0, 0.14, 0.018, glass)
    }
  } else {
    for (const a of [0, 180]) {
      arc(3.34, 0.28, a, a + 132, 0, 0.32, 0.045, glass)
      arc(3.34, 0.28, a + 135, a + 160, 0, 0.32, 0.04, metal)
      arc(3.34, 0.27, a + 163, a + 167, 0, 0.32, 0.025, graphite)
      arc(3.34, 0.27, a + 169, a + 171, 0, 0.32, 0.018, light)
      arc(3.14, 0.032, a + 2, a + 125, 0, 0.19, 0, light)
      arc(3.57, 0.038, a + 54, a + 175, -0.1, 0.085, 0.009, metal)
      for (let j = 0; j < 41; j++) {
        const major = j % 5 === 0
        const tick = new BoxGeometry(major ? 0.14 : 0.064, major ? 0.021 : 0.012, 0.008)
        tick.translate(3.34, 0, 0.208).rotateZ(rad(a + 5 + j * 3))
        parts.push(finish(tick.toNonIndexed(), major ? light : metal))
      }
    }
  }
  return mergeGeometries(parts)
}

const vertex = `
attribute float finish;
varying float vFinish;
varying vec3 vN, vP, vLocal, vNormal;
void main() {
  vFinish = finish;
  vLocal = position;
  vNormal = normal;
  vN = normalMatrix * normal;
  vec4 view = modelViewMatrix * vec4(position, 1.);
  vP = view.xyz;
  gl_Position = projectionMatrix * view;
}`

const fragment = `
uniform float meshMix, time;
varying float vFinish;
varying vec3 vN, vP, vLocal, vNormal;
float strip(float x, float midpoint, float width, float edge) {
  return 1. - smoothstep(width, width + edge, abs(x - midpoint));
}
vec3 studio(vec3 r) {
  float h = r.y + .35*r.x;
  float v = r.x - .2*r.y + .08*sin(time*.75);
  vec3 c = vec3(.004,.012,.04);
  c += vec3(.52,.7,1.) * strip(h,.62,.16,.22);
  c += vec3(2.5,2.8,3.) * strip(h,.56,.048,.032);
  c += vec3(.5,.68,1.) * strip(h,.39,.007,.019);
  c += vec3(.29,.52,.94) * strip(h,-.67,.14,.3);
  c += vec3(1.2,1.7,2.) * strip(h,-.74,.047,.028);
  c += vec3(.28,.45,1.) * strip(v,.56,.1,.24);
  c += vec3(1.5,2.,2.6) * strip(v,-.78,.07,.05);
  c += vec3(.33,.75,1.) * strip(v,-.59,.012,.037);
  c += vec3(.01,.11,1.) * strip(r.z,-.32,.22,.28);
  return c;
}
void main() {
  vec3 V = normalize(-vP), N = normalize(vN);
  float rim = pow(1. - max(0.,dot(N,V)), 3.);
  vec3 R = reflect(-V, N);
  vec3 env = studio(R);
  float u = vLocal.x, v = vLocal.y;
  float sweep = u - v*.56 + 3.8*sin(time*.62-.2);
  float front = smoothstep(.9, .999, abs(vNormal.z));
  float angle = atan(vLocal.y,vLocal.x);
  vec3 chrome = pow(env*vec3(.66,.67,.71),vec3(1.45)) + vec3(.004,.009,.022);
  vec3 blue = vec3(.0004,.003,.046) + env*vec3(.003,.034,.5);
  blue += vec3(.002,.23,1.5)*rim;
  vec3 col;
  if (vFinish < .5) {
    float glint = pow(.5+.5*sin(6.*angle+time*.36),4.);
    vec3 alloy = vec3(.74,.86,1.)*(.045+.38*glint+.46*pow(.5+.5*cos(4.*angle),3.));
    col = mix(chrome*.63,alloy+chrome*.065,front);
  } else if (vFinish < 1.5) {
    float r = length(vLocal.xy);
    float bands = pow(.5+.5*cos(10.*angle + 11.*r + time*.53), 5.);
    float flash = pow(.5+.5*sin(2.*angle+time*1.5),18.);
    vec3 face = vec3(.0006,.009,.115) + vec3(.002,.043,.78) * (bands + .28 + .28*sin(6.*angle));
    face += vec3(.014,.46,1.)*(.28+flash)*strip(r,3.23,.002,.036);
    face += vec3(.052,.27,.66)*flash;
    col = mix(blue*.55 + .09*chrome,face,front);
  } else if (vFinish < 2.5) {
    col = vec3(.14,.77,1.6) + .74*strip(sweep,0.,.2,.5);
  } else if (vFinish < 4.5) {
    // A brushed silver face and a translucent blue face share polished bevels.
    float grain = fract(52.982 * fract(dot(floor(gl_FragCoord.xy),vec2(.06711,.00584))));
    float highlight = strip(sweep,0.,.035,.76);
    float h = v - .29*u + .45*R.y + .28*sin(time*.73);
    vec3 silver = mix(vec3(.12,.24,.48),vec3(.78,.88,1.),smoothstep(-1.6,2.,h));
    silver *= 1. - .86*strip(h,-.53,.04,.72);
    silver += vec3(.32,.34,.37)*strip(h,.52,.025,.53) + .3*highlight;
    silver += .036*grain + vec3(.04,.09,.16)*strip(h,-1.27,.012,.04);
    vec3 crystal = mix(vec3(.0008,.009,.36),vec3(.01,.14,1.),smoothstep(-1.4,1.,h));
    crystal += vec3(.046,.26,.69)*highlight + vec3(.025,.31,.68)*strip(h,.48,.03,.48);
    crystal *= .56+.44*smoothstep(-1.15,.78,h);
    crystal += vec3(.004,.14,.6)*strip(h,-.67,.001,.16);
    crystal += .014*env + .007*grain;
    bool y = vFinish < 3.5;
    float edge = smoothstep(.03,.91,abs(vNormal.z));
    vec3 trim = (y ? chrome : blue + .13*chrome)*(.12+.72*edge);
    trim += vec3(.13,.43,1.)*strip(vLocal.z,-.069,.002,.09);
    col = mix(trim, y ? silver : crystal, front);
  } else {
    col = chrome*.3;
  }
  col += vec3(.018,.09,.39)*rim;
  if (meshMix > 0.) {
    vec3 n = abs(vNormal);
    vec2 grid = (n.z > .55 ? vLocal.xy : n.x > n.y ? vLocal.yz : vLocal.xz)*7.;
    vec2 px = max(fwidth(grid),vec2(.0001));
    vec2 d = abs(fract(grid-.5)-.5)/px;
    float wire = (1.-smoothstep(.08,1.1,min(d.x,d.y))) * (1.-smoothstep(.38,1.5,max(px.x,px.y)));
    vec3 ink = vec3(.002,.012,.09)+vec3(.02,.31,1.)*rim+vec3(.12,.65,1.)*wire;
    float scan = vP.y + vP.x*.24 + mix(-4.8,4.8,meshMix);
    col = mix(col,ink,smoothstep(-.13,.13,scan))
        + vec3(.16,.76,1.)*(1.-smoothstep(.02,.2,abs(scan)));
  }
  gl_FragColor = vec4(col,1.);
  #include <colorspace_fragment>
}`

// Camera-facing glints stay attached to the moving metal instead of the screen.
function glints() {
  const geometry = new PlaneGeometry(1.65, 1.65)
  const material = new ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: AdditiveBlending,
    vertexShader: `
      varying vec2 vUv;
      void main() {
        vUv = uv * 2. - 1.;
        vec4 center = modelViewMatrix * vec4(0.,0.,0.,1.);
        center.xy += position.xy;
        gl_Position = projectionMatrix * center;
      }`,
    fragmentShader: `
      varying vec2 vUv;
      void main() {
        float r = length(vUv);
        float flare = .62 * exp(-4.9*r) + 2.*exp(-18.*r);
        flare += .74*exp(-95.*abs(vUv.y)-3.*abs(vUv.x));
        flare += .51*exp(-110.*abs(vUv.x)-5.*abs(vUv.y));
        gl_FragColor = vec4(.5,.84,1.,flare*(1.-smoothstep(.64,1.,r)));
      }`,
  })
  return [1, -1].map((sign) => {
    const spark = new Mesh(geometry, material)
    spark.position.set(3.34 * sign, 0, 0.25)
    return spark
  })
}

function dust(time: { value: number }) {
  const points = new BufferGeometry()
  const positions = []
  for (let i = 0; i < 160; i++) {
    const angle = i * 2.4
    const radius = 1.6 + 2.1 * ((i * 0.371) % 1)
    positions.push(radius * Math.cos(angle), radius * Math.sin(angle), -0.8 + Math.sin(i) * 0.86)
  }
  points.setAttribute('position', new Float32BufferAttribute(positions, 3))
  const material = new ShaderMaterial({
    uniforms: { time },
    blending: AdditiveBlending,
    transparent: true,
    depthWrite: false,
    vertexShader: `
      uniform float time;
      varying float intensity;
      void main() {
        intensity = pow(.5+.5*sin(time*1.6+position.y*17.+position.x*13.),2.);
        gl_PointSize = 1.5 + 2.8*intensity;
        gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader: `
      varying float intensity;
      void main() {
        float spot = 1.-smoothstep(.04,.5,length(gl_PointCoord-.5));
        gl_FragColor = vec4(.33,.68,1.,spot*(.13+.62*intensity));
      }`,
  })
  return new Points(points, material)
}

export function createEmblem(compact = false) {
  const time = { value: 0 }
  const meshMix = { value: 0 }
  const material = new ShaderMaterial({
    uniforms: { time, meshMix },
    vertexShader: vertex,
    fragmentShader: fragment,
  })
  const root = new Group()
  const logo = new Mesh(letters(), material)
  const outer = new Mesh(rotor(false, compact), material)
  const inner = new Mesh(rotor(true, compact), material)
  const sparks = glints()
  const particles = dust(time)
  outer.add(...sparks)
  root.add(logo, inner, outer, particles)
  root.rotation.set(0.26, -0.4, 0.1)

  function update(aim: Aim, dt: number, paused: boolean, wireframe: boolean) {
    if (!paused) {
      time.value += dt
      // Settle at the nearest full turn so the letters face the visitor after a drag.
      if (!aim.dragging) {
        aim.spin = MathUtils.damp(aim.spin, Math.round(aim.spin / turn) * turn, 2.2, dt)
      }
    }
    const t = time.value
    meshMix.value = MathUtils.clamp(meshMix.value + (wireframe ? 1 : -1) * dt * 1.4, 0, 1)
    const r = root.rotation
    r.x = MathUtils.damp(r.x, 0.26 + 0.13 * aim.y + 0.13 * Math.sin(0.63 * t), 5, dt)
    r.y = MathUtils.damp(r.y, -0.4 + 0.21 * aim.x + 0.21 * Math.sin(0.49 * t) + aim.spin, 6, dt)
    r.z = 0.1 + 0.05 * Math.sin(0.45 * t)
    root.position.y = 0.08 * Math.sin(t * 0.93)
    outer.rotation.set(0.11 * Math.sin(0.52 * t), -0.1 * Math.cos(0.43 * t), 0.68 + 0.19 * t)
    inner.rotation.set(-0.36 + 0.16 * Math.sin(0.7 * t), 0.35 * Math.cos(0.43 * t), -1.2 - 0.32 * t)
    logo.position.set(0.08, 0, 0.16 + 0.09 * Math.sin(0.87 * t))
    particles.rotation.z = t * 0.058
  }

  function dispose() {
    material.dispose()
    for (const part of [logo, inner, outer]) part.geometry.dispose()
    sparks[0].geometry.dispose()
    sparks[0].material.dispose()
    particles.geometry.dispose()
    particles.material.dispose()
  }
  return { root, update, dispose, meshMix }
}
*/
