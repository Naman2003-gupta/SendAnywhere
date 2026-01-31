import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { ReceivedFile } from '../types';

interface ReceivedFileItemProps {
  file: ReceivedFile;
  onShare: () => void;
  onDelete: () => void;
  onOpen: () => void;
}

const ReceivedFileItem: React.FC<ReceivedFileItemProps> = ({
  file,
  onShare,
  onDelete,
  onOpen,
}) => {
  const getFileIcon = () => {
    if (file.type.startsWith('image/')) return 'image';
    if (file.type.startsWith('video/')) return 'video';
    if (file.type.startsWith('audio/')) return 'music-note';
    if (file.type.includes('pdf')) return 'file-pdf-box';
    if (file.type.includes('document') || file.type.includes('word')) return 'file-word-box';
    if (file.type.includes('spreadsheet') || file.type.includes('excel')) return 'file-excel-box';
    return 'file-outline';
  };

  const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const formatDate = (timestamp: number): string => {
    const date = new Date(timestamp);
    return date.toLocaleDateString() + ' ' + date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  return (
    <View style={styles.container}>
      <TouchableOpacity style={styles.mainContent} onPress={onOpen}>
        <View style={styles.iconContainer}>
          <Icon name={getFileIcon()} size={32} color="#4A90D9" />
        </View>
        <View style={styles.infoContainer}>
          <Text style={styles.fileName} numberOfLines={1} ellipsizeMode="middle">
            {file.name}
          </Text>
          <Text style={styles.fileMeta}>
            {formatFileSize(file.size)} • {formatDate(file.receivedAt)}
          </Text>
          {file.senderName && (
            <Text style={styles.senderName}>From: {file.senderName}</Text>
          )}
        </View>
      </TouchableOpacity>
      
      <View style={styles.actions}>
        <TouchableOpacity style={styles.actionButton} onPress={onShare}>
          <Icon name="share-variant" size={20} color="#4A90D9" />
        </TouchableOpacity>
        <TouchableOpacity style={styles.actionButton} onPress={onDelete}>
          <Icon name="delete-outline" size={20} color="#f44336" />
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    backgroundColor: '#f8f9fa',
    borderRadius: 12,
    marginBottom: 10,
  },
  mainContent: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },
  iconContainer: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: '#e3f2fd',
    justifyContent: 'center',
    alignItems: 'center',
  },
  infoContainer: {
    flex: 1,
    marginLeft: 12,
  },
  fileName: {
    fontSize: 15,
    fontWeight: '500',
    color: '#333',
  },
  fileMeta: {
    fontSize: 12,
    color: '#666',
    marginTop: 2,
  },
  senderName: {
    fontSize: 11,
    color: '#4A90D9',
    marginTop: 2,
  },
  actions: {
    flexDirection: 'row',
    gap: 5,
  },
  actionButton: {
    padding: 8,
    borderRadius: 20,
    backgroundColor: '#fff',
    marginLeft: 5,
  },
});

export default ReceivedFileItem;
