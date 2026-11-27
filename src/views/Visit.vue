<template>
  <section class="visit-shell" aria-label="Visit Iopic">
    <div class="visit-layout">
      <div class="visit-panel video-panel">
        <p class="eyebrow">VISIT IOPIC</p>
        <div class="headline-row">
          <h1>Experience the Iopic field</h1>
          <div class="live-badge" aria-label="IME live notification">
            <span class="live-dot" aria-hidden="true"></span>
            <span>IME live</span>
          </div>
        </div>
        <p class="intro">
          Step into the sovereign, living system behind the people, devices, and decisions shaping the
          next planetary operating layer.
        </p>

        <div class="video-wrap">
          <iframe
            class="visit-video"
            :src="videoEmbedUrl"
            title="Iopic world introduction"
            frameborder="0"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            referrerpolicy="strict-origin-when-cross-origin"
            allowfullscreen
          ></iframe>
        </div>
      </div>

      <div class="visit-panel form-panel">
        <div class="form-header">
          <p class="eyebrow">REGISTER YOUR VISIT</p>
          <h2>Reserve your place</h2>
        </div>

        <form class="visitor-form" @submit.prevent="submitVisit">
          <label>
            Full name
            <input v-model="form.name" type="text" name="name" placeholder="Your name" required />
          </label>

          <label>
            Email address
            <input v-model="form.email" type="email" name="email" placeholder="you@example.com" required />
          </label>

          <label>
            Organization / affiliation
            <input
              v-model="form.organization"
              type="text"
              name="organization"
              placeholder="Iopic Labs, civic group, studio..."
            />
          </label>

          <div class="capture-box">
            <div class="capture-header">
              <span>Show your face</span>
              <button type="button" class="secondary-btn" @click="cameraActive ? stopCamera() : startCamera()">
                {{ cameraActive ? 'Stop camera' : 'Start camera' }}
              </button>
            </div>

            <div class="camera-stage">
              <video ref="videoRef" autoplay playsinline muted></video>
              <canvas ref="canvasRef" class="hidden-canvas"></canvas>
              <div v-if="!cameraActive" class="camera-overlay">
                {{ cameraError || 'Camera is starting…' }}
              </div>
            </div>

            <button type="button" class="capture-btn" :disabled="!cameraActive" @click="captureFace">
              Capture face image
            </button>

            <img
              v-if="capturedImage"
              :src="capturedImage"
              alt="Captured face preview"
              class="captured-face"
            />
          </div>

          <label>
            Interest in visiting
            <select v-model="form.interest" name="interest" required>
              <option value="">Select an option</option>
              <option value="Media tour">Media tour</option>
              <option value="Strategic meeting">Strategic meeting</option>
              <option value="Research collaboration">Research collaboration</option>
              <option value="Investor inquiry">Investor inquiry</option>
              <option value="General visit">General visit</option>
            </select>
          </label>

          <label>
            Notes
            <textarea
              v-model="form.notes"
              name="notes"
              rows="4"
              placeholder="Tell us what you would like to explore or discuss."
            ></textarea>
          </label>

          <button type="submit">Register visit</button>
        </form>

        <button type="button" class="join-issac-button" @click="goToIssacJoin">
          Join ISSAC Collaborative
        </button>

        <p v-if="statusMessage" class="status" role="status" aria-live="polite">
          {{ statusMessage }}
        </p>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import { onMounted, onUnmounted, reactive, ref } from 'vue';
import { useRouter } from 'vue-router';
import { addDoc, collection } from 'firebase/firestore';
import { db } from '@/firebase';

const router = useRouter();
const videoEmbedUrl = 'https://www.youtube.com/embed/saBaDzsUPLY?si=ICcdmgM5if4tvgD5';

const STORAGE_KEY = 'iopic-visitor-registry';

const form = reactive({
  name: '',
  email: '',
  organization: '',
  interest: '',
  notes: '',
  faceImage: '',
});

