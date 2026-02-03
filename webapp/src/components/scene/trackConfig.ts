import { CatmullRomCurve3, Vector3 } from 'three';

const controlPoints = [
  new Vector3(-140, 0, 60),
  new Vector3(-80, 0, 140),
  new Vector3(20, 0, 160),
  new Vector3(120, 0, 120),
  new Vector3(160, 0, 20),
  new Vector3(140, 0, -120),
  new Vector3(40, 0, -180),
  new Vector3(-80, 0, -160),
  new Vector3(-160, 0, -60),
];

export const trackCurve = new CatmullRomCurve3(controlPoints, true, 'centripetal');

export const trackSamples = (() => {
  const points = trackCurve.getSpacedPoints(480);
  const cumulative: number[] = [0];
  let totalLength = 0;

  for (let i = 1; i < points.length; i++) {
    totalLength += points[i].distanceTo(points[i - 1]);
    cumulative[i] = totalLength;
  }

  return {
    points,
    cumulative,
    length: totalLength,
  };
})();

export const startLinePosition = new Vector3(-140, 0, 60);
