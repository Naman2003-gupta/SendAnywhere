import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  ScrollView,
  Share,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import RNFS from 'react-native-fs';
import { ReceivedFile } from '../types';
import { FileTransferService } from '../services/FileTransferService';
import { NetworkService } from '../services/NetworkService';
import ReceivedFileItem from '../components/ReceivedFileItem';
import TransferProgress from '../components/TransferProgress';

const ReceiveScreen: React.FC = () => {
  const [isReceiving, setIsReceiving] = useState(false);
  const [deviceIp, setDeviceIp] = useState('');
  const [port, setPort] = useState(0);
  const [receivedFiles, setReceivedFiles] = useState<ReceivedFile[]>([]);
  const [currentTransfer, setCurrentTransfer] = useState<{
    fileName: string;
    progress: number;
    senderName: string;
  } | null>(null);

  const fileTransferService = FileTransferService.getInstance();
  const networkService = NetworkService.getInstance();

  useEffect(() => {
    initializeReceiver();
    return () => {
      stopReceiving();
    };
  }, []);

  const initializeReceiver = async () => {
    try {
      const ip = await networkService.getDeviceIp();
      setDeviceIp(ip);
      
      const serverPort = await fileTransferService.startServer(
        (fileName, progress, senderName) => {
          setCurrentTransfer({ fileName, progress, senderName });
        },
        (file) => {
          setReceivedFiles((prev) => [file, ...prev]);
          setCurrentTransfer(null);
        }
      );
      setPort(serverPort);
      setIsReceiving(true);
    } catch (error) {
      Alert.alert('Error', 'Failed to start receiving server');
    }
  };

  const stopReceiving = () => {
    fileTransferService.stopServer();
    setIsReceiving(false);
  };

  const toggleReceiving = () => {
    if (isReceiving) {
      stopReceiving();
    } else {
      initializeReceiver();
    }
  };

  const shareFile = async (file: ReceivedFile) => {
    try {
      await Share.share({
        url: `file://${file.path}`,
        title: file.name,
      });
    } catch (error) {
      Alert.alert('Error', 'Failed to share file');
    }
  };

  const deleteFile = async (fileId: string) => {
    try {
      const file = receivedFiles.find((f) => f.id === fileId);
      if (file) {
        await RNFS.unlink(file.path);
        setReceivedFiles((prev) => prev.filter((f) => f.id !== fileId));
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to delete file');
    }
  };

  const openFile = async (file: ReceivedFile) => {
    // This would typically use a file viewer
    // For now, just show an alert
    Alert.alert('File Info', `Name: ${file.name}\nSize: ${formatFileSize(file.size)}\nReceived: ${new Date(file.receivedAt).toLocaleString()}`);
  };

  const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  return (
    <View style={styles.container}>
      {/* Status Card */}
      <View style={styles.statusCard}>
        <View style={styles.statusIconContainer}>
          <Icon
            name={isReceiving ? 'wifi' : 'wifi-off'}
            size={50}
            color={isReceiving ? '#4CAF50' : '#999'}
          />
          {isReceiving && <View style={styles.pulseRing} />}
        </View>

        <Text style={styles.statusTitle}>
          {isReceiving ? 'Ready to Receive' : 'Not Active'}
        </Text>

        {isReceiving && (
          <View style={styles.deviceInfo}>
            <Text style={styles.deviceInfoLabel}>Your Device</Text>
            <Text style={styles.deviceInfoValue}>{deviceIp}:{port}</Text>
          </View>
        )}

        <TouchableOpacity
          style={[
            styles.toggleButton,
            isReceiving ? styles.stopButton : styles.startButton,
          ]}
          onPress={toggleReceiving}>
          <Icon
            name={isReceiving ? 'stop' : 'play'}
            size={24}
            color="#fff"
          />
          <Text style={styles.toggleButtonText}>
            {isReceiving ? 'Stop Receiving' : 'Start Receiving'}
          </Text>
        </TouchableOpacity>
      </View>

      {/* Current Transfer */}
      {currentTransfer && (
        <TransferProgress
          progress={currentTransfer.progress}
          currentFile={currentTransfer.fileName}
          deviceName={currentTransfer.senderName}
          isReceiving={true}
        />
      )}

      {/* Received Files */}
      <View style={styles.filesSection}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Received Files</Text>
          <Text style={styles.fileCount}>
            {receivedFiles.length} file{receivedFiles.length !== 1 ? 's' : ''}
          </Text>
        </View>

        <ScrollView style={styles.filesList}>
          {receivedFiles.length === 0 ? (
            <View style={styles.emptyFiles}>
              <Icon name="inbox-outline" size={64} color="#ddd" />
              <Text style={styles.emptyText}>No files received yet</Text>
              <Text style={styles.emptySubtext}>
                Files will appear here when someone sends them to you
              </Text>
            </View>
          ) : (
            receivedFiles.map((file) => (
              <ReceivedFileItem
                key={file.id}
                file={file}
                onShare={() => shareFile(file)}
                onDelete={() => deleteFile(file.id)}
                onOpen={() => openFile(file)}
              />
            ))
          )}
        </ScrollView>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  statusCard: {
    backgroundColor: '#fff',
    margin: 15,
    borderRadius: 16,
    padding: 25,
    alignItems: 'center',
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
  },
  statusIconContainer: {
    position: 'relative',
    marginBottom: 15,
  },
  pulseRing: {
    position: 'absolute',
    top: -10,
    left: -10,
    right: -10,
    bottom: -10,
    borderRadius: 50,
    borderWidth: 2,
    borderColor: '#4CAF50',
    opacity: 0.5,
  },
  statusTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 15,
  },
  deviceInfo: {
    alignItems: 'center',
    marginBottom: 20,
    padding: 15,
    backgroundColor: '#f8f9fa',
    borderRadius: 8,
    width: '100%',
  },
  deviceInfoLabel: {
    fontSize: 12,
    color: '#666',
    marginBottom: 5,
  },
  deviceInfoValue: {
    fontSize: 18,
    fontWeight: '600',
    color: '#4A90D9',
  },
  toggleButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 30,
    paddingVertical: 12,
    borderRadius: 25,
  },
  startButton: {
    backgroundColor: '#4CAF50',
  },
  stopButton: {
    backgroundColor: '#f44336',
  },
  toggleButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
  filesSection: {
    flex: 1,
    backgroundColor: '#fff',
    margin: 15,
    marginTop: 0,
    borderRadius: 16,
    padding: 15,
    elevation: 2,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  fileCount: {
    fontSize: 14,
    color: '#666',
  },
  filesList: {
    flex: 1,
  },
  emptyFiles: {
    alignItems: 'center',
    paddingVertical: 50,
  },
  emptyText: {
    fontSize: 16,
    color: '#999',
    marginTop: 15,
  },
  emptySubtext: {
    fontSize: 12,
    color: '#bbb',
    textAlign: 'center',
    marginTop: 5,
    paddingHorizontal: 30,
  },
});

export default ReceiveScreen;
