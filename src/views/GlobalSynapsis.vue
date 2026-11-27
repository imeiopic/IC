<template>
  <div class="synapsis-page">
    <div class="synapsis-shell">
      <div class="synapsis-stage" ref="containerRef" aria-label="IOPIC global synapsis globe" />

      <aside class="synapsis-inspector" aria-live="polite">
        <p class="eyebrow">Selected node</p>
        <h2>{{ selectedNode.label }}</h2>
        <div class="inspector-metadata">
          <span>{{ selectedNode.status }}</span>
          <span>{{ selectedNode.coordinates.lat.toFixed(2) }}°, {{ selectedNode.coordinates.lng.toFixed(2) }}°</span>
          <span>{{ selectedNode.coordinates.altitude }}m altitude</span>
        </div>

        <div class="peer-list" aria-label="Connected peers">
          <span class="peer-label">Connected peers</span>
          <ul>
            <li v-for="peer in selectedNode.connectedPeers" :key="peer">
              {{ nodeLookup[peer]?.label || peer }}
            </li>
          </ul>
        </div>
      </aside>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';

type SynapsisStatus = 'active' | 'syncing' | 'idle';

type SynapsisNode = {
  id: string;
  label: string;
  coordinates: {
    lat: number;
    lng: number;
    altitude: number;
  };
  status: SynapsisStatus;
  connectedPeers: string[];
};

type SynapsisLink = {
  sourceId: string;
  targetId: string;
  bandwidthLoad: number;
  timestamp: number;
};

const containerRef = ref<HTMLElement | null>(null);
const selectedNodeId = ref('VRE-03');

const nodes: SynapsisNode[] = [
  { id: 'VRE-01', label: 'Cleveland Sovereign Relay', coordinates: { lat: 41.4993, lng: -81.6944, altitude: 180 }, status: 'active', connectedPeers: ['VRE-02', 'VRE-03', 'VRE-06'] },
  { id: 'VRE-02', label: 'Los Angeles Peer Hub', coordinates: { lat: 34.0522, lng: -118.2437, altitude: 90 }, status: 'syncing', connectedPeers: ['VRE-01', 'VRE-04', 'VRE-07'] },
  { id: 'VRE-03', label: 'London Validator', coordinates: { lat: 51.5072, lng: -0.1276, altitude: 35 }, status: 'active', connectedPeers: ['VRE-01', 'VRE-05', 'VRE-08'] },
  { id: 'VRE-04', label: 'Tokyo Consensus Node', coordinates: { lat: 35.6762, lng: 139.6503, altitude: 120 }, status: 'active', connectedPeers: ['VRE-02', 'VRE-05', 'VRE-09'] },
  { id: 'VRE-05', label: 'Johannesburg Relay', coordinates: { lat: -26.2041, lng: 28.0473, altitude: 65 }, status: 'syncing', connectedPeers: ['VRE-03', 'VRE-04', 'VRE-10'] },
  { id: 'VRE-06', label: 'São Paulo Mesh Gate', coordinates: { lat: -23.5505, lng: -46.6333, altitude: 75 }, status: 'idle', connectedPeers: ['VRE-01', 'VRE-10'] },
  { id: 'VRE-07', label: 'Dubai Sovereign Bridge', coordinates: { lat: 25.2048, lng: 55.2708, altitude: 140 }, status: 'active', connectedPeers: ['VRE-02', 'VRE-08'] },
  { id: 'VRE-08', label: 'Singapore Relay Nexus', coordinates: { lat: 1.3521, lng: 103.8198, altitude: 150 }, status: 'active', connectedPeers: ['VRE-03', 'VRE-07', 'VRE-09'] },
  { id: 'VRE-09', label: 'Sydney Orbit Node', coordinates: { lat: -33.8688, lng: 151.2093, altitude: 88 }, status: 'syncing', connectedPeers: ['VRE-04', 'VRE-08', 'VRE-10'] },
  { id: 'VRE-10', label: 'Cape Town Thread Hub', coordinates: { lat: -33.9249, lng: 18.4241, altitude: 96 }, status: 'active', connectedPeers: ['VRE-05', 'VRE-06', 'VRE-09'] },
];

