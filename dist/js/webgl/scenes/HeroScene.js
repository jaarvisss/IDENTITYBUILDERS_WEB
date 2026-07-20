import * as THREE from 'three';

export function setupHeroScene(scene, camera, materials) {

  const genesisGroup = new THREE.Group();
  scene.add(genesisGroup);

  const coreGroup = new THREE.Group();
  genesisGroup.add(coreGroup);

  const blockCount = 4;
  const coreBlocks = [];
  for (let i = 0; i < blockCount; i++) {
    const w = 0.6;
    const h = 0.25;
    const d = 0.6;
    const boxGeo = new THREE.BoxGeometry(w, h, d);
    const blockMesh = new THREE.Mesh(boxGeo, materials.ceramic);
    blockMesh.position.y = -0.7 + i * 0.45;
    coreGroup.add(blockMesh);

    if (i < blockCount - 1) {
      const jointGeo = new THREE.CylinderGeometry(0.2, 0.2, 0.2, 16);
      const jointMesh = new THREE.Mesh(jointGeo, materials.aluminium);
      jointMesh.position.y = -0.7 + i * 0.45 + 0.225;
      coreGroup.add(jointMesh);
    }
    coreBlocks.push(blockMesh);
  }

  const wingGroup = new THREE.Group();
  genesisGroup.add(wingGroup);
  const wings = [];
  const wingCount = 3;
  for (let i = 0; i < wingCount; i++) {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, -1.2, 0),
      new THREE.Vector3(1.3 + i * 0.15, -0.4, 0.3),
      new THREE.Vector3(1.4, 0.4, -0.2),
      new THREE.Vector3(0.8, 1.2, 0.4),
      new THREE.Vector3(0, 1.5, 0)
    ]);
    const tubeGeo = new THREE.TubeGeometry(curve, 64, 0.06, 12, false);
    const wingMesh = new THREE.Mesh(tubeGeo, materials.glass);
    wingMesh.rotation.y = (i / wingCount) * Math.PI * 2;
    wingGroup.add(wingMesh);
    wings.push(wingMesh);
  }

  const energyGroup = new THREE.Group();
  genesisGroup.add(energyGroup);
  const channels = [];
  const channelCount = 4;
  for (let i = 0; i < channelCount; i++) {
    const angle = (i / channelCount) * Math.PI * 2;
    const radius = 0.32;
    const shaftGeo = new THREE.CylinderGeometry(0.015, 0.015, 1.8, 8);
    const shaftMesh = new THREE.Mesh(shaftGeo, materials.champagne);
    shaftMesh.position.set(Math.cos(angle) * radius, 0, Math.sin(angle) * radius);
    energyGroup.add(shaftMesh);
    channels.push(shaftMesh);
  }

  const panelGroup = new THREE.Group();
  genesisGroup.add(panelGroup);

  const panels = [];
  const panelSpecs = [
    { type: 'web', name: 'Web Dev Matrix', color: 0x67F0C8 },
    { type: 'mobile', name: 'Mobile Node', color: 0x53B8FF },
    { type: 'ai', name: 'Cognitive Engine', color: 0x67F0C8 },
    { type: 'dashboard', name: 'Analytics Platform', color: 0x53B8FF }
  ];

  panelSpecs.forEach((spec, idx) => {
    const angle = (idx / panelSpecs.length) * Math.PI * 2;
    const dir = new THREE.Vector3(Math.cos(angle), 0, Math.sin(angle));

    const pAssembly = new THREE.Group();
    panelGroup.add(pAssembly);

    const baseSlate = new THREE.Mesh(
      new THREE.BoxGeometry(0.55, 0.8, 0.03),
      materials.glass
    );
    pAssembly.add(baseSlate);

    const frameGeo = new THREE.BoxGeometry(0.57, 0.82, 0.035);
    const frameLines = new THREE.LineSegments(
      new THREE.WireframeGeometry(frameGeo)
    );
    frameLines.material = materials.aluminium;
    pAssembly.add(frameLines);

    const internalGroup = new THREE.Group();
    pAssembly.add(internalGroup);

    if (spec.type === 'web') {

      for (let x = 0; x < 2; x++) {
        for (let y = 0; y < 2; y++) {
          const m = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.18, 0.01), materials.champagne);
          m.position.set(-0.12 + x * 0.24, -0.15 + y * 0.3, 0.01);
          internalGroup.add(m);
        }
      }
    } else if (spec.type === 'mobile') {

      const phoneMat = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.5, 0.01), materials.ceramic);
      phoneMat.position.set(0, 0, 0.01);
      internalGroup.add(phoneMat);

      const screenMat = new THREE.Mesh(new THREE.BoxGeometry(0.20, 0.44, 0.012), materials.champagne);
      screenMat.position.set(0, 0, 0.015);
      internalGroup.add(screenMat);
    } else if (spec.type === 'ai') {

      const n1 = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 8), materials.champagne);
      n1.position.set(-0.15, -0.15, 0.01);
      const n2 = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 8), materials.aluminium);
      n2.position.set(0.15, 0, 0.01);
      const n3 = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 8), materials.champagne);
      n3.position.set(-0.15, 0.15, 0.01);

      internalGroup.add(n1, n2, n3);
    } else if (spec.type === 'dashboard') {

      for (let i = 0; i < 3; i++) {
        const bar = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.15 + i * 0.12, 0.01), materials.champagne);
        bar.position.set(-0.12 + i * 0.12, -0.1, 0.01);
        internalGroup.add(bar);
      }
    }

    panels.push({
      group: pAssembly,
      dir: dir,
      baseRotY: angle + Math.PI / 2
    });
  });

  const sparkCount = 30;
  const sparkGeo = new THREE.SphereGeometry(0.015, 6, 6);
  const sparkGroup = new THREE.Group();
  genesisGroup.add(sparkGroup);
  const sparks = [];
  for (let i = 0; i < sparkCount; i++) {
    const sparkMesh = new THREE.Mesh(sparkGeo, materials.champagne);
    sparkGroup.add(sparkMesh);
    sparks.push({
      mesh: sparkMesh,
      channelIdx: i % channelCount,
      progress: Math.random(),
      speed: 0.005 + Math.random() * 0.01
    });
  }

  return (time, mouse) => {

    coreGroup.rotation.y = time * 0.12;
    wingGroup.rotation.y = -time * 0.08;

    const breathe = 1.0 + Math.sin(time * 0.6) * 0.04;
    wingGroup.scale.set(breathe, breathe, breathe);

    sparks.forEach(s => {
      s.progress += s.speed;
      if (s.progress > 1.0) s.progress = 0;

      const angle = (s.channelIdx / channelCount) * Math.PI * 2;
      const radius = 0.32;
      const x = Math.cos(angle) * radius;
      const z = Math.sin(angle) * radius;
      const y = -0.9 + s.progress * 1.8; 

      s.mesh.position.set(x, y, z);
    });

    panels.forEach((p, idx) => {

      const phase = (time * 0.5 + idx * (Math.PI / 2)) % (Math.PI * 2);
      let slideOut = 0;

      if (phase > 0 && phase < Math.PI) {
        slideOut = Math.sin(phase) * 1.3; 
      }

      p.group.position.set(
        p.dir.x * slideOut,
        p.dir.y * slideOut + Math.sin(time * 1.2 + idx) * 0.04, 
        p.dir.z * slideOut
      );

      p.group.rotation.y = p.baseRotY + slideOut * 0.15;
    });

    const targetRX = mouse.y * 0.15;
    const targetRY = mouse.x * 0.15;
    genesisGroup.rotation.x += (targetRX - genesisGroup.rotation.x) * 0.05;
    genesisGroup.rotation.z += (targetRY - genesisGroup.rotation.z) * 0.05;
  };
}
