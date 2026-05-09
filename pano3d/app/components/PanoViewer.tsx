'use client';

import { Canvas, useLoader } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import { useEffect } from 'react';
import * as THREE from 'three';

function Scene({ dataUrl }: { dataUrl: string }) {
  const texture = useLoader(THREE.TextureLoader, dataUrl);

  useEffect(() => {
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.needsUpdate = true;
  }, [texture]);

  return (
    <mesh>
      <sphereGeometry args={[500, 60, 40]} />
      <meshBasicMaterial map={texture} side={THREE.BackSide} />
    </mesh>
  );
}

export default function PanoViewer({ imageBase64 }: { imageBase64: string; onClose?: () => void }) {
  const dataUrl = `data:image/png;base64,${imageBase64}`;

  return (
    <Canvas className="fixed inset-0" camera={{ position: [0, 0, 0.1], fov: 75 }}>
      <Scene dataUrl={dataUrl} />
      <OrbitControls enableZoom={true} enablePan={false} rotateSpeed={-0.3} />
    </Canvas>
  );
}
