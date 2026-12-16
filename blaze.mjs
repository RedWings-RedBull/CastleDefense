import * as T from "./vendor/three.module.js";

// Wind shears the hotter layers upward. The rising column transitions from
// incandescent gas to dark smoke, with independent fronts around the eaves.
const geometry = new T.PlaneGeometry(1, 1);
function plume(seed) {
  const mat = new T.ShaderMaterial({
    uniforms: {
      clock: { value: 0 },
      seed: { value: seed },
      strength: { value: 1 },
    },
    transparent: true,
    depthWrite: false,
    side: T.DoubleSide,
    vertexShader: `varying vec2 v;
  void main(){
    v=uv;
    vec4 p=modelViewMatrix*vec4(0.,0.,0.,1.);
    p.xyz+=vec3(position.xy*vec2(length(modelMatrix[0].xyz),length(modelMatrix[1].xyz)),0.);
    gl_Position=projectionMatrix*p;
  }`,
    fragmentShader: `varying vec2 v;
  uniform float clock, seed, strength;
  float hash(vec2 p){
   vec3 h=fract(p.xyx*vec3(.1031,.1030,.0973));
   h+=dot(h,h.yzx+33.33);
   return fract((h.x+h.y)*h.z);
  }
  float noise(vec2 p){
   vec2 i=floor(p), f=fract(p);
   f=f*f*(3.-2.*f);
   return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1)),f.x),f.y);
  }
  float fbm(vec2 p){
   return .51*noise(p)+.27*noise(p*2.1+seed)+.14*noise(p*4.6)+.08*noise(p*9.1);
  }
  void main(){
   float t=clock*1.75+seed;
   float y=v.y;
   vec2 p=vec2(2.*v.x-1.,y);
   float wind=fbm(vec2(y*3.-t*.32,seed+t*.23));
   p.x-=.54*y*y+(wind-.5)*(.17+y);
   float eddy=fbm(vec2(p.x*4.+seed,y*6.-t));
   float heat=fbm(vec2(p.x*5.+eddy+seed,y*7.-t*1.8));
   float shell=abs(p.x)*1.24+(y*1.76)/strength;
   float a=1.05-shell+(eddy-.5)*1.04+(heat-.52)*.92;
   float h=smoothstep(-.08,.13,a);
   float coal=max(0.,a);
   vec3 flame=mix(vec3(.84,.115,.014),vec3(1.,.51,.038),smoothstep(.03,.38,coal));
   flame=mix(flame,vec3(1.,.98,.65),smoothstep(.31,.8,coal));
   float smoke=smoothstep(.29,.78,eddy+heat*.28)*smoothstep(.13,.39,y)*(1.-smoothstep(.47,1.,y))*(1.-smoothstep(.12,.79,abs(p.x)));
   float edge=smoothstep(0.,.09,y)*(1.-smoothstep(.77,.98,abs(v.x*2.-1.)));
   vec3 rgb=mix(vec3(.076,.069,.07)+vec3(.16,.149,.14)*eddy,flame,h);
   gl_FragColor=vec4(rgb,edge*max(smoke*.82,h*.95));
  }`,
  });
  return new T.Mesh(geometry, mat);
}
export function fire() {
  const root = new T.Group();
  for (let i = 0; i < 6; i++) root.add(plume(7.184 * i + 0.31));
  return root;
}
export function burn(root, b, time) {
  root.visible = true;
  root.position.set(b.x, b.height * 0.5, b.z);
  for (const [i, o] of root.children.entries()) {
    const crown = i === 5;
    const h = crown ? 6.6 : 3.8 + b.fire * 1.85;
    const a = i * 1.25664 + b.id;
    const r = crown ? 0 : 1.39;
    o.position.set(
      Math.sin(a) * r,
      crown ? h * 0.46 + b.height * 0.37 : h * 0.5 - b.height * 0.37,
      Math.cos(a) * r,
    );
    o.scale.set(crown ? 4.7 : 2.43, h, 1);
    o.material.uniforms.clock.value = time + b.id * 12;
    o.material.uniforms.strength.value = 0.58 + 0.45 * b.fire;
  }
}
