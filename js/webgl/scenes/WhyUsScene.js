import * as THREE from 'three';

export function setupWhyUsScene(scene, camera, materials) {
  const whyGroup = new THREE.Group();
  whyGroup.scale.set(2.2, 2.2, 2.2);
  scene.add(whyGroup);

  const plinthGeo = new THREE.BoxGeometry(2.0, 0.1, 2.0);
  const plinthMesh = new THREE.Mesh(plinthGeo, materials.ceramic);
  plinthMesh.position.y = -1.2;
  whyGroup.add(plinthMesh);

  const stratColumn = new THREE.Mesh(
    new THREE.BoxGeometry(0.3, 1.8, 0.3),
    materials.aluminium
  );
  stratColumn.position.set(-0.45, -0.25, -0.45);
  whyGroup.add(stratColumn);

  const trustArch = new THREE.Mesh(
    new THREE.TorusGeometry(0.45, 0.07, 16, 50, Math.PI),
    materials.glass
  );
  trustArch.position.set(-0.45, 0.65, -0.45);
  trustArch.rotation.z = Math.PI; 
  whyGroup.add(trustArch);

  const towerGroup = new THREE.Group();
  towerGroup.position.set(0.45, -0.25, 0.45);
  whyGroup.add(towerGroup);

  const centralConduit = new THREE.Mesh(
    new THREE.CylinderGeometry(0.04, 0.04, 1.8, 16),
    materials.champagne
  );
  towerGroup.add(centralConduit);

  const rings = [];
  for (let i = 0; i < 3; i++) {
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(0.35 - i * 0.08, 0.06, 12, 32),
      materials.ceramic
    );
    ring.position.y = -0.7 + i * 0.7;
    ring.rotation.x = Math.PI / 2;
    towerGroup.add(ring);
    rings.push(ring);
  }

  const wedgeGeo = new THREE.ConeGeometry(0.3, 1.0, 4);
  const wedgeMesh = new THREE.Mesh(wedgeGeo, materials.champagne);
  wedgeMesh.position.set(0, 0.1, 0);
  wedgeMesh.rotation.y = Math.PI / 4;
  whyGroup.add(wedgeMesh);

  const helixCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.9, -1.0, 0.9),
    new THREE.Vector3(0.9, -0.4, 0.9),
    new THREE.Vector3(0.9, 0.2, -0.9),
    new THREE.Vector3(-0.9, 0.8, -0.9),
    new THREE.Vector3(0, 1.3, 0)
  ]);
  const helixGeo = new THREE.TubeGeometry(helixCurve, 64, 0.05, 12, false);
  const helixMesh = new THREE.Mesh(helixGeo, materials.glass);
  whyGroup.add(helixMesh);

  return (time, mouse) => {

    whyGroup.rotation.y = time * 0.08;

    whyGroup.position.y = Math.sin(time * 0.8) * 0.08;

    rings.forEach((r, idx) => {
      r.rotation.z = time * (0.15 + idx * 0.1);
    });

    wedgeMesh.rotation.y = -time * 0.3 + Math.PI / 4;

    const targetRX = mouse.y * 0.15;
    const targetRY = mouse.x * 0.15;
    whyGroup.rotation.x += (targetRX - whyGroup.rotation.x) * 0.05;
    whyGroup.rotation.z += (targetRY - whyGroup.rotation.z) * 0.05;
  };
}
