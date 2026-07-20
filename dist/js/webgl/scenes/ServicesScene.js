import * as THREE from 'three';

export function setupWebDevScene(scene, camera, materials) {
  const webGroup = new THREE.Group();
  scene.add(webGroup);

  const core = new THREE.Mesh(new THREE.SphereGeometry(0.38, 32, 32), materials.gold);
  webGroup.add(core);

  const ring1 = new THREE.Mesh(new THREE.TorusGeometry(1.4, 0.03, 8, 64), materials.champagne);
  ring1.rotation.x = Math.PI / 2;
  webGroup.add(ring1);

  const faceGeo = new THREE.BoxGeometry(0.9, 0.9, 0.04);
  const faces = [];

  for (let i = 0; i < 6; i++) {

    const mat = (i % 2 === 0) ? materials.ceramic : materials.champagne;
    const faceMesh = new THREE.Mesh(faceGeo, mat);

    const wireMat = new THREE.LineBasicMaterial({ color: 0x53B8FF, transparent: true, opacity: 0.3 });
    const wire = new THREE.LineSegments(new THREE.WireframeGeometry(faceGeo), wireMat);
    faceMesh.add(wire);

    webGroup.add(faceMesh);
    faces.push(faceMesh);
  }

  return (time, mouse) => {
    webGroup.rotation.y = time * 0.18;
    webGroup.rotation.x = time * 0.08;

    ring1.rotation.y = time * 0.5;
    core.rotation.y = -time * 0.4;

    const openOffset = Math.abs(Math.sin(time * 0.4)) * 0.8;

    faces[0].position.set(0, 0, 0.5 + openOffset); 
    faces[1].position.set(0, 0, -(0.5 + openOffset)); 
    faces[2].position.set(0, 0.5 + openOffset, 0); 
    faces[2].rotation.x = Math.PI / 2;
    faces[3].position.set(0, -(0.5 + openOffset), 0); 
    faces[3].rotation.x = Math.PI / 2;
    faces[4].position.set(0.5 + openOffset, 0, 0); 
    faces[4].rotation.y = Math.PI / 2;
    faces[5].position.set(-(0.5 + openOffset), 0, 0); 
    faces[5].rotation.y = Math.PI / 2;

    const targetRX = mouse.y * 0.15;
    const targetRY = mouse.x * 0.15;
    webGroup.rotation.x += (targetRX - webGroup.rotation.x) * 0.05;
    webGroup.rotation.z += (targetRY - webGroup.rotation.z) * 0.05;
  };
}

export function setupWebAppScene(scene, camera, materials) {
  const uiGroup = new THREE.Group();
  scene.add(uiGroup);

  const outerRing1 = new THREE.Mesh(new THREE.TorusGeometry(1.6, 0.04, 8, 64), materials.champagne);
  const outerRing2 = new THREE.Mesh(new THREE.TorusGeometry(1.4, 0.03, 8, 64), materials.ceramic);
  outerRing1.rotation.x = Math.PI / 2;
  outerRing2.rotation.y = Math.PI / 2;
  uiGroup.add(outerRing1, outerRing2);

  const liquidGeo = new THREE.IcosahedronGeometry(1.0, 4);
  const liquidPos = liquidGeo.attributes.position.clone();

  const liquidMesh = new THREE.Mesh(liquidGeo, materials.gold);
  uiGroup.add(liquidMesh);

  const shellMat = new THREE.MeshStandardMaterial({
    color: 0x67F0C8,
    wireframe: true,
    transparent: true,
    opacity: 0.8,
    roughness: 0.15,
    metalness: 0.95
  });
  const shellMesh = new THREE.Mesh(liquidGeo, shellMat);
  shellMesh.scale.set(1.08, 1.08, 1.08);
  uiGroup.add(shellMesh);

  return (time, mouse) => {
    uiGroup.rotation.y = time * 0.12;
    uiGroup.rotation.x = time * 0.08;

    outerRing1.rotation.y = time * 0.3;
    outerRing2.rotation.x = -time * 0.4;

    const posAttr = liquidGeo.attributes.position;
    const initialPos = liquidPos;
    const vertex = new THREE.Vector3();

    for (let i = 0; i < posAttr.count; i++) {
      vertex.fromBufferAttribute(initialPos, i);
      const wave = Math.sin(vertex.x * 2.3 + time * 1.3) * 
                   Math.cos(vertex.y * 2.3 + time * 1.0) * 
                   Math.sin(vertex.z * 2.3 + time * 1.5);

      const factor = 1.0 + wave * 0.22;
      vertex.multiplyScalar(factor);
      posAttr.setXYZ(i, vertex.x, vertex.y, vertex.z);
    }

    posAttr.needsUpdate = true;
    liquidGeo.computeVertexNormals();

    const targetRX = mouse.y * 0.15;
    const targetRY = mouse.x * 0.15;
    uiGroup.rotation.x += (targetRX - uiGroup.rotation.x) * 0.05;
    uiGroup.rotation.z += (targetRY - uiGroup.rotation.z) * 0.05;
  };
}

