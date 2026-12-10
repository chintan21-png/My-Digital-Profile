import * as THREE from 'three';

/**
 * Procedural instanced 3D chapter builders matching the visual checkpoints:
 * - Industrial catwalk & structural trusses (Hero)
 * - Monolith grid & glowing portals (Traversal)
 * - Flanking trusses & interactive Work Cube (Work)
 * - Crimson petals, warm sandstone arched corridor, wrought-iron gates, god-rays, explorer & ember fissures (About/Experience)
 * - Circular megalithic stone ring & swirling energy vortex (Skills)
 * - Shimmering vertical chromatic curtain (Contact/Finale)
 *
 * All geometry uses InstancedMesh batching and shared primitives so draw calls stay low on every device.
 */

const _dummy = new THREE.Object3D();

/** Helper to populate an InstancedMesh from an array of { pos, scale, rot } specs. */
function buildInstancedBoxes(specs, material, disposables) {
  const geo = new THREE.BoxGeometry(1, 1, 1);
  const mesh = new THREE.InstancedMesh(geo, material, specs.length);
  mesh.matrixAutoUpdate = false;

  for (let i = 0; i < specs.length; i++) {
    const s = specs[i];
    _dummy.position.set(s.pos[0], s.pos[1], s.pos[2]);
    _dummy.scale.set(s.scale[0], s.scale[1], s.scale[2]);
    _dummy.rotation.set(s.rot?.[0] || 0, s.rot?.[1] || 0, s.rot?.[2] || 0);
    _dummy.updateMatrix();
    mesh.setMatrixAt(i, _dummy.matrix);
  }
  mesh.instanceMatrix.needsUpdate = true;

  disposables.geometries.push(geo);
  return mesh;
}

/** Appends a structural truss tower (4 corner columns + horizontal crossbars + diagonal X-bracing) into `specs`. */
function pushTrussTower(specs, cx, cy, cz, width, height, depth, bays) {
  const halfW = width * 0.5;
  const halfD = depth * 0.5;
  const beamThick = 0.085;
  const strutThick = 0.055;
  const bayH = height / bays;
  const startY = cy - height * 0.5;

  // 4 vertical corner columns
  const corners = [
    [-halfW, -halfD],
    [halfW, -halfD],
    [-halfW, halfD],
    [halfW, halfD],
  ];
  for (const [ox, oz] of corners) {
    specs.push({
      pos: [cx + ox, cy, cz + oz],
      scale: [beamThick, height, beamThick],
    });
  }

  // Horizontal bays & front/back diagonal bracing
  const diagLen = Math.hypot(width, bayH);
  const diagAngle = Math.atan2(bayH, width);

  for (let b = 0; b <= bays; b++) {
    const y = startY + b * bayH;
    // Front & back horizontal bars
    specs.push({ pos: [cx, y, cz + halfD], scale: [width, strutThick, strutThick] });
    specs.push({ pos: [cx, y, cz - halfD], scale: [width, strutThick, strutThick] });
    // Left & right horizontal bars
    specs.push({ pos: [cx - halfW, y, cz], scale: [strutThick, strutThick, depth] });
    specs.push({ pos: [cx + halfW, y, cz], scale: [strutThick, strutThick, depth] });

    if (b < bays) {
      const midY = y + bayH * 0.5;
      // Front X brace
      specs.push({
        pos: [cx, midY, cz + halfD],
        scale: [diagLen, strutThick, strutThick],
        rot: [0, 0, diagAngle],
      });
      specs.push({
        pos: [cx, midY, cz + halfD],
        scale: [diagLen, strutThick, strutThick],
        rot: [0, 0, -diagAngle],
      });
    }
  }
}

/**
 * Chapter 0: Teal Industrial Opening (ref1.png)
 */
