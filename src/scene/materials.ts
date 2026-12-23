import * as THREE from 'three'

export function atmosphereMaterial(color: string, power = 3.2, intensity = 1.2) {
  return new THREE.ShaderMaterial({
    uniforms: { uColor: { value: new THREE.Color(color) }, uPower: { value: power }, uI: { value: intensity } },
    vertexShader: `varying vec3 vN; varying vec3 vV;
      void main(){ vec4 mv = modelViewMatrix * vec4(position,1.0); vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix * mv; }`,
    fragmentShader: `uniform vec3 uColor; uniform float uPower; uniform float uI; varying vec3 vN; varying vec3 vV;
      void main(){ float f = pow(1.0 - abs(dot(vN, vV)), uPower); gl_FragColor = vec4(uColor * uI, f); }`,
    transparent: true, blending: THREE.AdditiveBlending, side: THREE.BackSide, depthWrite: false,
  })
}

export function diskMaterial(inner: number, outer: number) {
  return new THREE.ShaderMaterial({
    uniforms: { uTime: { value: 0 }, uIn: { value: inner }, uOut: { value: outer } },
    vertexShader: `varying vec2 vP; void main(){ vP = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
    fragmentShader: `uniform float uTime; uniform float uIn; uniform float uOut; varying vec2 vP;
      void main(){
        float r = length(vP); float a = atan(vP.y, vP.x);
        float t = clamp((r - uIn) / (uOut - uIn), 0.0, 1.0);
        float swirl = sin(a*5.0 - uTime*1.6/(0.4+t) + t*9.0)*0.5+0.5;
        float fine = sin(a*23.0 + t*46.0 - uTime*2.4/(0.3+t))*0.5+0.5;
        float heat = pow(1.0 - t, 1.5);
        vec3 col = mix(vec3(1.0,0.30,0.04), vec3(1.0,0.92,0.65), heat);
        float dop = 0.45 + 0.75*(0.5+0.5*cos(a + 0.9));
        float alpha = smoothstep(0.0,0.07,t) * (1.0 - smoothstep(0.7,1.0,t));
        alpha *= 0.30 + 0.70*(swirl*0.55 + fine*0.45);
        gl_FragColor = vec4(col * dop * 1.7, alpha);
      }`,
    transparent: true, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, depthWrite: false,
  })
}

export function beamMaterial(color: string) {
  return new THREE.ShaderMaterial({
    uniforms: { uColor: { value: new THREE.Color(color) } },
    vertexShader: `varying float vY; varying vec3 vN; varying vec3 vV; void main(){ vY = uv.y; vec4 mv = modelViewMatrix * vec4(position,1.0); vN = normalize(normalMatrix*normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix*mv; }`,
    fragmentShader: `uniform vec3 uColor; varying float vY; varying vec3 vN; varying vec3 vV;
      void main(){ float edge = pow(abs(dot(vN, vV)), 1.5); float fall = pow(1.0 - vY, 1.2); gl_FragColor = vec4(uColor * 1.6, edge * fall * 0.55); }`,
    transparent: true, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, depthWrite: false,
  })
}
