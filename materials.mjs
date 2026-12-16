import * as T from "./vendor/three.module.js";

// Sample local surfaces before skinning so grain follows the limbs. The same
// hand-painted atlas supplies the village, the meadow and first-person kit.
export function materials(onLoad) {
  const atlas = new T.TextureLoader().load("assets/surfaces.png", onLoad);
  atlas.anisotropy = 4;
  const cache = new Map();
  function finish(root, mode) {
    root.traverse((mesh) => {
      if (!mesh.isMesh || !mesh.material.isMeshLambertMaterial) return;
      if (!cache.has(mode)) {
        const prop = mode === "prop",
          stone = mode === "village";
        const mat = new T.MeshPhongMaterial({
          vertexColors: true,
          side: T.DoubleSide,
          specular: stone ? 0x17191b : 0x595859,
          shininess: stone ? 9 : 23,
        });
        const previous = mesh.material.onBeforeCompile;
        mat.customProgramCacheKey = () => mode;
        mat.onBeforeCompile = (shader) => {
          if (prop) previous(shader);
          shader.uniforms.atlas = { value: atlas };
          shader.vertexShader =
            "varying vec3 localP; varying vec3 localN;\n" +
            shader.vertexShader.replace(
              "#include <begin_vertex>",
              `
       #include <begin_vertex>
       localP=position;localN=normal;
     `,
            );
          shader.fragmentShader =
            "uniform sampler2D atlas; varying vec3 localP;varying vec3 localN;\n" +
            shader.fragmentShader
              .replace(
                "#include <color_fragment>",
                `
       #include <color_fragment>
       vec3 n=abs(localN);
       vec2 coord=n.y>max(n.x,n.z)?localP.xz:(n.x>n.z?localP.zy:localP.xy);
       vec3 base=diffuseColor.rgb;
       float metal=step(.89*base.r,base.b)*step(base.r*.96,base.g);
       float wood=step(base.g*1.52,base.r)*step(base.b*1.75,base.g);
       vec2 uv=abs(fract(coord*${stone ? ".17" : prop ? "2.6" : "1.1"}+.14)*2.-1.)*.478+.011;
       vec3 tex=texture2D(atlas,uv+vec2(.5*wood,0.)).rgb;
       float grain=dot(tex,vec3(.56,.28,.16))*(2.05+.61*wood);
       float grime=texture2D(atlas,uv+vec2(.5,.5)).r;
       diffuseColor.rgb*=clamp(${stone ? "grain*.92+grime*.6" : "grain*.35+grime*.95+.29"},.29,1.65);
       diffuseColor.rgb*=${stone ? ".75+.25*smoothstep(0.,.8,localP.y)" : "1."};
     `,
              )
              .replace(
                "#include <specularmap_fragment>",
                `
       #include <specularmap_fragment>
       specularStrength*=mix(.12,1.,metal)*clamp(grain,.45,1.1);
     `,
              )
              .replace(
                "#include <opaque_fragment>",
                `
       float fres=pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),3.);
       outgoingLight+=fres*vec3(.22,.165,.087)*(.3+metal);
       #include <opaque_fragment>
     `,
              );
          if (prop) {
            // Keep wear fixed in model space even as the hand turns. Light
            // catches the high points of the grain and the metal fittings.
            shader.fragmentShader = shader.fragmentShader
              .replace("vec3 base=diffuseColor.rgb;", `
                coord=localP.xy+vec2(.52,-.87)*localP.z;
                vec3 base=diffuseColor.rgb;
              `)
              .replace("#include <normal_fragment_maps>", `
                #include <normal_fragment_maps>
                vec2 detailUV=abs(fract(coord*7.2+.23)*2.-1.)*.47+.012;
                vec3 detail=texture2D(atlas,detailUV+vec2(.5,.5)).rgb;
                float pore=dot(detail,vec3(.34,.49,.17));
                float fleck=texture2D(atlas,detailUV+vec2(.5,0.)).g;
                float grainHeight=clamp((grime-.35)*1.45+(pore-.32)*.7+(fleck-.34)*.46,-.48,.48);
                float trim=smoothstep(.32,.6,base.r)*smoothstep(.3,.5,base.g/max(.001,base.r));
                float polished=max(trim,metal);
                diffuseColor.rgb*=.89+grainHeight*.93;
                diffuseColor.rgb+=vec3(.15,.117,.085)*smoothstep(.28,.48,grainHeight);
                diffuseColor.rgb=mix(diffuseColor.rgb,vec3(dot(diffuseColor.rgb,vec3(.22,.67,.11))),.105);
                vec3 slope=vec3(dFdx(grainHeight),dFdy(grainHeight),0.);
                normal=normalize(normal-slope*(1.1-.55*polished));
                specularStrength=(.25+polished*.86)*clamp(.68+grainHeight*1.6,.1,1.2);
              `);
          }
        };
        cache.set(mode, mat);
      }
      mesh.material = cache.get(mode);
    });
    return root;
  }
  return { atlas, finish };
}