export function buildIndustrialHeroGroup(profile, disposables) {
  const group = new THREE.Group();
  group.name = 'scene-industrial-hero';

  const steelMat = new THREE.MeshStandardMaterial({
    color: '#10272d',
    roughness: 0.55,
    metalness: 0.72,
  });
  const railMat = new THREE.MeshStandardMaterial({
    color: '#173740',
    roughness: 0.42,
    metalness: 0.78,
  });
  disposables.materials.push(steelMat, railMat);

  const trussSpecs = [];
  // Left primary foreground & midground truss towers
  pushTrussTower(trussSpecs, -4.4, 0.2, 1.5, 1.8, 12.0, 1.8, 7);
  pushTrussTower(trussSpecs, -6.2, -0.5, -5.5, 2.2, 14.0, 2.2, 8);
  // Right monumental truss tower (matches right frame of ref1.png)
  pushTrussTower(trussSpecs, 4.9, 0.0, 0.5, 2.0, 14.5, 2.0, 9);
  pushTrussTower(trussSpecs, 6.8, 0.5, -8.0, 2.4, 15.0, 2.4, 8);
  // Support columns under elevated catwalk
  pushTrussTower(trussSpecs, 1.6, -2.5, -0.6, 1.4, 5.2, 1.4, 3);

  group.add(buildInstancedBoxes(trussSpecs, steelMat, disposables));

  // Elevated catwalks + fine gridded railing lines
  const catwalkSpecs = [];
  // Main mid-screen catwalk deck extending from left toward right-center
  catwalkSpecs.push({ pos: [-1.1, 0.05, -0.6], scale: [7.6, 0.28, 1.4] });
  // Upper distant overhead walkway spanning entire top horizon
  catwalkSpecs.push({ pos: [0.0, 4.35, -3.5], scale: [18.0, 0.26, 1.2] });
  // Left ascending diagonal gantry beam
  catwalkSpecs.push({ pos: [-3.8, 2.9, -2.8], scale: [6.4, 0.35, 1.1], rot: [0, 0.25, -0.22] });
  // Lower diagonal platform beam
  catwalkSpecs.push({ pos: [-3.6, -2.1, -2.2], scale: [6.8, 0.3, 1.1], rot: [0, 0.18, 0.26] });

  // Vertical railing posts along main catwalk
  const postCount = profile.tier === 'low' ? 14 : 22;
  for (let i = 0; i <= postCount; i++) {
    const x = -4.7 + (7.2 * i) / postCount;
    catwalkSpecs.push({ pos: [x, 0.72, 0.06], scale: [0.025, 1.15, 0.025] });
    catwalkSpecs.push({ pos: [x, 0.72, -1.26], scale: [0.025, 1.15, 0.025] });
  }
  // Horizontal guardrail bars on main catwalk
  for (let r = 0; r < 4; r++) {
    const y = 0.35 + r * 0.3;
    catwalkSpecs.push({ pos: [-1.1, y, 0.06], scale: [7.4, 0.022, 0.022] });
    catwalkSpecs.push({ pos: [-1.1, y, -1.26], scale: [7.4, 0.022, 0.022] });
  }
  // Overhead bridge rail bars
  for (let r = 0; r < 2; r++) {
    catwalkSpecs.push({ pos: [0.0, 4.65 + r * 0.36, -2.92], scale: [18.0, 0.025, 0.025] });
  }
  const topPosts = profile.tier === 'low' ? 16 : 28;
  for (let i = 0; i <= topPosts; i++) {
    const x = -8.5 + (17.0 * i) / topPosts;
    catwalkSpecs.push({ pos: [x, 4.82, -2.92], scale: [0.028, 0.76, 0.028] });
  }

  group.add(buildInstancedBoxes(catwalkSpecs, railMat, disposables));
  return group;
}

/**
 * Traversal Passage: Floating Monoliths & Glowing Portals (00:14 - 00:24 in video)
 */
