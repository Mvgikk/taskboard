export interface BoardStatus {
  id: number;
  name: string;
  color: string;
  position: number;
  projectId: number;
}

export interface CreateBoardStatusRequest {
  name: string;
  color: string;
}

export interface UpdateBoardStatusRequest {
  name: string;
  color: string;
}

export interface ReorderBoardStatusesRequest {
  statusIds: number[];
}