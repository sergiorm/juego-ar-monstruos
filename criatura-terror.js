import * as THREE from 'three';

/**
 * Crea un demonio/arácnido low-poly procedural de aspecto terrorífico.
 * Devuelve un THREE.Group con un método .update(time) para la animación.
 */
export function createHorrorCreature() {
  const creature = new THREE.Group();
  const fleshMat = new THREE.MeshStandardMaterial({ color: 0x4a1216, roughness: 0.32, metalness: 0.12, flatShading: true });
  const chitinMat = new THREE.MeshStandardMaterial({ color: 0x1e0e12, roughness: 0.25, metalness: 0.2, flatShading: true });
  const boneMat = new THREE.MeshStandardMaterial({ color: 0x9a8f7a, roughness: 0.55, metalness: 0.05, flatShading: true });
  const eyeMat = new THREE.MeshStandardMaterial({ color: 0xff2200, emissive: 0xff1100, emissiveIntensity: 2.5, roughness: 0.1 });
  const mouthInteriorMat = new THREE.MeshBasicMaterial({ color: 0x050203 });
  function deformGeometry(geometry, intensity = 0.08, seed = 1) {
    const pos = geometry.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
      const n = Math.sin(x * 7.3 + seed) * Math.cos(y * 6.1 + seed) * Math.sin(z * 8.2 + seed);
      pos.setXYZ(i, x + n * intensity, y + n * intensity, z + n * intensity);
    }
    geometry.computeVertexNormals();
    return geometry;
  }
  const torsoGeo = deformGeometry(new THREE.IcosahedronGeometry(0.42, 1), 0.06, 2.1);
  const torso = new THREE.Mesh(torsoGeo, fleshMat);
  torso.scale.set(0.9, 0.8, 1.25);
  torso.position.set(0, 0.45, 0);
  torso.rotation.x = 0.25;
  torso.castShadow = true;
  creature.add(torso);
  const spikeGeo = new THREE.ConeGeometry(0.055, 0.28, 5);
  for (let i = 0; i < 9; i++) {
    const spike = new THREE.Mesh(spikeGeo, boneMat);
    const t = i / 8;
    const zOffset = 0.35 - t * 0.78;
    const xJitter = (i % 2 === 0 ? 1 : -1) * 0.07;
    const scale = 0.65 + Math.sin(t * Math.PI) * 0.75;
    spike.scale.setScalar(scale);
    spike.position.set(xJitter, 0.32 - Math.abs(t - 0.5) * 0.12, zOffset);
    spike.rotation.x = -0.55 - t * 0.4;
    spike.rotation.z = -xJitter * 3;
    torso.add(spike);
  }
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 0.48, 0.48);
  creature.add(headGroup);
  const headGeo = deformGeometry(new THREE.IcosahedronGeometry(0.24, 1), 0.04, 5.4);
  const head = new THREE.Mesh(headGeo, fleshMat);
  head.scale.set(1.05, 0.85, 1.0);
  head.castShadow = true;
  headGroup.add(head);
  const hornGeo = new THREE.ConeGeometry(0.045, 0.32, 5);
  [-1, 1].forEach((side) => {
    const horn = new THREE.Mesh(hornGeo, boneMat);
    horn.position.set(side * 0.15, 0.16, -0.02);
    horn.rotation.set(-0.9, side * 0.3, side * -0.45);
    headGroup.add(horn);
  });
  const eyePositions = [[-0.08,0.04,0.21,0.032],[0.08,0.04,0.21,0.032],[-0.13,0.11,0.17,0.018],[0.13,0.11,0.17,0.018]];
  eyePositions.forEach(([x,y,z,r]) => {
    const eye = new THREE.Mesh(new THREE.OctahedronGeometry(r, 0), eyeMat);
    eye.position.set(x, y, z);
    headGroup.add(eye);
  });
  const mouth = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.14, 0.12), mouthInteriorMat);
  mouth.position.set(0, -0.09, 0.16);
  headGroup.add(mouth);
  const toothGeo = new THREE.ConeGeometry(0.016, 0.075, 4);
  for (let i = 0; i < 10; i++) {
    const isTop = i < 5, idx = i % 5;
    const tooth = new THREE.Mesh(toothGeo, boneMat);
    tooth.position.set(-0.1 + idx * 0.05, isTop ? -0.03 : -0.15, 0.22);
    tooth.scale.set(1, 0.7 + Math.random() * 0.7, 1);
    tooth.rotation.x = isTop ? Math.PI : 0;
    tooth.rotation.z = (Math.random() - 0.5) * 0.4;
    headGroup.add(tooth);
  }
  const arms = [];
  [-1, 1].forEach((side) => {
    const shoulder = new THREE.Group();
    shoulder.position.set(side * 0.34, 0.5, 0.25);
    const upperArm = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.045, 0.42, 5), fleshMat);
    upperArm.position.set(side * 0.14, -0.08, 0.12);
    upperArm.rotation.z = side * 0.9;
    upperArm.rotation.x = 0.5;
    shoulder.add(upperArm);
    const foreArm = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.03, 0.44, 5), chitinMat);
    foreArm.position.set(side * 0.28, -0.26, 0.36);
    foreArm.rotation.x = 1.1;
    shoulder.add(foreArm);
    for (let c = -1; c <= 1; c++) {
      const claw = new THREE.Mesh(new THREE.ConeGeometry(0.02, 0.18, 4), boneMat);
      claw.position.set(side * 0.28 + c * 0.04, -0.35, 0.58);
      claw.rotation.x = 1.8;
      claw.rotation.z = c * 0.25;
      shoulder.add(claw);
    }
    creature.add(shoulder);
    arms.push({ group: shoulder, side });
  });
  const legs = [];
  [-1, 1].forEach((side) => {
    [0.05, -0.28].forEach((zPos, rowIdx) => {
      const hip = new THREE.Group();
      hip.position.set(side * 0.3, 0.42, zPos);
      const femur = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.03, 0.46, 5), chitinMat);
      femur.position.set(side * 0.18, 0.12, 0);
      femur.rotation.z = side * -0.95;
      hip.add(femur);
      const tibia = new THREE.Mesh(new THREE.ConeGeometry(0.03, 0.62, 5), chitinMat);
      tibia.position.set(side * 0.42, -0.14, 0);
      tibia.rotation.z = Math.PI + side * 0.28;
      hip.add(tibia);
      creature.add(hip);
      legs.push({ group: hip, side, phase: rowIdx * Math.PI + (side > 0 ? 0.5 : 0) });
    });
  });
  creature.userData.update = (time) => {
    torso.scale.y = 0.8 + Math.sin(time * 5) * 0.04;
    headGroup.rotation.y = Math.sin(time * 1.7) * 0.18 + Math.sin(time * 19) * 0.025;
    headGroup.rotation.x = Math.sin(time * 3.1) * 0.08;
    arms.forEach((a) => { a.group.rotation.x = Math.sin(time * 3.5 + a.side) * 0.15; });
    legs.forEach((l) => {
      l.group.rotation.z = Math.sin(time * 7 + l.phase) * 0.09;
      l.group.rotation.y = Math.cos(time * 7 + l.phase) * 0.07;
    });
  };
  return creature;
}