const statusMessage = ref('');
const videoRef = ref<HTMLVideoElement | null>(null);
const canvasRef = ref<HTMLCanvasElement | null>(null);
const capturedImage = ref('');
const cameraActive = ref(false);
const cameraError = ref('');
let mediaStream: MediaStream | null = null;

const loadVisitors = (): Array<Record<string, unknown>> => {
  if (typeof window === 'undefined') {
    return [];
  }

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as Array<Record<string, unknown>>) : [];
  } catch {
    return [];
  }
};

const persistLocalFallback = (entry: Record<string, unknown>) => {
  const registry = loadVisitors();
  registry.push(entry);

  if (typeof window !== 'undefined') {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(registry));
  }
};

const startCamera = async () => {
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
    cameraError.value = 'This browser does not support camera access.';
    return;
  }

  if (cameraActive.value && mediaStream) {
    return;
  }

  cameraError.value = '';

  try {
    mediaStream = await navigator.mediaDevices.getUserMedia({
      video: {
        facingMode: 'user',
        width: { ideal: 640 },
        height: { ideal: 480 },
      },
    });

    if (videoRef.value) {
      videoRef.value.srcObject = mediaStream;
      await videoRef.value.play();
      videoRef.value.style.transform = 'scaleX(-1)';
    }

    cameraActive.value = true;
  } catch (error) {
    cameraActive.value = false;
    cameraError.value = error instanceof Error ? error.message : 'Unable to access camera.';
    if (mediaStream) {
      mediaStream.getTracks().forEach((track) => track.stop());
      mediaStream = null;
    }
  }
};

const stopCamera = () => {
  if (mediaStream) {
    mediaStream.getTracks().forEach((track) => track.stop());
    mediaStream = null;
  }

  if (videoRef.value) {
    videoRef.value.srcObject = null;
    videoRef.value.style.transform = '';
  }

  cameraActive.value = false;
  cameraError.value = '';
};

const goToIssacJoin = () => {
  router.push({ name: 'JoinISSACCollaborative' });
};

const goHome = () => {
  router.replace({ name: 'home' });
};

const captureFace = () => {
  if (!videoRef.value || !canvasRef.value || !cameraActive.value) {
    cameraError.value = 'Camera is not ready yet.';
    return;
  }

  const video = videoRef.value;
  const canvas = canvasRef.value;

  if (!video.videoWidth || !video.videoHeight) {
    cameraError.value = 'Camera image is not ready yet.';
    return;
  }

  canvas.width = video.videoWidth;
  canvas.height = video.videoHeight;
  const context = canvas.getContext('2d');

  if (!context) {
    cameraError.value = 'Unable to capture face image.';
    return;
  }

  context.drawImage(video, 0, 0, canvas.width, canvas.height);
  capturedImage.value = canvas.toDataURL('image/jpeg', 0.9);
  form.faceImage = capturedImage.value;
  cameraError.value = '';
};

const submitVisit = async () => {
  const entry = {
    ...form,
    createdAt: new Date().toISOString(),
  };

  const fallbackName = form.name.trim();

  try {
    await addDoc(collection(db, 'visitors'), entry);
    statusMessage.value = `${fallbackName || 'Visitor'} has been registered for a visit. We will reach out shortly.`;
  } catch (error) {
    console.warn('Firestore visitor registration failed; falling back to localStorage.', error);
    persistLocalFallback(entry);
    statusMessage.value = `${fallbackName || 'Visitor'} has been saved locally for follow-up. Firestore is unavailable right now.`;
  }

  form.name = '';
  form.email = '';
  form.organization = '';
  form.interest = '';
  form.notes = '';
  form.faceImage = '';
  capturedImage.value = '';

  stopCamera();
  goHome();
};

onMounted(() => {
  void startCamera();
});

onUnmounted(() => {
  stopCamera();
});
</script>

