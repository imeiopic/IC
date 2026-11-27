export type FaceLivenessStage = 'turn-left' | 'turn-right' | 'blink' | 'smile';

type Point = { x: number; y: number };

const distance = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y);

export const evaluateFaceLiveness = (landmarks: Point[], stage: FaceLivenessStage) => {
  if (landmarks.length < 68) return false;

  const leftEye = landmarks.slice(36, 42);
  const rightEye = landmarks.slice(42, 48);
  const eyeAspectRatio = (eye: Point[]) =>
    (distance(eye[1], eye[5]) + distance(eye[2], eye[4])) / (2 * distance(eye[0], eye[3]));
  const eyesClosed = (eyeAspectRatio(leftEye) + eyeAspectRatio(rightEye)) / 2 < 0.2;
  const eyeWidth = distance(landmarks[39], landmarks[42]);

  if (stage === 'blink') return eyesClosed;

  if (stage === 'smile') {
    const mouthWidth = distance(landmarks[48], landmarks[54]) / eyeWidth;
    const cornerLift =
      ((landmarks[51].y + landmarks[57].y) / 2 - (landmarks[48].y + landmarks[54].y) / 2) /
      eyeWidth;
    return mouthWidth > 0.78 && cornerLift > 0.03;
  }

  const eyeCenterX = (landmarks[39].x + landmarks[42].x) / 2;
  const yaw = (landmarks[30].x - eyeCenterX) / eyeWidth;
  return stage === 'turn-left' ? yaw < -0.12 : yaw > 0.12;
};

