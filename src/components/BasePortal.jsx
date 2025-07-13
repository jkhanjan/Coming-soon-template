import React, { useRef, useMemo, useState, useEffect } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import * as THREE from "three";
import { Bloom, BrightnessContrast, EffectComposer } from "@react-three/postprocessing";

const FractalMaterial = () => {
  const materialRef = useRef();

  // Create the shader material
  const material = useMemo(() => {
    return new THREE.ShaderMaterial({
      uniforms: {
        iTime: { value: 0 },
        iResolution: { value: new THREE.Vector2(1024, 1024) },
      },
      vertexShader: `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        #define PI 3.14159265359
        #define TWO_PI 6.28318530718
        #define HALF_PI 1.57079632679
        
        uniform float iTime;
        uniform vec2 iResolution;
        varying vec2 vUv;

        vec3 mod289(vec3 x) {
          return x - floor(x * (1.0 / 289.0)) * 289.0;
        }
        vec4 mod289(vec4 x) {
          return x - floor(x * (1.0 / 289.0)) * 289.0;
        }
        vec4 permute(vec4 x) {
             return mod289(((x*34.0)+1.0)*x);
        }
        vec4 taylorInvSqrt(vec4 r)
        {
          return 1.79284291400159 - 0.85373472095314 * r;
        }
        float snoise(vec3 v)
          {
          const vec2  C = vec2(1.0/6.0, 1.0/3.0) ;
          const vec4  D = vec4(0.0, 0.5, 1.0, 2.0);

          vec3 i  = floor(v + dot(v, C.yyy) );
          vec3 x0 =   v - i + dot(i, C.xxx) ;
          vec3 g = step(x0.yzx, x0.xyz);
          vec3 l = 1.0 - g;
          vec3 i1 = min( g.xyz, l.zxy );
          vec3 i2 = max( g.xyz, l.zxy );
          vec3 x1 = x0 - i1 + C.xxx;
          vec3 x2 = x0 - i2 + C.yyy; // 2.0*C.x = 1/3 = C.y
          vec3 x3 = x0 - D.yyy;      // -1.0+3.0*C.x = -0.5 = -D.y

          i = mod289(i);
          vec4 p = permute( permute( permute(
                     i.z + vec4(0.0, i1.z, i2.z, 1.0 ))
                   + i.y + vec4(0.0, i1.y, i2.y, 1.0 ))
                   + i.x + vec4(0.0, i1.x, i2.x, 1.0 ));
                   
        // The ring size 17*17 = 289 is close to a multiple of 49 (49*6 = 294)
          float n_ = 0.142857142857; // 1.0/7.0
          vec3  ns = n_ * D.wyz - D.xzx;
          vec4 j = p - 49.0 * floor(p * ns.z * ns.z);  //  mod(p,7*7)
          vec4 x_ = floor(j * ns.z);
          vec4 y_ = floor(j - 7.0 * x_ );    // mod(j,N)
          vec4 x = x_ *ns.x + ns.yyyy;
          vec4 y = y_ *ns.x + ns.yyyy;
          vec4 h = 1.0 - abs(x) - abs(y);
          vec4 b0 = vec4( x.xy, y.xy );
          vec4 b1 = vec4( x.zw, y.zw );
          vec4 s0 = floor(b0)*2.0 + 1.0;
          vec4 s1 = floor(b1)*2.0 + 1.0;
          vec4 sh = -step(h, vec4(0.0));
          vec4 a0 = b0.xzyw + s0.xzyw*sh.xxyy ;
          vec4 a1 = b1.xzyw + s1.xzyw*sh.zzww ;
          vec3 p0 = vec3(a0.xy,h.x);
          vec3 p1 = vec3(a0.zw,h.y);
          vec3 p2 = vec3(a1.xy,h.z);
          vec3 p3 = vec3(a1.zw,h.w);
        //Normalise gradients
          vec4 norm = taylorInvSqrt(vec4(dot(p0,p0), dot(p1,p1), dot(p2, p2), dot(p3,p3)));
          p0 *= norm.x;
          p1 *= norm.y;
          p2 *= norm.z;
          p3 *= norm.w;
        // Mix final noise value
          vec4 m = max(0.6 - vec4(dot(x0,x0), dot(x1,x1), dot(x2,x2), dot(x3,x3)), 0.0);
          m = m * m;
          return 42.0 * dot( m*m, vec4( dot(p0,x0), dot(p1,x1),
                                        dot(p2,x2), dot(p3,x3) ) );
          }
        float fbm3d(vec3 x, const in int it) {
            float v = 0.0;
            float a = 0.6;
            vec3 shift = vec3(100);
            
            for (int i = 0; i < 32; ++i) {
                if(i<it) {
                    v += a * snoise(x);
                    x = x * 2.0 + shift;
                    a *= 0.5;
                }
            }
            return v;
        }

        void main() {
            float t = iTime * 0.5;
            
            // Convert from UV coordinates to Shadertoy-style coordinates
            vec2 fragCoord = vUv * iResolution;
            vec2 uv = (fragCoord - 0.5 * iResolution.xy) / iResolution.y;
            
            vec2 st = vec2(
                length(uv) * 1.5,
                atan(uv.y, uv.x)
            );
            
            st.y += st.x * 1.1;
                
            float x = fbm3d(
                vec3(
                    sin(st.y),
                    cos(st.y),
                    pow(st.x, 0.3) + t * 0.2
                ),
                3
            );
            float y = fbm3d(
                vec3(
                    cos(1.0 - st.y),
                    sin(1.0 - st.y),
                    pow(st.x, 0.5) + t * 0.1
                ),
                4
            );
            
            float r = fbm3d(
                vec3(
                    x,
                    y,
                    st.x + t * 0.4
                ),
                5
            );
            r = fbm3d(
                vec3(
                    r - x,
                    r - y,
                    r + t * 0.3
                ),
                6
            );
            
            float c = (r + st.x * 5.0) / 6.5;
            
            gl_FragColor = vec4(
                smoothstep(0.01, 1.2, c),
                smoothstep(0.0, 0.6, c),
                smoothstep(0.0, 0.2, c),
                1.0
            );
        }
      `,
      side: THREE.DoubleSide,
      transparent: true,
    });
  }, []);

  // Update time uniform
  useFrame((state) => {
    if (materialRef.current) {
      materialRef.current.uniforms.iTime.value = state.clock.elapsedTime;
    }
  });

  return <primitive object={material} ref={materialRef} />;
};

