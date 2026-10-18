<template>
  <CContainer fluid class="vre-substrate p-0 bg-black min-vh-100 overflow-hidden font-mono text-white">
    <div class="vre-hud fixed-top p-4 d-flex justify-content-between align-items-start z-max pointer-events-none">
      <div class="hud-left pointer-events-auto">
        <div class="d-flex align-items-center gap-3 mb-2">
          <img src="/images/iologo.png" alt="IOPIC" width="45" class="animate-pulse" />
          <h1 class="text-glow text-info m-0 italic font-black h4">VRE_OS.GLOBAL</h1>
        </div>
        <CBadge color="info" variant="outline" class="tiny tracking-widest px-3">
          NODE_CLUSTER: {{ entityData?.cluster_id || 'SCANNING_GEO_LOCK...' }}
        </CBadge>
      </div>

      <div class="hud-right text-end pointer-events-auto">
        <div class="equity-pulse text-success font-black h5 m-0">{{ userBalance }} IO$</div>
        <div class="tiny text-zinc-500 uppercase">Schumann_Sync: 7.83Hz</div>
        <div class="tiny text-cyan-300 uppercase mt-1">SUID_ACTIVE: {{ activeSUIDCount }}/{{ totalSUIDNodes }}</div>
      </div>
    </div>

    <div ref="viewportRef" class="world-viewport position-relative w-100 vh-100 bg-zinc-950 d-flex align-items-center justify-content-center"></div>

    <div class="fixed-bottom p-4 z-max d-flex justify-content-center">
      <div class="dock-substrate bg-zinc-900 bg-opacity-80 border border-zinc-800 rounded-pill px-4 py-2 shadow-lg d-flex gap-4 backdrop-blur">
        <CButton color="link" class="text-info p-0" title="PEOPLE" @click="transit('People')">
          <i class="bi bi-people-fill h4"></i>
        </CButton>
        <div class="vr-divider border-end border-zinc-800"></div>
        <CButton color="link" class="text-success p-0" title="COMMERCE" @click="transit('Commerce')">
          <i class="bi bi-shop h4"></i>
        </CButton>
        <div class="vr-divider border-end border-zinc-800"></div>
        <CButton color="link" class="text-warning p-0" title="REALITY" @click="transit('Reality')">
          <i class="bi bi-cpu h4"></i>
        </CButton>
        <div class="vr-divider border-end border-zinc-800"></div>
        <CButton color="link" class="text-white p-0" title="ENTITY" @click="transit('Entity')">
          <i class="bi bi-shield-lock h4"></i>
        </CButton>
      </div>
    </div>
  </CContainer>
</template>

<script setup lang="ts">
import { ref, onMounted, onBeforeUnmount } from 'vue';
import { useRouter } from 'vue-router';
import { doc, onSnapshot } from 'firebase/firestore';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { db, auth } from '../firebase';
import {
  createSovereignNodeState,
  toggleSUIDNodeState,
  type SovereignNodeState
} from '../services/sovereignMesh';

const router = useRouter();
const userBalance = ref(0);
const entityData = ref<any>(null);
const viewportRef = ref<HTMLElement | null>(null);
const activeSUIDCount = ref(0);
const totalSUIDNodes = ref(0);

let scene: THREE.Scene | null = null;
let camera: THREE.PerspectiveCamera | null = null;
let renderer: THREE.WebGLRenderer | null = null;
let composer: EffectComposer | null = null;
let controls: OrbitControls | null = null;
let meshGroup: THREE.Group | null = null;
let animationFrameId: number | null = null;

const initVRE = () => {
  if (auth.currentUser) {
    onSnapshot(doc(db, 'users', auth.currentUser.uid), (snap) => {
      if (snap.exists()) {
        entityData.value = snap.data();
        userBalance.value = snap.data().iowb?.balance || 0;
      }
    });
  }
};

