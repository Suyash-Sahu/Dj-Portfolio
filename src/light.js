import {
  WebGLRenderer,
  PerspectiveCamera,
  Scene,
  PlaneGeometry,
  Mesh,
  ShaderMaterial,
  AdditiveBlending,
  BufferGeometry,
  Float32BufferAttribute,
  Points,
  PointsMaterial,
} from 'three'

// Transparent, low-resolution volumetric light over the poster.
// Coordinates track the portal through object-fit cropping.
export function createLight(stage, gl) {
  const canvas = gl.canvas
  const renderer = new WebGLRenderer({ canvas, context: gl, alpha: true })
  renderer.setClearColor(0, 0)
  const scene = new Scene()
  const camera = new PerspectiveCamera(40, 1, 0.1, 30)
  camera.position.z = 6
  const height = 12 * Math.tan(Math.PI / 9)
  const uniforms = {
    time: { value: 0 },
    power: { value: 0.35 },
    bass: { value: 0 },
    aspect: { value: 1 },
  }
  const mat = new ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: AdditiveBlending,
    uniforms,
    vertexShader: `varying vec2 vUv;
    void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader: `varying vec2 vUv;
    uniform float time,power,bass,aspect;
    float hash(vec2 p){
      vec3 v=fract(vec3(p.xyx)*.1031);
      v+=dot(v,v.yzx+33.33);
      return fract((v.x+v.y)*v.z);
    }
    float noise(vec2 p){
      vec2 q=floor(p),f=fract(p);f=f*f*(3.-2.*f);
      return mix(mix(hash(q),hash(q+vec2(1,0)),f.x),mix(hash(q+vec2(0,1)),hash(q+1.),f.x),f.y);
    }
    void main(){
      vec2 p=(vUv-vec2(.75,.83))*vec2(aspect,1.);
      float d=max(0.,-p.y);
      float a=p.x/(d+.18);
      float rays=pow(max(.0,cos(a*12.+sin(time*.43)*1.3)),6.);
      float drift=noise(p*5.+vec2(time*.17,time*.04));
      float mist=noise(p*11.-vec2(time*.1,drift))*.35+drift*.65;
      float mask=smoothstep(-.12,.08,d-p.y)*(1.-smoothstep(.4,.8,d));
      float spread=.23+.38*power+d*.36;
      float haze=exp(-abs(p.x)/spread)*mist*(.7+.6*rays);
      float shaft=1.-smoothstep(.01,.085+power*.04,abs(p.x));
      float pulse=(.2+.45*power)*haze+.15*bass*(haze+shaft);
      float protect=smoothstep(.045,.21,abs(p.x)+max(.0,.36-d));
      gl_FragColor=vec4(mix(vec3(.35,.14,.99),vec3(.91,.2,.78),power*.64),pulse*mask*protect);
    }`,
  })
  const plane = new Mesh(new PlaneGeometry(1, 1), mat)
  scene.add(plane)
  const particles = new BufferGeometry()
  const coords = []
  for (let i = 0; i < 180; i++)
    coords.push((Math.random() - 0.28) * 6, (Math.random() - 0.5) * 4, Math.random() * 2 - 1)
  particles.setAttribute('position', new Float32BufferAttribute(coords, 3))
  const dust = new Points(
    particles,
    new PointsMaterial({
      size: 0.013,
      color: 0xc9abff,
      transparent: true,
      blending: AdditiveBlending,
      depthWrite: false,
    }),
  )
  scene.add(dust)
  canvas.setAttribute('aria-hidden', 'true')
  stage.append(canvas)
  const resize = new ResizeObserver(() => {
    const w = stage.clientWidth,
      h = stage.clientHeight
    const ratio = Math.min(0.72, 1050 / w)
    renderer.setSize(Math.round(w * ratio), Math.round(h * ratio), false)
    camera.aspect = uniforms.aspect.value = w / h
    camera.updateProjectionMatrix()
    plane.scale.set((height * w) / h, height, 1)
  })
  resize.observe(stage)
  let lost = false
  canvas.addEventListener('webglcontextlost', () => {
    lost = true
    canvas.hidden = true
  })
  return {
    draw(time, bass, energy) {
      if (lost) return
      uniforms.time.value = time
      uniforms.bass.value = bass
      uniforms.power.value += (energy - uniforms.power.value) * 0.12
      dust.rotation.z = time * 0.027
      dust.position.y = Math.sin(time * 0.35) * 0.27
      dust.material.opacity = 0.25 + energy * 0.48 + bass * 0.15
      renderer.render(scene, camera)
    },
  }
}