<style scoped>
.visit-shell {
  min-height: 100vh;
  display: grid;
  place-items: center;
  padding: 2rem 1rem;
  background:
    radial-gradient(circle at top, rgba(34, 211, 238, 0.18), transparent 28%),
    linear-gradient(180deg, rgba(2, 6, 23, 0.98), rgba(15, 23, 42, 1));
  color: #e2f7ff;
}

.visit-layout {
  width: min(1180px, 100%);
  display: grid;
  grid-template-columns: minmax(0, 1.15fr) minmax(320px, 0.85fr);
  gap: 1.5rem;
}

.visit-panel {
  background: rgba(8, 15, 25, 0.86);
  border: 1px solid rgba(103, 232, 249, 0.24);
  border-radius: 28px;
  padding: clamp(1.5rem, 3vw, 2.5rem);
  box-shadow: 0 20px 40px rgba(2, 6, 23, 0.42);
}

.eyebrow {
  margin: 0 0 0.6rem;
  font-size: 0.72rem;
  letter-spacing: 0.34rem;
  text-transform: uppercase;
  font-weight: 800;
  color: #67e8f9;
}

h1,
h2 {
  margin: 0;
  color: #f8fdff;
}

.headline-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.9rem;
  flex-wrap: wrap;
}

h1 {
  font-size: clamp(2.2rem, 5vw, 4rem);
  line-height: 1.06;
}

.live-badge {
  display: inline-flex;
  align-items: center;
  gap: 0.55rem;
  padding: 0.45rem 0.75rem;
  border-radius: 999px;
  border: 1px solid rgba(248, 113, 113, 0.4);
  background: rgba(127, 29, 29, 0.22);
  color: #fecaca;
  font-size: 0.7rem;
  font-weight: 900;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  box-shadow: 0 0 18px rgba(248, 113, 113, 0.18);
}

.live-dot {
  width: 0.7rem;
  height: 0.7rem;
  border-radius: 50%;
  background: #f87171;
  box-shadow: 0 0 0 0 rgba(248, 113, 113, 0.8);
  animation: livePulse 1.8s infinite;
}

@keyframes livePulse {
  0% {
    box-shadow: 0 0 0 0 rgba(248, 113, 113, 0.7);
    transform: scale(1);
  }
  70% {
    box-shadow: 0 0 0 10px rgba(248, 113, 113, 0);
    transform: scale(1.05);
  }
  100% {
    box-shadow: 0 0 0 0 rgba(248, 113, 113, 0);
    transform: scale(1);
  }
}

h2 {
  font-size: clamp(1.6rem, 3vw, 2.5rem);
}

.intro {
  margin: 1rem 0 1.5rem;
  max-width: 56ch;
  color: rgba(226, 247, 255, 0.84);
  line-height: 1.75;
  font-size: 1.05rem;
}

.video-wrap {
  position: relative;
  width: 100%;
  aspect-ratio: 16 / 9;
  overflow: hidden;
  border-radius: 20px;
  border: 1px solid rgba(103, 232, 249, 0.26);
  background: rgba(15, 23, 42, 0.7);
  box-shadow: 0 12px 28px rgba(34, 211, 238, 0.12);
}

.visit-video {
  width: 100%;
  height: 100%;
  display: block;
  border: 0;
}

.form-header {
  margin-bottom: 1.25rem;
}

.visitor-form {
  display: grid;
  gap: 1rem;
}

.capture-box {
  display: grid;
  gap: 0.75rem;
  padding: 1rem;
  border: 1px solid rgba(103, 232, 249, 0.24);
  border-radius: 18px;
  background: rgba(15, 23, 42, 0.68);
}

.capture-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 0.75rem;
  font-weight: 700;
  color: #dff8ff;
}

.camera-stage {
  position: relative;
  width: 100%;
  aspect-ratio: 4 / 3;
  border-radius: 16px;
  overflow: hidden;
  background: rgba(2, 6, 23, 0.9);
  border: 1px solid rgba(103, 232, 249, 0.22);
}

