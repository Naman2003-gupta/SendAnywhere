export interface Device {
  id: string;
  name: string;
  ip: string;
  port: number;
  type: 'android' | 'ios' | 'unknown';
  lastSeen: number;
}

export interface FileInfo {
  id: string;
  name: string;
  uri: string;
  size: number;
  type: string;
}

export interface ReceivedFile {
  id: string;
  name: string;
  path: string;
  size: number;
  type: string;
  receivedAt: number;
  senderName?: string;
}

export interface TransferProgress {
  fileId: string;
  fileName: string;
  bytesTransferred: number;
  totalBytes: number;
  percentage: number;
}

export interface NetworkMessage {
  type: 'DISCOVERY' | 'DISCOVERY_RESPONSE' | 'FILE_REQUEST' | 'FILE_RESPONSE';
  deviceName: string;
  deviceId: string;
  ip?: string;
  port?: number;
  data?: any;
}
