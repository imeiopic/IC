// src/composables/FaceAuth.ts
import * as faceapi from 'face-api.js';
import { getFirebaseStorageBaseUrl } from '@/lib/storageMedia';

export const loadFaceModels = async () => {
  const MODEL_URL = getFirebaseStorageBaseUrl('models') || '/models';
  await faceapi.nets.ssdMobilenetv1.loadFromUri(MODEL_URL);
  await faceapi.nets.faceLandmark68Net.loadFromUri(MODEL_URL);
  await faceapi.nets.faceRecognitionNet.loadFromUri(MODEL_URL);
  console.log('--- Face Models Grounded ---');
};

export const loadFaceLivenessModels = async () => {
  const MODEL_URL = getFirebaseStorageBaseUrl('models') || '/models';
  await Promise.all([
    faceapi.nets.ssdMobilenetv1.loadFromUri(MODEL_URL),
    faceapi.nets.faceLandmark68Net.loadFromUri(MODEL_URL),
  ]);
};

// THIS IS THE MISSING LINK
export const getFaceDescriptor = async (videoElement: HTMLVideoElement) => {
  const detection = await faceapi
    .detectSingleFace(videoElement)
    .withFaceLandmarks()
    .withFaceDescriptor();

  if (!detection) {
    console.warn("NO_FACE_SIGHTED");
    return null;
  }

  // Returns the Float32Array descriptor
  return detection.descriptor;
};