export function setupMobileDevScene(scene, camera, materials) {
  const appGroup = new THREE.Group();
  scene.add(appGroup);

  const bodyGeo = new THREE.BoxGeometry(1.2, 2.2, 0.12);
  const phoneBody = new THREE.Mesh(bodyGeo, materials.ceramic);
  appGroup.add(phoneBody);

  const bezelGeo = new THREE.BoxGeometry(1.26, 2.26, 0.08);
  const bezelMesh = new THREE.Mesh(bezelGeo, materials.champagne);
  bezelMesh.position.set(0, 0, -0.04);
  appGroup.add(bezelMesh);

  const screenContentGroup = new THREE.Group();
  appGroup.add(screenContentGroup);

  const block1 = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.35, 0.08), materials.gold); 
  block1.position.set(0, 0.6, 0.12);

  const block2 = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.35, 0.08), materials.champagne); 
  block2.position.set(0, 0.08, 0.12);

  const block3 = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.45, 0.08), materials.gold); 
  block3.position.set(0, -0.48, 0.12);

  screenContentGroup.add(block1, block2, block3);

  const notch = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.08, 0.04), materials.champagne);
  notch.position.set(0, 0.95, 0.08);
  appGroup.add(notch);

  return (time, mouse) => {
    appGroup.rotation.y = Math.sin(time * 0.5) * 0.35;
    appGroup.rotation.x = 0.15 + Math.cos(time * 0.3) * 0.08;
    appGroup.position.y = Math.sin(time * 0.7) * 0.12;

    block1.position.z = 0.12 + Math.sin(time * 2.0) * 0.03;
    block2.position.z = 0.12 + Math.cos(time * 1.8) * 0.03;
    block3.position.z = 0.12 + Math.sin(time * 1.5) * 0.03;

    const targetRX = mouse.y * 0.15;
    const targetRY = mouse.x * 0.15;
    appGroup.rotation.x += (targetRX - appGroup.rotation.x) * 0.05;
    appGroup.rotation.z += (targetRY - appGroup.rotation.z) * 0.05;
  };
}

