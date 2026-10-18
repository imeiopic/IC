export interface FaceCropRect {
  x: number;
  y: number;
  width: number;
  height: number;
}

export const buildFaceCropRect = (width: number, height: number): FaceCropRect => {
  const cropWidth = Math.max(120, Math.floor(width * 0.76));
  const cropHeight = Math.max(140, Math.floor(height * 0.9));
  const x = Math.floor((width - cropWidth) / 2);
  const y = Math.floor(height * 0.06);

  return {
    x,
    y,
    width: cropWidth,
    height: cropHeight,
  };
};
