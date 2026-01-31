import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { Device } from '../types';

interface DeviceItemProps {
  device: Device;
  onPress: () => void;
  disabled?: boolean;
}

const DeviceItem: React.FC<DeviceItemProps> = ({ device, onPress, disabled }) => {
  const getDeviceIcon = () => {
    switch (device.type) {
      case 'android':
        return 'android';
      case 'ios':
        return 'apple';
      default:
        return 'cellphone';
    }
  };

  return (
    <TouchableOpacity
      style={[styles.container, disabled && styles.disabled]}
      onPress={onPress}
      disabled={disabled}>
      <View style={styles.iconContainer}>
        <Icon name={getDeviceIcon()} size={32} color="#4A90D9" />
      </View>
      <View style={styles.infoContainer}>
        <Text style={styles.deviceName}>{device.name}</Text>
        <Text style={styles.deviceInfo}>{device.ip}</Text>
      </View>
      <Icon name="send" size={24} color={disabled ? '#ccc' : '#4CAF50'} />
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 15,
    backgroundColor: '#f8f9fa',
    borderRadius: 12,
    marginBottom: 10,
    elevation: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 1,
  },
  disabled: {
    opacity: 0.5,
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
    marginLeft: 15,
  },
  deviceName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  deviceInfo: {
    fontSize: 12,
    color: '#666',
    marginTop: 2,
  },
});

export default DeviceItem;
