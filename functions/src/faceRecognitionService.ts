import { imageSize } from 'image-size';
import * as path from 'path';
import {
  decodeBiometricImageData,
  MAX_FACE_IMAGE_DIMENSION,
  MAX_FACE_MODEL_INPUT_DIMENSION,
} from './biometricUtils';

let tf: typeof import('@tensorflow/tfjs-node') | undefined;
let faceapi: typeof import('@vladmandic/face-api') | undefined;

export class FaceRecognitionError extends Error {
  constructor(message: string, readonly kind: 'invalid-image' | 'no-face' | 'multiple-faces' | 'low-quality') {
    super(message);
    this.name = 'FaceRecognitionError';
  }
}

let modelsReady: Promise<void> | undefined;

const loadModels = async (): Promise<void> => {
  if (!tf) {
    tf = await import('@tensorflow/tfjs-node');
  }
  if (!faceapi) {
    faceapi = await import('@vladmandic/face-api');
  }

  if (!modelsReady) {
    modelsReady = (async () => {
      const modelPath = path.join(__dirname, '..', 'models');
      await tf!.setBackend('tensorflow');
      await tf!.ready();
      await Promise.all([
        faceapi!.nets.ssdMobilenetv1.loadFromDisk(modelPath),
        faceapi!.nets.faceLandmark68Net.loadFromDisk(modelPath),
        faceapi!.nets.faceRecognitionNet.loadFromDisk(modelPath),
      ]);
    })().catch((error) => {
      modelsReady = undefined;
      throw error;
    });
  }

  return modelsReady;
};

export const createFaceDescriptor = async (imageData: string): Promise<number[]> => {
  let imageBuffer: Buffer;
  let dimensions: ReturnType<typeof imageSize>;
  try {
    imageBuffer = decodeBiometricImageData(imageData);
    dimensions = imageSize(imageBuffer);
  } catch {
    throw new FaceRecognitionError('Capture a valid JPEG, PNG, or WebP image under 5 MB.', 'invalid-image');
  }

  const { width: sourceWidth, height: sourceHeight } = dimensions;
  if (
    !sourceWidth ||
    !sourceHeight ||
    sourceWidth < 160 ||
    sourceHeight < 160 ||
    sourceWidth > MAX_FACE_IMAGE_DIMENSION ||
    sourceHeight > MAX_FACE_IMAGE_DIMENSION
  ) {
    throw new FaceRecognitionError('The captured image dimensions are not suitable for face recognition.', 'low-quality');
  }

  await loadModels();

  if (!tf) {
    tf = await import('@tensorflow/tfjs-node');
  }

  let decodedImage: ReturnType<typeof tf.node.decodeImage>;
  try {
    decodedImage = tf.node.decodeImage(imageBuffer, 3);
  } catch {
    throw new FaceRecognitionError('The captured image could not be decoded. Please capture again.', 'invalid-image');
  }

  const [decodedHeight, decodedWidth] = decodedImage.shape;
  if (decodedHeight !== sourceHeight || decodedWidth !== sourceWidth) {
    decodedImage.dispose();
    throw new FaceRecognitionError('The captured image could not be decoded. Please capture again.', 'invalid-image');
  }

  const scale = Math.min(1, MAX_FACE_MODEL_INPUT_DIMENSION / Math.max(decodedHeight, decodedWidth));
  const height = Math.round(decodedHeight * scale);
  const width = Math.round(decodedWidth * scale);
  const resizedImage = scale < 1
    ? tf.image.resizeBilinear(decodedImage, [height, width])
    : decodedImage;
  const sourcePixels = resizedImage.dataSync();
  const pixelData = new Int32Array(sourcePixels.length);
  for (let index = 0; index < sourcePixels.length; index += 1) {
    pixelData[index] = Math.round(sourcePixels[index]);
  }
  if (resizedImage !== decodedImage) {
    resizedImage.dispose();
  }
  decodedImage.dispose();

  if (!faceapi) {
    faceapi = await import('@vladmandic/face-api');
  }

  const batchedImage = faceapi.tf.tensor4d(pixelData, [1, height, width, 3], 'int32');
  try {
    const detections = await faceapi
      .detectAllFaces(batchedImage, new faceapi.SsdMobilenetv1Options({ minConfidence: 0.6, maxResults: 5 }))
      .withFaceLandmarks()
      .withFaceDescriptors();

    if (detections.length === 0) {
      throw new FaceRecognitionError('No face was detected. Center your face and try again.', 'no-face');
    }
    if (detections.length !== 1) {
      throw new FaceRecognitionError('Only one face can be in the capture.', 'multiple-faces');
    }

    const [result] = detections;
    if (result.detection.score < 0.6 || result.detection.box.width < 80 || result.detection.box.height < 80) {
      throw new FaceRecognitionError('The face is too small or unclear. Move closer and try again.', 'low-quality');
    }

    return Array.from(result.descriptor);
  } finally {
    batchedImage.dispose();
  }
};
