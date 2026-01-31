import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  StatusBar,
  SafeAreaView,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';

interface HomeScreenProps {
  navigation: any;
}

const HomeScreen: React.FC<HomeScreenProps> = ({ navigation }) => {
  return (
    <SafeAreaView style={styles.container}>
      <StatusBar backgroundColor="#4A90D9" barStyle="light-content" />
      
      <View style={styles.header}>
        <Icon name="share-variant" size={80} color="#4A90D9" />
        <Text style={styles.title}>Local Share</Text>
        <Text style={styles.subtitle}>Share files with nearby devices</Text>
      </View>

      <View style={styles.buttonContainer}>
        <TouchableOpacity
          style={[styles.button, styles.sendButton]}
          onPress={() => navigation.navigate('Send')}>
          <Icon name="send" size={40} color="#fff" />
          <Text style={styles.buttonText}>Send</Text>
          <Text style={styles.buttonSubtext}>Share files to nearby devices</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.button, styles.receiveButton]}
          onPress={() => navigation.navigate('Receive')}>
          <Icon name="download" size={40} color="#fff" />
          <Text style={styles.buttonText}>Receive</Text>
          <Text style={styles.buttonSubtext}>Receive files from nearby devices</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.footer}>
        <Text style={styles.footerText}>
          Make sure both devices are connected to the same WiFi network
        </Text>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    alignItems: 'center',
    paddingVertical: 50,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#333',
    marginTop: 20,
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
    marginTop: 8,
  },
  buttonContainer: {
    flex: 1,
    paddingHorizontal: 30,
    justifyContent: 'center',
    gap: 20,
  },
  button: {
    borderRadius: 16,
    padding: 30,
    alignItems: 'center',
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
  },
  sendButton: {
    backgroundColor: '#4CAF50',
  },
  receiveButton: {
    backgroundColor: '#2196F3',
  },
  buttonText: {
    color: '#fff',
    fontSize: 24,
    fontWeight: 'bold',
    marginTop: 10,
  },
  buttonSubtext: {
    color: 'rgba(255, 255, 255, 0.8)',
    fontSize: 14,
    marginTop: 5,
  },
  footer: {
    padding: 20,
    alignItems: 'center',
  },
  footerText: {
    color: '#888',
    fontSize: 12,
    textAlign: 'center',
  },
});

export default HomeScreen;