const links: SynapsisLink[] = [
  { sourceId: 'VRE-01', targetId: 'VRE-02', bandwidthLoad: 88, timestamp: Date.now() - 2000 },
  { sourceId: 'VRE-01', targetId: 'VRE-03', bandwidthLoad: 76, timestamp: Date.now() - 3600 },
  { sourceId: 'VRE-01', targetId: 'VRE-06', bandwidthLoad: 62, timestamp: Date.now() - 5600 },
  { sourceId: 'VRE-02', targetId: 'VRE-04', bandwidthLoad: 94, timestamp: Date.now() - 4200 },
  { sourceId: 'VRE-02', targetId: 'VRE-07', bandwidthLoad: 69, timestamp: Date.now() - 8000 },
  { sourceId: 'VRE-03', targetId: 'VRE-05', bandwidthLoad: 73, timestamp: Date.now() - 5000 },
  { sourceId: 'VRE-03', targetId: 'VRE-08', bandwidthLoad: 90, timestamp: Date.now() - 1200 },
  { sourceId: 'VRE-04', targetId: 'VRE-09', bandwidthLoad: 82, timestamp: Date.now() - 10000 },
  { sourceId: 'VRE-04', targetId: 'VRE-05', bandwidthLoad: 71, timestamp: Date.now() - 15000 },
  { sourceId: 'VRE-05', targetId: 'VRE-10', bandwidthLoad: 86, timestamp: Date.now() - 7000 },
  { sourceId: 'VRE-06', targetId: 'VRE-10', bandwidthLoad: 58, timestamp: Date.now() - 25800 },
  { sourceId: 'VRE-07', targetId: 'VRE-08', bandwidthLoad: 95, timestamp: Date.now() - 2400 },
  { sourceId: 'VRE-08', targetId: 'VRE-09', bandwidthLoad: 91, timestamp: Date.now() - 6400 },
  { sourceId: 'VRE-09', targetId: 'VRE-10', bandwidthLoad: 77, timestamp: Date.now() - 9200 },
];

const nodeLookup = Object.fromEntries(nodes.map((node) => [node.id, node]));
const selectedNode = computed(() => nodeLookup[selectedNodeId.value] ?? nodes[0]);

let renderer: THREE.WebGLRenderer | null = null;
let scene: THREE.Scene | null = null;
let camera: THREE.PerspectiveCamera | null = null;
let controls: OrbitControls | null = null;
let animationFrame: number | null = null;
let nodeMeshes: THREE.Mesh[] = [];
let networkGroup: THREE.Group | null = null;
let earthSphere: THREE.Mesh | null = null;

const latLngToVector3 = (lat: number, lng: number, radius = 50) => {
  const phi = (90 - lat) * (Math.PI / 180);
  const theta = (lng + 180) * (Math.PI / 180);
  const x = -(radius * Math.sin(phi) * Math.cos(theta));
  const y = radius * Math.cos(phi);
  const z = radius * Math.sin(phi) * Math.sin(theta);
  return new THREE.Vector3(x, y, z);
};

const setSelectedNode = (nodeId: string) => {
  selectedNodeId.value = nodeId;
};

