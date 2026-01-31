import RNFS from 'react-native-fs';
import TcpSocket from 'react-native-tcp-socket';
import { FileInfo, ReceivedFile } from '../types';

const DEFAULT_PORT = 9000;
const CHUNK_SIZE = 64 * 1024; // 64KB chunks

export class FileTransferService {
  private static instance: FileTransferService;
  private server: any = null;
  private isServerRunning: boolean = false;

  private constructor() {}

  public static getInstance(): FileTransferService {
    if (!FileTransferService.instance) {
      FileTransferService.instance = new FileTransferService();
    }
    return FileTransferService.instance;
  }

  public async startServer(
    onProgress: (fileName: string, progress: number, senderName: string) => void,
    onComplete: (file: ReceivedFile) => void
  ): Promise<number> {
    if (this.isServerRunning) {
      return DEFAULT_PORT;
    }

    return new Promise((resolve, reject) => {
      try {
        this.server = TcpSocket.createServer((socket: any) => {
          console.log('Client connected:', socket.address());
          
          let fileBuffer: Buffer[] = [];
          let fileInfo: any = null;
          let receivedBytes = 0;
          let senderName = 'Unknown';

          socket.on('data', (data: Buffer) => {
            try {
              // Check if this is the header
              if (!fileInfo && data.toString().startsWith('HEADER:')) {
                const headerStr = data.toString().split('\n')[0];
                const headerData = headerStr.substring(7);
                fileInfo = JSON.parse(headerData);
                senderName = fileInfo.senderName || 'Unknown';
                
                // Remove header from data
                const headerEnd = data.indexOf('\n\n') + 2;
                if (headerEnd < data.length) {
                  const fileData = data.slice(headerEnd);
                  fileBuffer.push(fileData);
                  receivedBytes += fileData.length;
                }
              } else {
                fileBuffer.push(data);
                receivedBytes += data.length;
              }

              // Report progress
              if (fileInfo) {
                const progress = Math.min((receivedBytes / fileInfo.size) * 100, 100);
                onProgress(fileInfo.name, progress, senderName);
              }
            } catch (error) {
              console.error('Error processing data:', error);
            }
          });

          socket.on('end', async () => {
            try {
              if (fileInfo) {
                const completeBuffer = Buffer.concat(fileBuffer);
                
                // Save file
                const downloadDir = `${RNFS.DownloadDirectoryPath}/LocalShare`;
                const dirExists = await RNFS.exists(downloadDir);
                if (!dirExists) {
                  await RNFS.mkdir(downloadDir);
                }

                const filePath = `${downloadDir}/${fileInfo.name}`;
                await RNFS.writeFile(filePath, completeBuffer.toString('base64'), 'base64');

                const receivedFile: ReceivedFile = {
                  id: `recv-${Date.now()}`,
                  name: fileInfo.name,
                  path: filePath,
                  size: fileInfo.size,
                  type: fileInfo.type,
                  receivedAt: Date.now(),
                  senderName: senderName,
                };

                onComplete(receivedFile);
              }
            } catch (error) {
              console.error('Error saving file:', error);
            }
          });

          socket.on('error', (error: any) => {
            console.error('Socket error:', error);
          });
        });

        this.server.listen({ port: DEFAULT_PORT, host: '0.0.0.0' }, () => {
          console.log('File server started on port', DEFAULT_PORT);
          this.isServerRunning = true;
          resolve(DEFAULT_PORT);
        });

        this.server.on('error', (error: any) => {
          console.error('Server error:', error);
          reject(error);
        });

      } catch (error) {
        reject(error);
      }
    });
  }

  public stopServer(): void {
    if (this.server) {
      this.server.close();
      this.server = null;
      this.isServerRunning = false;
    }
  }

  public async sendFile(
    targetIp: string,
    targetPort: number,
    file: FileInfo,
    onProgress: (progress: number) => void
  ): Promise<void> {
    return new Promise(async (resolve, reject) => {
      try {
        // Read file
        const fileData = await RNFS.readFile(file.uri, 'base64');
        const fileBuffer = Buffer.from(fileData, 'base64');

        // Create socket connection
        const socket = TcpSocket.createConnection({
          host: targetIp,
          port: targetPort || DEFAULT_PORT,
        }, () => {
          console.log('Connected to receiver');

          // Send header
          const header = {
            name: file.name,
            size: fileBuffer.length,
            type: file.type,
            senderName: 'My Device',
          };

          const headerStr = `HEADER:${JSON.stringify(header)}\n\n`;
          socket.write(Buffer.from(headerStr));

          // Send file in chunks
          let sentBytes = 0;
          const sendChunk = (start: number) => {
            const end = Math.min(start + CHUNK_SIZE, fileBuffer.length);
            const chunk = fileBuffer.slice(start, end);
            
            socket.write(chunk, () => {
              sentBytes += chunk.length;
              const progress = (sentBytes / fileBuffer.length) * 100;
              onProgress(progress);

              if (end < fileBuffer.length) {
                // Send next chunk
                setImmediate(() => sendChunk(end));
              } else {
                // All chunks sent
                socket.end();
                resolve();
              }
            });
          };

          // Start sending chunks
          sendChunk(0);
        });

        socket.on('error', (error: any) => {
          console.error('Socket error:', error);
          reject(error);
        });

        socket.on('close', () => {
          console.log('Connection closed');
        });

      } catch (error) {
        console.error('Failed to send file:', error);
        reject(error);
      }
    });
  }

  public async sendFiles(
    targetIp: string,
    targetPort: number,
    files: FileInfo[],
    onProgress: (fileIndex: number, progress: number) => void
  ): Promise<void> {
    for (let i = 0; i < files.length; i++) {
      await this.sendFile(targetIp, targetPort, files[i], (progress) => {
        onProgress(i, progress);
      });
    }
  }
}
