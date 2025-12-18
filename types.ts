
export enum AppState {
  TREE = 'TREE',
  EXPLODE = 'EXPLODE'
}

export interface HandData {
  x: number;
  y: number;
  isPinching: boolean;
  isOpen: boolean;
  palmX: number;
}