const buildGlobe = () => {
  if (!containerRef.value) return;

  scene = new THREE.Scene();
  scene.background = new THREE.Color(0x020817);
  scene.fog = new THREE.Fog(0x020817, 110, 210);

  camera = new THREE.PerspectiveCamera(52, containerRef.value.clientWidth / containerRef.value.clientHeight, 0.1, 1000);
  camera.position.set(0, 34, 120);

  renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(containerRef.value.clientWidth, containerRef.value.clientHeight);
  containerRef.value.appendChild(renderer.domElement);

  controls = new OrbitControls(camera, renderer.domElement);
  controls.enablePan = false;
  controls.enableDamping = true;
  controls.enableZoom = true;
  controls.minDistance = 65;
  controls.maxDistance = 170;
  controls.autoRotate = true;
  controls.autoRotateSpeed = 0.7;

  const ambient = new THREE.AmbientLight(0x9fe8ff, 1.1);
  scene.add(ambient);

  const rimLight = new THREE.PointLight(0x7dd3fc, 2.2, 250);
  rimLight.position.set(80, 60, 80);
  scene.add(rimLight);

  const globeGroup = new THREE.Group();
  networkGroup = new THREE.Group();
  scene.add(globeGroup);
  scene.add(networkGroup);

  const planetGeometry = new THREE.SphereGeometry(46, 48, 48);
  const planetMaterial = new THREE.MeshStandardMaterial({
    color: 0x071d32,
    emissive: 0x0c2e45,
    metalness: 0.3,
    roughness: 0.7,
    transparent: true,
    opacity: 0.7,
  });

  earthSphere = new THREE.Mesh(planetGeometry, planetMaterial);
  globeGroup.add(earthSphere);

  const wireframe = new THREE.Mesh(
    new THREE.SphereGeometry(47.5, 32, 32),
    new THREE.MeshBasicMaterial({ color: 0x5eead4, wireframe: true, transparent: true, opacity: 0.18 })
  );
  globeGroup.add(wireframe);

  const arcMaterial = new THREE.LineBasicMaterial({ color: 0x67e8f9, transparent: true, opacity: 0.75 });

  links.forEach((link) => {
    const source = nodeLookup[link.sourceId];
    const target = nodeLookup[link.targetId];
    if (!source || !target) return;

    const start = latLngToVector3(source.coordinates.lat, source.coordinates.lng, 47.5);
    const end = latLngToVector3(target.coordinates.lat, target.coordinates.lng, 47.5);
    const mid = start.clone().add(end).multiplyScalar(0.5).normalize().multiplyScalar(60 + link.bandwidthLoad * 0.18);
    const curve = new THREE.QuadraticBezierCurve3(start, mid, end);
    const points = curve.getPoints(64);
    const geometry = new THREE.BufferGeometry().setFromPoints(points);
    const line = new THREE.Line(geometry, arcMaterial.clone());
    (line.material as THREE.LineBasicMaterial).color.setHex(link.bandwidthLoad >= 90 ? 0x67e8f9 : link.bandwidthLoad >= 75 ? 0x4ade80 : 0xa78bfa);
    (line.material as THREE.LineBasicMaterial).opacity = 0.5 + (link.bandwidthLoad / 150);
    networkGroup?.add(line);
  });

  const nodeGeometry = new THREE.SphereGeometry(1.8, 18, 18);
  nodes.forEach((node) => {
    const point = latLngToVector3(node.coordinates.lat, node.coordinates.lng, 49.5);
    const material = new THREE.MeshStandardMaterial({
      color: node.status === 'active' ? 0x67e8f9 : node.status === 'syncing' ? 0xfacc15 : 0xa78bfa,
      emissive: node.status === 'active' ? 0x0ea5e9 : node.status === 'syncing' ? 0xf59e0b : 0x8b5cf6,
      emissiveIntensity: 1.1,
    });

    const mesh = new THREE.Mesh(nodeGeometry, material);
    mesh.position.copy(point);
    mesh.userData = { nodeId: node.id };
    nodeMeshes.push(mesh);
    globeGroup.add(mesh);

    const halo = new THREE.Mesh(
      new THREE.SphereGeometry(2.8, 18, 18),
      new THREE.MeshBasicMaterial({
        color: mesh.material.color,
        transparent: true,
        opacity: 0.22,
      })
    );
    halo.position.copy(point);
    globeGroup.add(halo);
  });

  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();

  const onPointerMove = (event: PointerEvent) => {
    if (!renderer || !camera) return;
    const rect = renderer.domElement.getBoundingClientRect();
    pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(pointer, camera);
    const hits = raycaster.intersectObjects(nodeMeshes, false);
    renderer.domElement.style.cursor = hits.length ? 'pointer' : 'grab';
  };

  const onPointerDown = (event: PointerEvent) => {
    if (!renderer || !camera) return;
    const rect = renderer.domElement.getBoundingClientRect();
    pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(pointer, camera);
    const hits = raycaster.intersectObjects(nodeMeshes, false);
    if (!hits.length) return;
    const target = hits[0].object as THREE.Mesh;
    const nodeId = target.userData.nodeId as string | undefined;
    if (nodeId) {
      setSelectedNode(nodeId);
    }
  };

  renderer.domElement.addEventListener('pointermove', onPointerMove);
  renderer.domElement.addEventListener('pointerdown', onPointerDown);

  const animate = () => {
    if (!scene || !camera || !renderer || !controls || !earthSphere || !networkGroup) return;

    const t = performance.now() * 0.001;
    earthSphere.rotation.y += 0.0008;
    networkGroup.rotation.y += 0.0008;
    nodeMeshes.forEach((mesh, index) => {
      const scale = 1 + Math.sin(t * 2 + index) * 0.12;
      mesh.scale.setScalar(scale);
    });

    controls.update();
    renderer.render(scene, camera);
    animationFrame = requestAnimationFrame(animate);
  };

  animate();
};