.camera-stage video {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
  background: #020817;
}

.camera-overlay {
  position: absolute;
  inset: 0;
  display: grid;
  place-items: center;
  text-align: center;
  padding: 1rem;
  font-size: 0.9rem;
  font-weight: 700;
  color: rgba(226, 247, 255, 0.82);
  background: rgba(2, 6, 23, 0.52);
}

.capture-btn,
.secondary-btn {
  appearance: none;
  border: none;
  cursor: pointer;
  transition: transform 0.2s ease, box-shadow 0.2s ease, opacity 0.2s ease;
}

.secondary-btn {
  border-radius: 999px;
  padding: 0.55rem 0.9rem;
  background: rgba(103, 232, 249, 0.12);
  color: #dff8ff;
  border: 1px solid rgba(103, 232, 249, 0.26);
  font-size: 0.75rem;
  font-weight: 800;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.capture-btn {
  border-radius: 12px;
  padding: 0.8rem 1rem;
  background: linear-gradient(135deg, #67e8f9, #1d4ed8 85%);
  color: #031826;
  font-weight: 900;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.capture-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.secondary-btn:hover,
.capture-btn:hover {
  transform: translateY(-1px);
}

.captured-face {
  width: 100%;
  max-height: 200px;
  object-fit: cover;
  border-radius: 14px;
  border: 1px solid rgba(103, 232, 249, 0.22);
  background: rgba(2, 6, 23, 0.7);
}

.hidden-canvas {
  display: none;
}

label {
  display: grid;
  gap: 0.45rem;
  font-size: 0.92rem;
  font-weight: 600;
  color: rgba(218, 244, 255, 0.92);
}

input,
select,
textarea,
button {
  font: inherit;
}

input,
select,
textarea {
  width: 100%;
  border: 1px solid rgba(103, 232, 249, 0.26);
  border-radius: 12px;
  background: rgba(15, 23, 42, 0.8);
  color: #f8fdff;
  padding: 0.8rem 0.9rem;
  box-sizing: border-box;
  transition: border-color 0.2s ease, box-shadow 0.2s ease;
}

input::placeholder,
textarea::placeholder {
  color: rgba(191, 219, 254, 0.55);
}

input:focus,
select:focus,
textarea:focus {
  outline: none;
  border-color: rgba(103, 232, 249, 0.7);
  box-shadow: 0 0 0 3px rgba(103, 232, 249, 0.14);
}

textarea {
  resize: vertical;
  min-height: 100px;
}

button {
  margin-top: 0.35rem;
  border: none;
  border-radius: 999px;
  padding: 0.9rem 1.3rem;
  background: linear-gradient(135deg, #67e8f9, #1d4ed8 85%);
  color: #031826;
  font-weight: 900;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  cursor: pointer;
  transition: transform 0.2s ease, box-shadow 0.2s ease;
}

button:hover {
  transform: translateY(-1px);
  box-shadow: 0 12px 24px rgba(34, 211, 238, 0.22);
}

.join-issac-button {
  width: 100%;
  margin-top: 1rem;
  border: 1px solid rgba(163, 230, 53, 0.5);
  border-radius: 14px;
  background: rgba(15, 23, 42, 0.8);
  color: #d9f99d;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  padding: 0.95rem 1rem;
  transition: border-color 0.2s ease, background 0.2s ease;
}

.join-issac-button:hover {
  background: rgba(163, 230, 53, 0.1);
  border-color: rgba(163, 230, 53, 0.9);
}

.status {
  margin-top: 1rem;
  padding: 0.8rem 0.9rem;
  border-radius: 12px;
  background: rgba(34, 197, 94, 0.12);
  border: 1px solid rgba(74, 222, 128, 0.28);
  color: #d1fae5;
  font-weight: 600;
}

@media (max-width: 900px) {
  .visit-layout {
    grid-template-columns: 1fr;
  }
}
</style>
