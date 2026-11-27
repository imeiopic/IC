import { describe, expect, it } from 'vitest';
import { evaluateFaceLiveness, type FaceLivenessStage } from './faceLiveness';

const buildLandmarks = () =>
  Array.from({ length: 68 }, (_, index) => ({ x: index * 2, y: index * 2 }));

describe('face liveness detection', () => {
  it.each<FaceLivenessStage>(['turn-left', 'turn-right', 'blink', 'smile'])(
    'requires complete landmark data for %s',
    (stage) => {
      expect(evaluateFaceLiveness([], stage)).toBe(false);
    },
  );

  it('detects a turn from the nose position relative to the eyes', () => {
    const landmarks = buildLandmarks();
    landmarks[30].x = 0;
    expect(evaluateFaceLiveness(landmarks, 'turn-left')).toBe(true);
    landmarks[30].x = 200;
    expect(evaluateFaceLiveness(landmarks, 'turn-right')).toBe(true);
  });
});

