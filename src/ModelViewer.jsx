
import { useEffect, useState } from "react";
import { Canvas } from "@react-three/fiber";
import { OrbitControls, Box } from "@react-three/drei";
import { STLLoader } from "three/examples/jsm/loaders/STLLoader.js";
import { OBJLoader } from "three/examples/jsm/loaders/OBJLoader.js";
import * as THREE from "three";

function ModelViewer({ file }) {
  const [model, setModel] = useState(null);

  useEffect(() => {
    if (!file) {
      setModel(null);
      return;
    }

    let objectUrl = null;

    const isLocalFile = file instanceof File;

    const url = isLocalFile
      ? (objectUrl = URL.createObjectURL(file))
      : file.url;

    const fileName = isLocalFile ? file.name : file.name;
    const isSTL = fileName.toLowerCase().endsWith(".stl");

    const loader = isSTL ? new STLLoader() : new OBJLoader();

    loader.load(
      url,
      (loadedModel) => {
        if (isSTL) {
          loadedModel.center();

          const mesh = new THREE.Mesh(
            loadedModel,
            new THREE.MeshStandardMaterial({
              color: "#ff765e"
            })
          );

          setModel(mesh);
        } else {
          const box = new THREE.Box3().setFromObject(loadedModel);
          const center = box.getCenter(new THREE.Vector3());

          loadedModel.position.sub(center);
          setModel(loadedModel);
        }
      },
      undefined,
      (error) => {
        console.error("Model loading failed:", error);
      }
    );

    return () => {
      if (objectUrl) {
        URL.revokeObjectURL(objectUrl);
      }
    };
  }, [file]);

  return (
    <div style={{ width: "100%", height: "400px" }}>
      <Canvas camera={{ position: [3, 3, 3] }}>
        <ambientLight intensity={1} />
        <directionalLight position={[5, 5, 5]} />

        {model ? (
          <primitive object={model} />
        ) : (
          <Box args={[1.5, 1.5, 1.5]}>
            <meshStandardMaterial color="#ff765e" />
          </Box>
        )}

        <OrbitControls />
      </Canvas>
    </div>
  );
}

export default ModelViewer;