onMounted(() => {
  buildGlobe();
});

onBeforeUnmount(() => {
  if (animationFrame) cancelAnimationFrame(animationFrame);
  if (renderer) {
    renderer.dispose();
    renderer.domElement.remove();
  }
  nodeMeshes = [];
});
</script>

<style scoped>
.synapsis-page {
  width: 100%;
  min-height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 1.25rem 0 2rem;
}

.synapsis-shell {
  display: grid;
  grid-template-columns: minmax(0, 2fr) minmax(240px, 320px);
  gap: 1.25rem;
  width: min(1200px, 100%);
  min-height: 740px;
  padding: 1rem;
}

.synapsis-stage {
  position: relative;
  min-height: 700px;
  border-radius: 28px;
  border: 1px solid rgba(103, 232, 249, 0.22);
  background: radial-gradient(circle at center, rgba(14, 116, 144, 0.18), rgba(2, 6, 23, 0.95));
  box-shadow: inset 0 0 65px rgba(34, 211, 238, 0.08), 0 30px 60px rgba(2, 6, 23, 0.38);
  overflow: hidden;
}

.synapsis-stage canvas {
  display: block;
  width: 100%;
  height: 100%;
  cursor: grab;
}

.synapsis-inspector {
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: 1rem;
  padding: 1.5rem;
  border-radius: 28px;
  border: 1px solid rgba(103, 232, 249, 0.2);
  background: rgba(8, 15, 25, 0.72);
  box-shadow: 0 18px 36px rgba(2, 6, 23, 0.25);
}

.eyebrow {
  margin: 0;
  font-size: 0.7rem;
  letter-spacing: 0.25rem;
  text-transform: uppercase;
  color: #67e8f9;
}

h2 {
  margin: 0;
  font-size: clamp(1.8rem, 2vw, 2.4rem);
  line-height: 1.1;
}

.inspector-metadata {
  display: flex;
  flex-wrap: wrap;
  gap: 0.55rem;
  color: rgba(219, 234, 254, 0.8);
  font-size: 0.8rem;
  text-transform: uppercase;
  letter-spacing: 0.08rem;
}

.peer-list {
  display: grid;
  gap: 0.6rem;
}

.peer-label {
  font-size: 0.68rem;
  text-transform: uppercase;
  letter-spacing: 0.18rem;
  color: rgba(103, 232, 249, 0.9);
}

.peer-list ul {
  list-style: none;
  margin: 0;
  padding: 0;
  display: grid;
  gap: 0.45rem;
}

.peer-list li {
  padding: 0.7rem 0.8rem;
  border: 1px solid rgba(148, 163, 184, 0.18);
  border-radius: 12px;
  color: rgba(224, 242, 254, 0.88);
  background: rgba(15, 23, 42, 0.45);
}

@media (max-width: 980px) {
  .synapsis-shell {
    grid-template-columns: 1fr;
  }

  .synapsis-stage {
    min-height: 440px;
  }
}
</style>
