
export interface Point3D {
  x: number;
  y: number;
  z: number;
}

export interface HandTrackingData {
  indexTip: Point3D | null;
  thumbTip: Point3D | null;
  pinchDistance: number;
  isInteracting: boolean;
  landmarks: any[];
}
