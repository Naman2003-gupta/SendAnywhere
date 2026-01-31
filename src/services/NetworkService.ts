import { NetworkInfo } from 'react-native-network-info';
import dgram from 'react-native-udp';
import { Device, NetworkMessage } from '../types';

const DISCOVERY_PORT = 8888;
const DISCOVERY_INTERVAL = 3000;
const DEVICE_TIMEOUT = 10000;

export class NetworkService {
  private static instance: NetworkService;
  private socket: any;
  private devices: Map<string, Device> = new Map();
  private discoveryTimer: NodeJS.Timeout | null = null;
  private cleanupTimer: NodeJS.Timeout | null = null;
  private deviceName: string;
  private deviceId: string;
  private onDevicesChanged: ((devices: Device[]) => void) | null = null;

  private constructor() {
    this.deviceName = `Device-${Math.floor(Math.random() * 10000)}`;
    this.deviceId = `${Date.now()}-${Math.random()}`;
  }

  public static getInstance(): NetworkService {
    if (!NetworkService.instance) {
      NetworkService.instance = new NetworkService();
    }
    return NetworkService.instance;
  }

  public async getDeviceIp(): Promise<string> {
    try {
      const ip = await NetworkInfo.getIPV4Address();
      return ip || '0.0.0.0';
    } catch (error) {
      console.error('Failed to get device IP:', error);
      return '0.0.0.0';
    }
  }

  public async startScanning(onDevicesChanged: (devices: Device[]) => void): Promise<void> {
    this.onDevicesChanged = onDevicesChanged;

    try {
      // Create UDP socket for discovery
      this.socket = dgram.createSocket({ type: 'udp4' });

      this.socket.on('message', (msg: Buffer, rinfo: any) => {
        try {
          const message: NetworkMessage = JSON.parse(msg.toString());
          this.handleDiscoveryMessage(message, rinfo.address);
        } catch (error) {
          console.error('Failed to parse discovery message:', error);
        }
      });

      this.socket.bind(DISCOVERY_PORT, () => {
        console.log('Discovery socket bound to port', DISCOVERY_PORT);
        this.socket.setBroadcast(true);
      });

      // Start broadcasting discovery messages
      this.startDiscoveryBroadcast();

      // Start cleanup timer for stale devices
      this.startCleanupTimer();

    } catch (error) {
      console.error('Failed to start scanning:', error);
      throw error;
    }
  }

  public stopScanning(): void {
    if (this.discoveryTimer) {
      clearInterval(this.discoveryTimer);
      this.discoveryTimer = null;
    }

    if (this.cleanupTimer) {
      clearInterval(this.cleanupTimer);
      this.cleanupTimer = null;
    }

    if (this.socket) {
      this.socket.close();
      this.socket = null;
    }

    this.devices.clear();
  }

  private startDiscoveryBroadcast(): void {
    this.broadcastDiscovery();
    
    this.discoveryTimer = setInterval(() => {
      this.broadcastDiscovery();
    }, DISCOVERY_INTERVAL);
  }

  private async broadcastDiscovery(): Promise<void> {
    if (!this.socket) return;

    const message: NetworkMessage = {
      type: 'DISCOVERY',
      deviceName: this.deviceName,
      deviceId: this.deviceId,
    };

    const messageBuffer = Buffer.from(JSON.stringify(message));

    try {
      // Broadcast to local network
      this.socket.send(
        messageBuffer,
        0,
        messageBuffer.length,
        DISCOVERY_PORT,
        '255.255.255.255'
      );
    } catch (error) {
      console.error('Failed to broadcast discovery:', error);
    }
  }

  private handleDiscoveryMessage(message: NetworkMessage, senderIp: string): void {
    // Ignore our own messages
    if (message.deviceId === this.deviceId) return;

    if (message.type === 'DISCOVERY') {
      // Add or update device
      const device: Device = {
        id: message.deviceId,
        name: message.deviceName,
        ip: senderIp,
        port: message.port || 9000,
        type: 'android',
        lastSeen: Date.now(),
      };

      this.devices.set(message.deviceId, device);
      this.notifyDevicesChanged();

      // Send response
      this.sendDiscoveryResponse(senderIp);
    } else if (message.type === 'DISCOVERY_RESPONSE') {
      // Add or update device
      const device: Device = {
        id: message.deviceId,
        name: message.deviceName,
        ip: senderIp,
        port: message.port || 9000,
        type: 'android',
        lastSeen: Date.now(),
      };

      this.devices.set(message.deviceId, device);
      this.notifyDevicesChanged();
    }
  }

  private async sendDiscoveryResponse(targetIp: string): Promise<void> {
    if (!this.socket) return;

    const message: NetworkMessage = {
      type: 'DISCOVERY_RESPONSE',
      deviceName: this.deviceName,
      deviceId: this.deviceId,
    };

    const messageBuffer = Buffer.from(JSON.stringify(message));

    try {
      this.socket.send(
        messageBuffer,
        0,
        messageBuffer.length,
        DISCOVERY_PORT,
        targetIp
      );
    } catch (error) {
      console.error('Failed to send discovery response:', error);
    }
  }

  private startCleanupTimer(): void {
    this.cleanupTimer = setInterval(() => {
      const now = Date.now();
      let hasChanges = false;

      for (const [id, device] of this.devices.entries()) {
        if (now - device.lastSeen > DEVICE_TIMEOUT) {
          this.devices.delete(id);
          hasChanges = true;
        }
      }

      if (hasChanges) {
        this.notifyDevicesChanged();
      }
    }, 5000);
  }

  private notifyDevicesChanged(): void {
    if (this.onDevicesChanged) {
      const deviceList = Array.from(this.devices.values());
      this.onDevicesChanged(deviceList);
    }
  }

  public getDevices(): Device[] {
    return Array.from(this.devices.values());
  }

  public setDeviceName(name: string): void {
    this.deviceName = name;
  }
}