const setupSovereignMesh = () => {
  if (!viewportRef.value) return;

  scene = new THREE.Scene();
  scene.background = new THREE.Color(0x030307);

  camera = new THREE.PerspectiveCamera(75, viewportRef.value.clientWidth / viewportRef.value.clientHeight, 0.1, 1200);
  camera.position.set(0, 55, 160);

  renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(viewportRef.value.clientWidth, viewportRef.value.clientHeight);
  renderer.toneMapping = THREE.ReinhardToneMapping;
  viewportRef.value.appendChild(renderer.domElement);

  controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.enablePan = false;
  controls.enableZoom = true;

  composer = new EffectComposer(renderer);
  composer.addPass(new RenderPass(scene, camera));

  const bloomPass = new UnrealBloomPass(
    new THREE.Vector2(viewportRef.value.clientWidth, viewportRef.value.clientHeight),
    1.3,
    0.5,
    0.8
  );
  composer.addPass(bloomPass);

  meshGroup = new THREE.Group();
  scene.add(meshGroup);

  const gridSize = 28;
  const spacing = 6;
  const nodeGeometry = new THREE.IcosahedronGeometry(0.7, 0);

  for (let x = 0; x < gridSize; x++) {
    for (let z = 0; z < gridSize; z++) {
      const nodeMaterial = new THREE.MeshBasicMaterial({
        color: 0x00e5ff,
        transparent: true,
        opacity: 0.2
      });

      const node = new THREE.Mesh(nodeGeometry, nodeMaterial);
      const nodeState = createSovereignNodeState(`suid_${x}_${z}`);
      node.position.set((x - gridSize / 2) * spacing, 0, (z - gridSize / 2) * spacing);
      node.userData = { state: nodeState };
      meshGroup.add(node);
    }
  }

  totalSUIDNodes.value = meshGroup.children.length;
  activeSUIDCount.value = 0;

  const ambient = new THREE.AmbientLight(0x72f1ff, 0.7);
  const keyLight = new THREE.PointLight(0x00d9ff, 1.4, 500);
  keyLight.position.set(0, 80, 120);
  scene.add(ambient, keyLight);

  const raycaster = new THREE.Raycaster();
  const mouse = new THREE.Vector2();

  const onPointerDown = (event: MouseEvent) => {
    if (!renderer || !camera || !meshGroup) return;

    const rect = renderer.domElement.getBoundingClientRect();
    mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;

    raycaster.setFromCamera(mouse, camera);
    const intersects = raycaster.intersectObjects(meshGroup.children, false);
    if (!intersects.length) return;

    const target = intersects[0].object as THREE.Mesh;
    const nextState = toggleSUIDNodeState(target.userData.state as SovereignNodeState);
    target.userData.state = nextState;

    const material = target.material as THREE.MeshBasicMaterial;
    if (nextState.active) {
      material.color.setHex(0xf5d76d);
      material.opacity = 1;
    } else {
      material.color.setHex(0x00e5ff);
      material.opacity = 0.25;
    }

    activeSUIDCount.value = meshGroup.children.reduce((count, child) => {
      const nodeState = (child as THREE.Mesh).userData.state as SovereignNodeState | undefined;
      return count + (nodeState?.active ? 1 : 0);
    }, 0);
  };

  renderer.domElement.addEventListener('pointerdown', onPointerDown);

  const animate = () => {
    if (!scene || !camera || !renderer || !composer || !meshGroup || !controls) return;

    const t = performance.now() * 0.001;
    meshGroup.children.forEach((child) => {
      const node = child as THREE.Mesh;
      const material = node.material as THREE.MeshBasicMaterial;
      const state = node.userData.state as SovereignNodeState;
      const pulse = Math.sin(t * 1.4 + node.position.x / 10 + node.position.z / 12) * 0.5 + 0.5;
      const y = Math.sin(t * 2.1 + node.position.x * 0.2 + node.position.z * 0.2) * 2.2;
      node.position.y = y;
      node.scale.setScalar(state.active ? 1.28 + pulse * 0.35 : 0.9 + pulse * 0.28);

      if (state.active) {
        material.color.setHSL(0.14, 0.9, 0.62 + pulse * 0.12);
        material.opacity = 0.9 + pulse * 0.1;
      } else {
        material.color.setHSL(0.52, 1, 0.55 + pulse * 0.12);
        material.opacity = 0.18 + pulse * 0.12;
      }
    });

    controls.update();
    composer.render();
    animationFrameId = requestAnimationFrame(animate);
  };

  animate();

  const resizeObserver = new ResizeObserver(() => {
    if (!viewportRef.value || !camera || !renderer || !composer) return;
    camera.aspect = viewportRef.value.clientWidth / viewportRef.value.clientHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(viewportRef.value.clientWidth, viewportRef.value.clientHeight);
    composer.setSize(viewportRef.value.clientWidth, viewportRef.value.clientHeight);
  });
  resizeObserver.observe(viewportRef.value);

  (renderer.domElement as HTMLCanvasElement & { __resizeObserver?: ResizeObserver }).__resizeObserver = resizeObserver;
};

const transit = (name: string) => router.push({ name });

onMounted(() => {
  initVRE();
  setupSovereignMesh();
});

onBeforeUnmount(() => {
  if (animationFrameId !== null) cancelAnimationFrame(animationFrameId);
  if (renderer) {
    renderer.dispose();
  }
  if (composer) {
    composer.dispose();
  }
  if (viewportRef.value) {
    const canvas = viewportRef.value.querySelector('canvas');
    if (canvas) {
      canvas.remove();
    }
  }
});
</script>

<style scoped>
.vre-substrate { cursor: crosshair; }
.z-max { z-index: 1000; }
.pointer-events-none { pointer-events: none; }
.pointer-events-auto { pointer-events: auto; }
.backdrop-blur { backdrop-filter: blur(10px); }
.text-glow { text-shadow: 0 0 15px rgba(0, 229, 255, 0.6); }

.world-viewport {
  background: radial-gradient(circle at center, rgba(9, 17, 30, 0.95) 0%, rgba(3, 3, 7, 1) 65%);
}

.world-viewport canvas {
  width: 100% !important;
  height: 100% !important;
  display: block;
}

.font-black { font-weight: 900; }
.tiny { font-size: 0.65rem; }
.tracking-widest { letter-spacing: 0.3em; }

.animate-pulse {
  animation: pulse-op 2s infinite;
}

@keyframes pulse-op {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.5; }
}
</style>