export function setupAIScene(scene, camera, materials) {
  const aiGroup = new THREE.Group();
  scene.add(aiGroup);

  const core = new THREE.Mesh(new THREE.SphereGeometry(0.48, 32, 32), materials.ceramic);
  const coreShell = new THREE.Mesh(new THREE.SphereGeometry(0.52, 16, 16), new THREE.MeshBasicMaterial({
    color: 0x53B8FF,
    wireframe: true,
    transparent: true,
    opacity: 0.4
  }));
  aiGroup.add(core, coreShell);

  const nodes = [];
  const nodeGeo = new THREE.SphereGeometry(0.14, 16, 16);
  const nodeCoords = [
    [0, 1.1, 0], [0.8, 0.3, 0.6], [-0.8, 0.3, -0.6],
    [0.6, -0.6, 0.5], [-0.6, -0.6, -0.5], [0, -1.1, 0]
  ];

  nodeCoords.forEach((coords, idx) => {

    const mat = (idx % 2 === 0) ? materials.champagne : materials.gold;
    const node = new THREE.Mesh(nodeGeo, mat);
    node.position.set(...coords);
    aiGroup.add(node);
    nodes.push(node);
  });

  const lineMaterial = new THREE.LineBasicMaterial({
    color: 0x53B8FF,
    transparent: true,
    opacity: 0.5,
    linewidth: 2
  });

  const connectionsGeo = new THREE.BufferGeometry();
  const linePoints = [];
  for (let i = 0; i < nodeCoords.length; i++) {
    for (let j = i + 1; j < nodeCoords.length; j++) {
      if (Math.random() > 0.3) {
        linePoints.push(new THREE.Vector3(...nodeCoords[i]));
        linePoints.push(new THREE.Vector3(...nodeCoords[j]));
      }
    }
  }
  connectionsGeo.setFromPoints(linePoints);
  const neuralNetworkLines = new THREE.LineSegments(connectionsGeo, lineMaterial);
  aiGroup.add(neuralNetworkLines);

  return (time, mouse) => {
    aiGroup.rotation.y = time * 0.2;
    aiGroup.rotation.x = Math.sin(time * 0.25) * 0.15;

    coreShell.rotation.y = -time * 0.4;
    coreShell.rotation.x = time * 0.2;

    nodes.forEach((n, idx) => {
      const pulse = 1.0 + Math.sin(time * 2.0 + idx) * 0.12;
      n.scale.set(pulse, pulse, pulse);
    });

    const targetRX = mouse.y * 0.15;
    const targetRY = mouse.x * 0.15;
    aiGroup.rotation.x += (targetRX - aiGroup.rotation.x) * 0.05;
    aiGroup.rotation.z += (targetRY - aiGroup.rotation.z) * 0.05;
  };
}

export function setupMarketingScene(scene, camera, materials) {
  const marketingGroup = new THREE.Group();
  scene.add(marketingGroup);

  const centerCore = new THREE.Mesh(new THREE.SphereGeometry(0.35, 32, 32), materials.gold);
  marketingGroup.add(centerCore);

  const mParticleCount = 60;
  const mParticleGeo = new THREE.SphereGeometry(0.06, 16, 16);
  const marketingParticles = [];

  for (let i = 0; i < mParticleCount; i++) {

    const mat = (i % 2 === 0) ? materials.ceramic : materials.champagne;
    const pMesh = new THREE.Mesh(mParticleGeo, mat);
    marketingGroup.add(pMesh);

    marketingParticles.push({
      mesh: pMesh,
      angle: (i / mParticleCount) * Math.PI * 4,
      radius: 0.75 + (i % 3) * 0.12,
      height: (i / mParticleCount - 0.5) * 2.0,
      speed: 0.015 + (i % 2) * 0.005
    });
  }

  return (time, mouse) => {
    marketingGroup.rotation.y = time * 0.1;
    centerCore.rotation.y = -time * 0.3;

    marketingParticles.forEach(p => {
      p.angle += p.speed;
      const rad = p.radius + Math.sin(time * 1.2 + p.angle) * 0.15;
      p.mesh.position.x = Math.cos(p.angle) * rad;
      p.mesh.position.z = Math.sin(p.angle) * rad;
      p.mesh.position.y = p.height + Math.cos(time * 0.6 + p.angle * 2.0) * 0.2;
    });

    const targetRX = mouse.y * 0.15;
    const targetRY = mouse.x * 0.15;
    marketingGroup.rotation.x += (targetRX - marketingGroup.rotation.x) * 0.05;
    marketingGroup.rotation.z += (targetRY - marketingGroup.rotation.z) * 0.05;
  };
}
