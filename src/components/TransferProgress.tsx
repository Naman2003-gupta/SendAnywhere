import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  ActivityIndicator,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';

interface TransferProgressProps {
  progress: number;
  currentFile: string;
  deviceName: string;
  isReceiving?: boolean;
}

const TransferProgress: React.FC<TransferProgressProps> = ({
  progress,
  currentFile,
  deviceName,
  isReceiving = false,
}) => {
  return (
    <Modal
      transparent
      animationType="fade"
      visible={true}>
      <View style={styles.overlay}>
        <View style={styles.container}>
          <View style={styles.iconContainer}>
            <Icon
              name={isReceiving ? 'download' : 'upload'}
              size={50}
              color="#4A90D9"
            />
            <ActivityIndicator
              size="large"
              color="#4A90D9"
              style={styles.spinner}
            />
          </View>

          <Text style={styles.title}>
            {isReceiving ? 'Receiving File...' : 'Sending File...'}
          </Text>

          <Text style={styles.deviceName}>
            {isReceiving ? `From: ${deviceName}` : `To: ${deviceName}`}
          </Text>

          <View style={styles.fileInfo}>
            <Icon name="file-outline" size={16} color="#666" />
            <Text style={styles.fileName} numberOfLines={1} ellipsizeMode="middle">
              {currentFile}
            </Text>
          </View>

          <View style={styles.progressContainer}>
            <View style={styles.progressBar}>
              <View
                style={[
                  styles.progressFill,
                  { width: `${progress}%` },
                ]}
              />
            </View>
            <Text style={styles.progressText}>{Math.round(progress)}%</Text>
          </View>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  container: {
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 30,
    width: '80%',
    alignItems: 'center',
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
  },
  iconContainer: {
    position: 'relative',
    marginBottom: 20,
  },
  spinner: {
    position: 'absolute',
    top: -10,
    left: -10,
    right: -10,
    bottom: -10,
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
  },
  deviceName: {
    fontSize: 14,
    color: '#666',
    marginBottom: 20,
  },
  fileInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
    paddingHorizontal: 10,
  },
  fileName: {
    fontSize: 14,
    color: '#333',
    marginLeft: 8,
    flex: 1,
  },
  progressContainer: {
    width: '100%',
    alignItems: 'center',
  },
  progressBar: {
    width: '100%',
    height: 8,
    backgroundColor: '#e0e0e0',
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#4A90D9',
    borderRadius: 4,
  },
  progressText: {
    marginTop: 10,
    fontSize: 16,
    fontWeight: '600',
    color: '#4A90D9',
  },
});

export default TransferProgress;