export function buildMonolithPassageGroup(profile, disposables) {
  const group = new THREE.Group();
  group.name = 'scene-monolith-passage';
  group.position.set(0, 0, -29);

  const blockMat = new THREE.MeshStandardMaterial({
    color: '#0e2228',
    roughness: 0.68,
    metalness: 0.45,
  });
  const portalMat = new THREE.MeshBasicMaterial({
    color: '#9ee9f7',
    transparent: true,
    opacity: 0.22,
    side: THREE.DoubleSide,
  });
  const floorMat = new THREE.MeshStandardMaterial({
    color: '#071c22',
    roughness: 0.18,
    metalness: 0.85,
  });
  disposables.materials.push(blockMat, portalMat, floorMat);

  const monolithCoords = [
    [-4.8, 1.4, 4.0, 1.6, 4.2, 1.6],
    [4.4, 2.2, 2.0, 1.9, 4.8, 1.9],
    [-3.2, -1.2, -2.5, 1.4, 3.6, 1.4],
    [3.8, -0.8, -4.0, 1.6, 4.2, 1.6],
    [-5.5, 2.4, -7.0, 2.0, 5.2, 2.0],
    [5.1, 1.0, -9.5, 1.8, 4.6, 1.8],
    [-2.4, 2.6, -11.5, 1.5, 3.5, 1.5],
    [2.6, -1.4, -13.0, 1.4, 3.4, 1.4],
  ];
  const blockSpecs = monolithCoords
    .slice(0, profile.tier === 'low' ? 6 : 8)
    .map(([x, y, z, sx, sy, sz]) => ({
      pos: [x, y, z],
      scale: [sx, sy, sz],
    }));

  group.add(buildInstancedBoxes(blockSpecs, blockMat, disposables));

  // Glowing cyan vertical doorway portals between monoliths
  const portalGeo = new THREE.PlaneGeometry(1.1, 2.6);
  disposables.geometries.push(portalGeo);
  const portalPositions = [
    [-1.4, 0.3, 1.5],
    [1.6, 0.5, -3.5],
    [-0.9, 0.4, -8.5],
  ];
  for (const [px, py, pz] of portalPositions) {
    const portal = new THREE.Mesh(portalGeo, portalMat);
    portal.position.set(px, py, pz);
    group.add(portal);
  }

  // Reflective dark floor plane
  const floorGeo = new THREE.PlaneGeometry(46, 36);
  const floor = new THREE.Mesh(floorGeo, floorMat);
  floor.rotation.x = -Math.PI * 0.5;
  floor.position.set(0, -3.2, -5);
  disposables.geometries.push(floorGeo);
  group.add(floor);

  return group;
}

/**
 * Chapter 1: Featured Work & Interactive 3D Showcase Cube (ref3.webp)
 */
export function buildWorkCubeGroup(profile, disposables) {
  const group = new THREE.Group();
  group.name = 'scene-portfolio-cube';
  group.position.set(0, 0, -60);

  const towerMat = new THREE.MeshStandardMaterial({
    color: '#0e242a',
    roughness: 0.52,
    metalness: 0.72,
  });
  disposables.materials.push(towerMat);

  // Twin monumental truss towers flanking left & right like ref3.webp
  const towerSpecs = [];
  pushTrussTower(towerSpecs, -3.6, 0.2, -1.2, 1.85, 14.0, 1.85, 8);
  pushTrussTower(towerSpecs, 3.6, 0.2, -1.2, 1.85, 14.0, 1.85, 8);
  if (profile.tier !== 'low') {
    pushTrussTower(towerSpecs, -6.5, 0.4, -5.0, 2.1, 15.0, 2.1, 7);
    pushTrussTower(towerSpecs, 6.5, 0.4, -5.0, 2.1, 15.0, 2.1, 7);
  }
  group.add(buildInstancedBoxes(towerSpecs, towerMat, disposables));

  // Central Rotating Interactive Cube Assembly
  const cubeGroup = new THREE.Group();
  cubeGroup.position.set(0, 0.45, -0.5);

  const frameMat = new THREE.MeshStandardMaterial({
    color: '#1b4752',
    roughness: 0.28,
    metalness: 0.88,
  });
  const coreMat = new THREE.MeshPhysicalMaterial({
    color: '#3b82f6',
    emissive: '#1d4ed8',
    emissiveIntensity: 0.65,
    roughness: 0.18,
    metalness: 0.35,
    transparent: true,
    opacity: 0.72,
  });
  const innerWireMat = new THREE.MeshBasicMaterial({
    color: '#bae6fd',
    wireframe: true,
    transparent: true,
    opacity: 0.45,
  });
  disposables.materials.push(frameMat, coreMat, innerWireMat);

  // 12 Structural bevelled cube edges
  const s = 1.15;
  const t = 0.08;
  const edgeSpecs = [
    // 4 vertical edges
    { pos: [-s, 0, -s], scale: [t, s * 2 + t, t] },
    { pos: [s, 0, -s], scale: [t, s * 2 + t, t] },
    { pos: [-s, 0, s], scale: [t, s * 2 + t, t] },
    { pos: [s, 0, s], scale: [t, s * 2 + t, t] },
    // 4 top/bottom X edges
    { pos: [0, s, -s], scale: [s * 2 + t, t, t] },
    { pos: [0, -s, -s], scale: [s * 2 + t, t, t] },
    { pos: [0, s, s], scale: [s * 2 + t, t, t] },
    { pos: [0, -s, s], scale: [s * 2 + t, t, t] },
    // 4 top/bottom Z edges
    { pos: [-s, s, 0], scale: [t, t, s * 2 + t] },
    { pos: [-s, -s, 0], scale: [t, t, s * 2 + t] },
    { pos: [s, s, 0], scale: [t, t, s * 2 + t] },
    { pos: [s, -s, 0], scale: [t, t, s * 2 + t] },
  ];
  cubeGroup.add(buildInstancedBoxes(edgeSpecs, frameMat, disposables));

  // Inner faceted holographic core
  const innerGeo = new THREE.BoxGeometry(1.45, 1.45, 1.45);
  const innerMesh = new THREE.Mesh(innerGeo, coreMat);
  cubeGroup.add(innerMesh);

  const wireGeo = new THREE.OctahedronGeometry(1.05, 0);
  const wireMesh = new THREE.Mesh(wireGeo, innerWireMat);
  cubeGroup.add(wireMesh);

  disposables.geometries.push(innerGeo, wireGeo);
  group.add(cubeGroup);

  return {
    group,
    cubeGroup,
    coreMat,
    innerMesh,
    wireMesh,
  };
}