const GlowingRing = () => {
  const ringRef = useRef();
  const torusRef = useRef();
  const circleRef = useRef();
  const [animationProgress, setAnimationProgress] = useState(0);
  
  // Animation parameters
  const animationDuration = 2.0; // 2 seconds
  const targetTorusScale = 1.0;
  const targetCircleScale = 1.0;
  
  useEffect(() => {
    // Reset animation on component mount
    setAnimationProgress(0);
  }, []);

  useFrame((state) => {
    const elapsed = state.clock.elapsedTime;
    const progress = Math.min(elapsed / animationDuration, 1);
    setAnimationProgress(progress);
    const easeOut = 1 - Math.pow(1 - progress, 4);
    
    if (torusRef.current) {
      const scale = easeOut * targetTorusScale;
      torusRef.current.scale.set(scale, scale, scale);
    }
    
    if (circleRef.current) {
      const scale = easeOut * targetCircleScale;
      circleRef.current.scale.set(scale, scale, scale);
      
      // Add rotation animation to the circle
      circleRef.current.rotation.z = elapsed * 0.2; // Rotate around Z-axis
    }
  });

  return (
    <group ref={ringRef} rotation={[-Math.PI / 2, 0, 0]}>
      <mesh ref={torusRef}>
        <torusGeometry args={[2.0, 0.13, 16, 64]} />
        <meshBasicMaterial color={"#bbfcfc"} side={THREE.DoubleSide} />
      </mesh>
      
      <mesh ref={circleRef} position={[0, 0, 0.01]}>
        <circleGeometry args={[1.9, 32]} />
        <FractalMaterial />
      </mesh>
    </group>
  );
};

const BasePortal = () => {
  return (
    <div style={{ width: "100vw", height: "100vh", background: "#0a0a0a" }}>
      <Canvas camera={{ position: [0, 1.3, 4], fov: 65 }}>
        <GlowingRing />
        <EffectComposer>
          <Bloom
            intensity={1.0}
            luminanceThreshold={0.0}
            luminanceSmoothing={0.1}
            height={0}
            width={0}
            kernelSize={0.1}
            mipmapBlur={true}
          />
          <BrightnessContrast
            brightness={-0.25}
            contrast={0}
          />
        </EffectComposer>
        <OrbitControls />
      </Canvas>
    </div>
  );
};

export default BasePortal;