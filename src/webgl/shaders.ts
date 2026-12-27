export const halftoneVertex = /* glsl */`
varying vec3 vNormal; varying vec3 vWorld;
void main(){ vNormal=normalize(normalMatrix*normal); vec4 world=modelMatrix*vec4(position,1.0); vWorld=world.xyz; gl_Position=projectionMatrix*viewMatrix*world; }
`;

export const halftoneFragment = /* glsl */`
uniform vec3 uColor; uniform float uTime; uniform float uDensity; varying vec3 vNormal; varying vec3 vWorld;
float hash(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453123); }
void main(){ float fresnel=pow(1.0-max(dot(normalize(vNormal),vec3(0.,0.,1.)),0.),2.0); vec2 cell=fract(vWorld.xy*uDensity)-.5; float dotInk=step(length(cell),.23+fresnel*.18); float grain=hash(gl_FragCoord.xy+uTime*.01)*.12; vec3 ink=mix(uColor*.16,uColor, dotInk); gl_FragColor=vec4(ink+grain+fresnel*uColor*.5,1.); }
`;

export const fresnelFragment = /* glsl */`
uniform vec3 uColor; uniform float uTime; varying vec3 vNormal; varying vec3 vWorld;
void main(){ float edge=pow(1.0-abs(dot(normalize(vNormal),vec3(0.,0.,1.))),3.0); float scan=smoothstep(.44,.5,fract((vWorld.y+uTime*.2)*18.)); gl_FragColor=vec4(uColor*(edge+scan*.12),edge*.9+scan*.08); }
`;

export const ribbonVertex = /* glsl */`
uniform float uTime; uniform float uWarp; varying float vLine;
void main(){ vec3 p=position; p.x+=sin(p.z*.8+uTime*2.)*.16*uWarp; p.y+=cos(p.z*.5+uTime)*.12*uWarp; vLine=uv.x; gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.); }
`;

export const ribbonFragment = /* glsl */`
uniform vec3 uColor; varying float vLine;
void main(){ float edge=smoothstep(0.,.16,vLine)*smoothstep(1.,.84,vLine); gl_FragColor=vec4(uColor,edge*.82); }
`;