/**
 * Chapters 2 & 3: Crimson Petals -> Warm Sandstone Arched Gate -> Explorer & Ember Columns (ref4.webp)
 */
export function buildNarrativeGateGroup(profile, disposables) {
  const group = new THREE.Group();
  group.name = 'scene-narrative-gate';
  group.position.set(0, 0, -104);

  const stoneMat = new THREE.MeshStandardMaterial({
    color: '#cbb097',
    roughness: 0.78,
    metalness: 0.08,
  });
  const walkwayMat = new THREE.MeshStandardMaterial({
    color: '#b79a82',
    roughness: 0.25,
    metalness: 0.35,
  });
  const ironMat = new THREE.MeshStandardMaterial({
    color: '#1b1713',
    roughness: 0.38,
    metalness: 0.85,
  });
  const emberColumnMat = new THREE.MeshStandardMaterial({
    color: '#201310',
    roughness: 0.75,
    metalness: 0.3,
  });
  disposables.materials.push(stoneMat, walkwayMat, ironMat, emberColumnMat);

  // Sandstone corridor walls, columns & arch frame
  const corridorSpecs = [
    // Left & right monumental outer walls
    { pos: [-5.8, 2.2, 2.0], scale: [4.2, 11.0, 22.0] },
    { pos: [5.8, 2.2, 2.0], scale: [4.2, 11.0, 22.0] },
    // Inner warm archway side pillars
    { pos: [-2.8, 2.5, -6.5], scale: [1.6, 10.5, 2.2] },
    { pos: [2.8, 2.5, -6.5], scale: [1.6, 10.5, 2.2] },
    // Archway lintel overhead
    { pos: [0.0, 6.2, -6.5], scale: [7.6, 2.6, 2.2] },
    // Deeper corridor pillars
    { pos: [-3.2, 2.6, -14.5], scale: [1.8, 11.0, 2.4] },
    { pos: [3.2, 2.6, -14.5], scale: [1.8, 11.0, 2.4] },
  ];
  group.add(buildInstancedBoxes(corridorSpecs, stoneMat, disposables));

  // Polished sandstone central bridge walkway
  const walkwayGeo = new THREE.BoxGeometry(4.2, 0.35, 36.0);
  const walkway = new THREE.Mesh(walkwayGeo, walkwayMat);
  walkway.position.set(0, -0.55, -8.0);
  disposables.geometries.push(walkwayGeo);
  group.add(walkway);

  // Ornate Double Wrought-Iron Gates (pivoting cleanly around left & right hinges at z = 3.2)
  const buildGateLeaf = (hingeX, dirSign) => {
    const pivot = new THREE.Group();
    pivot.position.set(hingeX, -0.3, 3.4);
    const leafSpecs = [];
    // Outer frame rails
    leafSpecs.push({ pos: [dirSign * 1.15, 2.1, 0], scale: [2.3, 0.09, 0.09] });
    leafSpecs.push({ pos: [dirSign * 1.15, 0.2, 0], scale: [2.3, 0.09, 0.09] });
    leafSpecs.push({ pos: [dirSign * 1.15, 3.85, 0], scale: [2.3, 0.1, 0.1] });
    leafSpecs.push({ pos: [dirSign * 0.04, 2.0, 0], scale: [0.1, 4.1, 0.1] });
    leafSpecs.push({ pos: [dirSign * 2.26, 2.0, 0], scale: [0.1, 4.1, 0.1] });
    // Vertical spindles + ornate curves
    const bars = 6;
    for (let i = 1; i < bars; i++) {
      const bx = dirSign * ((2.2 * i) / bars);
      leafSpecs.push({ pos: [bx, 2.05, 0], scale: [0.045, 3.65, 0.045] });
    }
    // Diagonal filigree accents
    leafSpecs.push({
      pos: [dirSign * 1.15, 2.95, 0],
      scale: [1.5, 0.04, 0.04],
      rot: [0, 0, dirSign * 0.65],
    });
    leafSpecs.push({
      pos: [dirSign * 1.15, 2.95, 0],
      scale: [1.5, 0.04, 0.04],
      rot: [0, 0, -dirSign * 0.65],
    });
    pivot.add(buildInstancedBoxes(leafSpecs, ironMat, disposables));
    return pivot;
  };

  const leftGate = buildGateLeaf(-2.35, 1);
  const rightGate = buildGateLeaf(2.35, -1);
  group.add(leftGate, rightGate);

  // Diagonal God-Ray Sunbeam Shader Planes streaming from upper-right through the arch (ref4.webp)
  const rayMat = new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uColor: { value: new THREE.Color('#fff2de') },
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      varying vec2 vUv;
      uniform float uTime;
      uniform vec3 uColor;
      void main() {
        float streak = 0.5 + 0.5 * sin(vUv.x * 38.0 + uTime * 0.35) * cos(vUv.x * 19.0 - uTime * 0.22);
        float edgeFade = smoothstep(0.0, 0.32, vUv.x) * (1.0 - smoothstep(0.68, 1.0, vUv.x));
        float vertFade = smoothstep(0.0, 0.22, vUv.y) * (1.0 - smoothstep(0.55, 1.0, vUv.y));
        float alpha = (0.08 + 0.14 * streak) * edgeFade * vertFade;
        gl_FragColor = vec4(uColor, alpha);
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
  });
  disposables.materials.push(rayMat);

  const rayGeo = new THREE.PlaneGeometry(7.2, 9.5);
  const rayMesh = new THREE.Mesh(rayGeo, rayMat);
  rayMesh.position.set(0.2, 2.8, -2.8);
  rayMesh.rotation.z = -0.38;
  disposables.geometries.push(rayGeo);
  group.add(rayMesh);

  // Stylized Minimal Explorer / Astronaut Silhouette Figure (ref4.webp)
  const explorerGroup = new THREE.Group();
  explorerGroup.position.set(0, -0.35, -1.0);
  const suitMat = new THREE.MeshStandardMaterial({
    color: '#c9c2ba',
    roughness: 0.72,
    metalness: 0.12,
  });
  const visorMat = new THREE.MeshStandardMaterial({
    color: '#181513',
    roughness: 0.12,
    metalness: 0.92,
  });
  disposables.materials.push(suitMat, visorMat);

  const torsoGeo = new THREE.CapsuleGeometry(0.22, 0.42, 4, 8);
  const headGeo = new THREE.SphereGeometry(0.18, 10, 10);
  const visorGeo = new THREE.SphereGeometry(0.145, 8, 8);
  const packGeo = new THREE.BoxGeometry(0.32, 0.44, 0.18);
  const limbGeo = new THREE.CapsuleGeometry(0.085, 0.34, 3, 6);
  disposables.geometries.push(torsoGeo, headGeo, visorGeo, packGeo, limbGeo);

  const torso = new THREE.Mesh(torsoGeo, suitMat);
  torso.position.y = 0.85;
  const head = new THREE.Mesh(headGeo, suitMat);
  head.position.y = 1.38;
  const visor = new THREE.Mesh(visorGeo, visorMat);
  visor.position.set(0, 1.39, 0.08);
  const pack = new THREE.Mesh(packGeo, suitMat);
  pack.position.set(0, 0.9, -0.22);

  const leftLeg = new THREE.Mesh(limbGeo, suitMat);
  leftLeg.position.set(-0.12, 0.28, 0);
  const rightLeg = new THREE.Mesh(limbGeo, suitMat);
  rightLeg.position.set(0.12, 0.28, 0);
  const leftArm = new THREE.Mesh(limbGeo, suitMat);
  leftArm.position.set(-0.31, 0.82, 0);
  leftArm.rotation.z = 0.16;
  const rightArm = new THREE.Mesh(limbGeo, suitMat);
  rightArm.position.set(0.31, 0.82, 0);
  rightArm.rotation.z = -0.16;

  explorerGroup.add(torso, head, visor, pack, leftLeg, rightLeg, leftArm, rightArm);
  group.add(explorerGroup);

  // GPU-animated crimson floating petal field (zero CPU matrix loop or GPU uploads per frame)
  const petalCount = profile.petalCount;
  const petalGeo = new THREE.PlaneGeometry(0.22, 0.14);
  const petalSeeds = new Float32Array(petalCount * 2);
  for (let i = 0; i < petalCount; i++) {
    petalSeeds[i * 2] = 0.4 + Math.random() * 0.8; // speed
    petalSeeds[i * 2 + 1] = Math.random() * Math.PI * 2; // phase
  }
  petalGeo.setAttribute('aPetalSeed', new THREE.InstancedBufferAttribute(petalSeeds, 2));

  const petalMat = new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uColor: { value: new THREE.Color('#b82924') },
    },
    vertexShader: /* glsl */ `
      attribute vec2 aPetalSeed;
      uniform float uTime;
      void main() {
        float spd = aPetalSeed.x;
        float ph = aPetalSeed.y;
        float angle = uTime * 0.65 + ph;
        float c = cos(angle);
        float s = sin(angle);
        vec3 local = position;
        local.xz = mat2(c, -s, s, c) * local.xz;
        local.xy = mat2(cos(angle * 0.7), -sin(angle * 0.7), sin(angle * 0.7), cos(angle * 0.7)) * local.xy;
        vec4 worldPos = instanceMatrix * vec4(local, 1.0);
        worldPos.x += sin(uTime * 0.85 + ph) * 0.65;
        worldPos.y = mod(worldPos.y + uTime * spd * 0.6 + 1.5, 7.5) - 1.5;
        gl_Position = projectionMatrix * modelViewMatrix * worldPos;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 uColor;
      void main() {
        gl_FragColor = vec4(uColor, 0.86);
      }
    `,
    side: THREE.DoubleSide,
    transparent: true,
    depthWrite: false,
  });

  const petalMesh = new THREE.InstancedMesh(petalGeo, petalMat, petalCount);
  for (let i = 0; i < petalCount; i++) {
    const px = (Math.random() - 0.5) * 18;
    const py = Math.random() * 6.5 - 1.5;
    const pz = 16 - Math.random() * 20;
    _dummy.position.set(px, py, pz);
    _dummy.rotation.set(Math.random() * 2, Math.random() * 2, Math.random() * 2);
    _dummy.scale.set(1, 1, 1);
    _dummy.updateMatrix();
    petalMesh.setMatrixAt(i, _dummy.matrix);
  }
  petalMesh.instanceMatrix.needsUpdate = true;
  disposables.geometries.push(petalGeo);
  disposables.materials.push(petalMat);
  group.add(petalMesh);

  // Deeper Career / Experience Obsidian Columns & Molten Ember Floor (z = -24 offset relative to group)
  const obsidianSpecs = [
    { pos: [-2.6, 2.2, -25.0], scale: [1.1, 11.5, 1.1] },
    { pos: [2.6, 2.2, -25.0], scale: [1.1, 11.5, 1.1] },
    { pos: [-4.4, 2.0, -32.0], scale: [1.3, 12.0, 1.3] },
    { pos: [4.4, 2.0, -32.0], scale: [1.3, 12.0, 1.3] },
  ];
  group.add(buildInstancedBoxes(obsidianSpecs, emberColumnMat, disposables));

  const lavaShaderMat = new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      varying vec2 vUv;
      uniform float uTime;
      void main() {
        vec2 p = vUv * 12.0;
        float v1 = abs(sin(p.x + sin(p.y * 1.4 + uTime * 0.25)));
        float v2 = abs(cos(p.y * 1.6 - sin(p.x * 1.1 - uTime * 0.2)));
        float crack = smoothstep(0.14, 0.0, v1 * v2);
        vec3 base = vec3(0.05, 0.025, 0.02);
        vec3 glow = vec3(0.95, 0.38, 0.14) * crack * 1.3;
        float fade = smoothstep(0.0, 0.2, vUv.y) * (1.0 - smoothstep(0.75, 1.0, vUv.y));
        gl_FragColor = vec4(base + glow, fade * 0.92);
      }
    `,
    transparent: true,
    depthWrite: false,
  });
  const lavaGeo = new THREE.PlaneGeometry(24, 24);
  const lavaFloor = new THREE.Mesh(lavaGeo, lavaShaderMat);
  lavaFloor.rotation.x = -Math.PI * 0.5;
  lavaFloor.position.set(0, -1.65, -27.0);
  disposables.geometries.push(lavaGeo);
  disposables.materials.push(lavaShaderMat);
  group.add(lavaFloor);

  return {
    group,
    leftGate,
    rightGate,
    rayMat,
    lavaShaderMat,
    petalMat,
    explorerGroup,
    leftLeg,
    rightLeg,
    leftArm,
    rightArm,
  };
}

/**
 * Chapter 4: Circular Megalithic Stone Ring & Swirling Cyan Vortex (01:49 - 01:57 in video)
 */
export function buildPortalRingGroup(profile, disposables) {
  const group = new THREE.Group();
  group.name = 'scene-portal-ring';
  group.position.set(0, 0.1, -150);

  const stoneMat = new THREE.MeshStandardMaterial({
    color: '#1b282e',
    roughness: 0.72,
    metalness: 0.3,
  });
  disposables.materials.push(stoneMat);

  // Megalithic circular stone ring
  const ringPivot = new THREE.Group();
  const blockCount = profile.tier === 'low' ? 16 : 22;
  const ringRadius = 3.95;
  const ringSpecs = [];
  for (let i = 0; i < blockCount; i++) {
    const angle = (i / blockCount) * Math.PI * 2;
    ringSpecs.push({
      pos: [Math.cos(angle) * ringRadius, Math.sin(angle) * ringRadius, 0],
      scale: [0.95, 1.35, 1.15],
      rot: [0, 0, angle + Math.PI * 0.5],
    });
  }
  ringPivot.add(buildInstancedBoxes(ringSpecs, stoneMat, disposables));

  // Outer floating rock fragments
  const shardCount = profile.tier === 'low' ? 10 : 18;
  const shardSpecs = [];
  for (let i = 0; i < shardCount; i++) {
    const angle = (i / shardCount) * Math.PI * 2 + 0.25;
    const rad = 5.4 + (i % 3) * 1.15;
    shardSpecs.push({
      pos: [Math.cos(angle) * rad, Math.sin(angle) * rad, ((i % 4) - 1.5) * 1.6],
      scale: [0.45 + (i % 3) * 0.22, 0.35 + (i % 2) * 0.25, 0.4],
      rot: [i * 0.5, i * 0.9, i * 0.3],
    });
  }
  ringPivot.add(buildInstancedBoxes(shardSpecs, stoneMat, disposables));
  group.add(ringPivot);

  // Swirling cyan energy vortex shader inside the stone ring
  const vortexMat = new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uSpin: { value: 0 },
      uAccent: { value: new THREE.Color('#2dd4bf') },
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      varying vec2 vUv;
      uniform float uTime;
      uniform float uSpin;
      uniform vec3 uAccent;
      void main() {
        vec2 p = vUv * 2.0 - 1.0;
        float r = length(p);
        if (r > 1.0) discard;
        float angle = atan(p.y, p.x) + uSpin + (1.0 - r) * 3.4 - uTime * 0.65;
        float swirl = 0.5 + 0.5 * sin(angle * 4.0 + r * 10.0 - uTime * 1.4);
        float ringGlow = exp(-pow((r - 0.88) * 9.0, 2.0));
        float innerMist = smoothstep(0.98, 0.15, r) * (0.28 + 0.42 * swirl);
        vec3 deep = vec3(0.03, 0.16, 0.21);
        vec3 col = mix(deep, uAccent, clamp(innerMist * 0.55 + ringGlow * 0.95, 0.0, 1.0));
        float alpha = (1.0 - smoothstep(0.86, 1.0, r)) * (0.52 + 0.48 * ringGlow);
        gl_FragColor = vec4(col, alpha);
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
  });
  const vortexGeo = new THREE.PlaneGeometry(7.2, 7.2);
  const vortexMesh = new THREE.Mesh(vortexGeo, vortexMat);
  vortexMesh.position.z = -0.15;
  disposables.geometries.push(vortexGeo);
  disposables.materials.push(vortexMat);
  group.add(vortexMesh);

  return {
    group,
    ringPivot,
    vortexMat,
  };
}

/**
 * Chapter 5: Contact & Finale Vertical Chromatic Light Curtain (01:58 - 02:06 in video)
 */
export function buildContactEndingGroup(disposables) {
  const group = new THREE.Group();
  group.name = 'scene-contact-ending';
  group.position.set(0, 0.3, -190);

  const curtainMat = new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      varying vec2 vUv;
      uniform float uTime;
      void main() {
        float colNoise = sin(vUv.x * 54.0 + uTime * 0.25) * cos(vUv.x * 23.0 - uTime * 0.18);
        float streak = smoothstep(0.25, 0.95, abs(colNoise));
        float vert = smoothstep(0.0, 0.35, vUv.y) * (1.0 - smoothstep(0.65, 1.0, vUv.y));
        float centerFocus = exp(-pow((vUv.x - 0.5) * 2.2, 2.0));
        vec3 cyanTint = vec3(0.22, 0.78, 0.95);
        vec3 emeraldTint = vec3(0.25, 0.92, 0.72);
        vec3 col = mix(cyanTint, emeraldTint, 0.5 + 0.5 * sin(vUv.x * 16.0 + uTime * 0.4));
        float alpha = streak * vert * (0.14 + 0.26 * centerFocus);
        gl_FragColor = vec4(col, alpha);
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
  });

  const curtainGeo = new THREE.PlaneGeometry(24, 14);
  const curtainMesh = new THREE.Mesh(curtainGeo, curtainMat);
  disposables.geometries.push(curtainGeo);
  disposables.materials.push(curtainMat);
  group.add(curtainMesh);

  return {
    group,
    curtainMat,
  };
}

/**
 * Shared sparse atmospheric ember/dust particle cloud spanning the active camera frustum.
 */
export function buildAtmosphericParticles(profile, disposables) {
  const count = profile.particleCount;
  const positions = new Float32Array(count * 3);
  const seeds = new Float32Array(count);

  for (let i = 0; i < count; i++) {
    positions[i * 3] = (Math.random() - 0.5) * 18.0;
    positions[i * 3 + 1] = (Math.random() - 0.5) * 10.5;
    positions[i * 3 + 2] = (Math.random() - 0.5) * 22.0;
    seeds[i] = Math.random() * 100.0;
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.setAttribute('aSeed', new THREE.BufferAttribute(seeds, 1));

  const mat = new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uColor: { value: new THREE.Color('#f7c474') },
      uOpacity: { value: 0.78 },
      uPixelRatio: { value: Math.min(profile.maxDpr, 1.5) },
    },
    vertexShader: /* glsl */ `
      attribute float aSeed;
      uniform float uTime;
      uniform float uPixelRatio;
      varying float vAlpha;
      void main() {
        vec3 p = position;
        p.x += sin(uTime * 0.35 + aSeed) * 0.45;
        p.y += mod(uTime * 0.22 + aSeed, 10.5) - 5.25 - position.y * 0.2;
        vec4 mvPosition = modelViewMatrix * vec4(p, 1.0);
        gl_Position = projectionMatrix * mvPosition;
        float size = (18.0 + 14.0 * sin(aSeed)) * uPixelRatio;
        gl_PointSize = clamp(size / max(1.0, -mvPosition.z), 1.5, 9.0);
        vAlpha = 0.4 + 0.6 * (0.5 + 0.5 * sin(uTime * 1.1 + aSeed * 3.1));
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 uColor;
      uniform float uOpacity;
      varying float vAlpha;
      void main() {
        vec2 c = gl_PointCoord - vec2(0.5);
        float d = dot(c, c);
        if (d > 0.25) discard;
        float glow = exp(-d * 14.0);
        gl_FragColor = vec4(uColor, glow * vAlpha * uOpacity);
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });

  const points = new THREE.Points(geo, mat);
  points.frustumCulled = false;
  disposables.geometries.push(geo);
  disposables.materials.push(mat);
  return { points, mat };
}
