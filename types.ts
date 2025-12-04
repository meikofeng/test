export enum FileType {
  PDF = 'PDF',
  PPT = 'PPT',
  XLS = 'XLS',
  PSD = 'PSD',
  PNG = 'PNG',
  AI = 'AI',
  FONT = 'OTF',
  MP4 = 'MP4',
  KEY = 'KEY'
}

export interface TearDrop {
  id: string;
  type: FileType;
  x: number;
  y: number;
  angle: number;
}

export interface EyeCoordinates {
  left: { x: number; y: number } | null;
  right: { x: number; y: number } | null;
}

export interface HandCoordinates {
  x: number;
  y: number;
  isActive: boolean;
}