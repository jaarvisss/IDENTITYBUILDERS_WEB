import * as THREE from 'three';

export function setupEcosystemScene(scene, camera, materials) {
  const ecosystemGroup = new THREE.Group();
  scene.add(ecosystemGroup);

  camera.position.z = 7;

  const coreGroup = new THREE.Group();
  ecosystemGroup.add(coreGroup);

  const coreCore = new THREE.Mesh(new THREE.IcosahedronGeometry(0.6, 2), materials.gold);
  coreGroup.add(coreCore);

  const coreShell = new THREE.Mesh(new THREE.IcosahedronGeometry(0.8, 1), materials.glass);
  coreGroup.add(coreShell);

  const shardGroup = new THREE.Group();
  ecosystemGroup.add(shardGroup);

  const shardCount = 28;
  const shards = [];

  for (let i = 0; i < shardCount; i++) {

    const w = 0.15 + Math.random() * 0.35;
    const h = 0.05 + Math.random() * 0.15;
    const d = 0.15 + Math.random() * 0.35;

    const shardGeo = new THREE.BoxGeometry(w, h, d);
    const useGold = Math.random() > 0.8;
    const shardMesh = new THREE.Mesh(shardGeo, useGold ? materials.gold : materials.glass);

    const u = Math.random();
    const v = Math.random();
    const theta = u * 2.0 * Math.PI;
    const phi = Math.acos(2.0 * v - 1.0);

    const baseRadius = 1.6 + Math.random() * 0.6;
    const x = baseRadius * Math.sin(phi) * Math.cos(theta);
    const y = baseRadius * Math.sin(phi) * Math.sin(theta);
    const z = baseRadius * Math.cos(phi);

    shardMesh.position.set(x, y, z);

    shardMesh.rotation.set(Math.random() * Math.PI, Math.random() * Math.PI, 0);

    shardGroup.add(shardMesh);

    shards.push({
      mesh: shardMesh,
      theta: theta,
      phi: phi,
      baseRadius: baseRadius,
      rotSpeed: new THREE.Vector3(
        (Math.random() - 0.5) * 0.5,
        (Math.random() - 0.5) * 0.5,
        0
      ),
      pulseOffset: Math.random() * Math.PI * 2,
      pulseSpeed: 0.3 + Math.random() * 0.4
    });
  }

  const dustCount = 100;
  const dustGeo = new THREE.SphereGeometry(0.015, 6, 6);
  const dustGroup = new THREE.Group();
  ecosystemGroup.add(dustGroup);

  const dustParticles = [];
  for (let i = 0; i < dustCount; i++) {
    const dMesh = new THREE.Mesh(dustGeo, Math.random() > 0.5 ? materials.gold : materials.glass);
    const r = 1.0 + Math.random() * 2.2;
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.random() * Math.PI;

    dMesh.position.set(
      r * Math.sin(phi) * Math.cos(theta),
      r * Math.sin(phi) * Math.sin(theta),
      r * Math.cos(phi)
    );
    dustGroup.add(dMesh);

    dustParticles.push({
      mesh: dMesh,
      theta: theta,
      phi: phi,
      r: r,
      speed: 0.05 + Math.random() * 0.08
    });
  }

  const maxConnections = 40;
  const connectionLines = [];
  const lineMaterial = new THREE.LineBasicMaterial({
    color: 0x53B8FF,
    transparent: true,
    opacity: 0.25
  });

  for (let i = 0; i < maxConnections; i++) {
    const lineGeo = new THREE.BufferGeometry();

    lineGeo.setFromPoints([new THREE.Vector3(), new THREE.Vector3()]);
    const line = new THREE.Line(lineGeo, lineMaterial);
    ecosystemGroup.add(line);
    connectionLines.push(line);
  }

  return (time, mouse) => {

    coreGroup.rotation.y = time * 0.25;
    coreGroup.rotation.z = -time * 0.1;
    const corePulse = 1.0 + Math.sin(time * 1.5) * 0.04;
    coreShell.scale.set(corePulse, corePulse, corePulse);

    shards.forEach((s, idx) => {

      s.mesh.rotation.x += s.rotSpeed.x * 0.02;
      s.mesh.rotation.y += s.rotSpeed.y * 0.02;

      const pulseFactor = Math.sin(time * s.pulseSpeed + s.pulseOffset) * 0.35;
      const currentRadius = s.baseRadius + pulseFactor;

      s.mesh.position.set(
        currentRadius * Math.sin(s.phi) * Math.cos(s.theta + time * 0.05),
        currentRadius * Math.sin(s.phi) * Math.sin(s.theta + time * 0.05),
        currentRadius * Math.cos(s.phi)
      );
    });

    dustParticles.forEach(d => {
      d.theta += d.speed * 0.02;
      d.mesh.position.x = d.r * Math.sin(d.phi) * Math.cos(d.theta);
      d.mesh.position.z = d.r * Math.sin(d.phi) * Math.sin(d.theta);
      d.mesh.position.y = d.r * Math.cos(d.phi) + Math.sin(time * 0.5 + d.r) * 0.1;
    });

    let lineIdx = 0;

    connectionLines.forEach(line => {
      line.visible = false;
    });

    for (let i = 0; i < shards.length; i++) {
      if (lineIdx >= maxConnections) break;

      for (let j = i + 1; j < shards.length; j++) {
        if (lineIdx >= maxConnections) break;

        const posI = shards[i].mesh.position;
        const posJ = shards[j].mesh.position;
        const dist = posI.distanceTo(posJ);

        if (dist < 1.0) {
          const line = connectionLines[lineIdx];
          line.geometry.setFromPoints([posI, posJ]);
          line.geometry.attributes.position.needsUpdate = true;
          line.visible = true;
          lineIdx++;
        }
      }
    }

    ecosystemGroup.rotation.y = time * 0.06;

    const targetRX = mouse.y * 0.2;
    const targetRY = mouse.x * 0.2;
    ecosystemGroup.rotation.x += (targetRX - ecosystemGroup.rotation.x) * 0.05;
    ecosystemGroup.rotation.z += (targetRY - ecosystemGroup.rotation.z) * 0.05;
  };
}
