import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  FlatList,
  Alert,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import DocumentPicker from 'react-native-document-picker';
import { Device, FileInfo } from '../types';
import { NetworkService } from '../services/NetworkService';
import { FileTransferService } from '../services/FileTransferService';
import DeviceItem from '../components/DeviceItem';
import SelectedFileItem from '../components/SelectedFileItem';
import TransferProgress from '../components/TransferProgress';

const SendScreen: React.FC = () => {
  const [devices, setDevices] = useState<Device[]>([]);
  const [selectedFiles, setSelectedFiles] = useState<FileInfo[]>([]);
  const [isScanning, setIsScanning] = useState(false);
  const [transferring, setTransferring] = useState(false);
  const [transferProgress, setTransferProgress] = useState(0);
  const [currentFile, setCurrentFile] = useState('');
  const [selectedDevice, setSelectedDevice] = useState<Device | null>(null);

  const networkService = NetworkService.getInstance();
  const fileTransferService = FileTransferService.getInstance();

  useEffect(() => {
    startScanning();
    return () => {
      networkService.stopScanning();
    };
  }, []);

  const startScanning = async () => {
    setIsScanning(true);
    try {
      await networkService.startScanning((foundDevices) => {
        setDevices(foundDevices);
      });
    } catch (error) {
      Alert.alert('Error', 'Failed to start scanning for devices');
    }
  };

  const pickFiles = async () => {
    try {
      const results = await DocumentPicker.pick({
        type: [DocumentPicker.types.allFiles],
        allowMultiSelection: true,
      });

      const files: FileInfo[] = results.map((result, index) => ({
        id: `file-${Date.now()}-${index}`,
        name: result.name || 'Unknown',
        uri: result.uri,
        size: result.size || 0,
        type: result.type || 'application/octet-stream',
      }));

      setSelectedFiles((prev) => [...prev, ...files]);
    } catch (error) {
      if (!DocumentPicker.isCancel(error)) {
        Alert.alert('Error', 'Failed to pick files');
      }
    }
  };

  const removeFile = (fileId: string) => {
    setSelectedFiles((prev) => prev.filter((f) => f.id !== fileId));
  };

  const sendFiles = async (device: Device) => {
    if (selectedFiles.length === 0) {
      Alert.alert('No Files', 'Please select files to send');
      return;
    }

    setSelectedDevice(device);
    setTransferring(true);
    setTransferProgress(0);

    try {
      for (let i = 0; i < selectedFiles.length; i++) {
        const file = selectedFiles[i];
        setCurrentFile(file.name);
        
        await fileTransferService.sendFile(
          device.ip,
          device.port,
          file,
          (progress) => {
            const totalProgress = ((i + progress / 100) / selectedFiles.length) * 100;
            setTransferProgress(totalProgress);
          }
        );
      }

      Alert.alert('Success', 'All files sent successfully!');
      setSelectedFiles([]);
    } catch (error) {
      Alert.alert('Error', 'Failed to send files. Please try again.');
    } finally {
      setTransferring(false);
      setTransferProgress(0);
      setCurrentFile('');
      setSelectedDevice(null);
    }
  };

  const renderDevice = useCallback(({ item }: { item: Device }) => (
    <DeviceItem
      device={item}
      onPress={() => sendFiles(item)}
      disabled={transferring || selectedFiles.length === 0}
    />
  ), [transferring, selectedFiles.length]);

  return (
    <View style={styles.container}>
      {/* File Selection Section */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Selected Files</Text>
          <Text style={styles.fileCount}>
            {selectedFiles.length} file{selectedFiles.length !== 1 ? 's' : ''}
          </Text>
        </View>

        {selectedFiles.length === 0 ? (
          <View style={styles.emptyFiles}>
            <Icon name="file-outline" size={48} color="#ccc" />
            <Text style={styles.emptyText}>No files selected</Text>
          </View>
        ) : (
          <FlatList
            data={selectedFiles}
            keyExtractor={(item) => item.id}
            renderItem={({ item }) => (
              <SelectedFileItem file={item} onRemove={() => removeFile(item.id)} />
            )}
            style={styles.fileList}
            showsVerticalScrollIndicator={false}
          />
        )}

        <TouchableOpacity style={styles.addButton} onPress={pickFiles}>
          <Icon name="plus" size={24} color="#fff" />
          <Text style={styles.addButtonText}>Add Files</Text>
        </TouchableOpacity>
      </View>

      {/* Devices Section */}
      <View style={[styles.section, styles.devicesSection]}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Nearby Devices</Text>
          {isScanning && <ActivityIndicator size="small" color="#4A90D9" />}
        </View>

        <FlatList
          data={devices}
          keyExtractor={(item) => item.id}
          renderItem={renderDevice}
          refreshControl={
            <RefreshControl refreshing={isScanning} onRefresh={startScanning} />
          }
          ListEmptyComponent={
            <View style={styles.emptyDevices}>
              <Icon name="cellphone-off" size={48} color="#ccc" />
              <Text style={styles.emptyText}>No devices found</Text>
              <Text style={styles.emptySubtext}>
                Make sure other devices are on the same network and have Receive mode open
              </Text>
            </View>
          }
        />
      </View>

      {/* Transfer Progress */}
      {transferring && (
        <TransferProgress
          progress={transferProgress}
          currentFile={currentFile}
          deviceName={selectedDevice?.name || ''}
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  section: {
    backgroundColor: '#fff',
    margin: 10,
    borderRadius: 12,
    padding: 15,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 2,
  },
  devicesSection: {
    flex: 1,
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
  emptyFiles: {
    alignItems: 'center',
    paddingVertical: 30,
  },
  emptyDevices: {
    alignItems: 'center',
    paddingVertical: 40,
  },
  emptyText: {
    fontSize: 16,
    color: '#999',
    marginTop: 10,
  },
  emptySubtext: {
    fontSize: 12,
    color: '#bbb',
    textAlign: 'center',
    marginTop: 5,
    paddingHorizontal: 20,
  },
  fileList: {
    maxHeight: 200,
  },
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#4A90D9',
    padding: 12,
    borderRadius: 8,
    marginTop: 10,
  },
  addButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
});

export default SendScreen;
