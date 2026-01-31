# Local Share App

A React Native application for sharing files locally between Android devices over WiFi, similar to ShareMe or SHAREit.

## Features

- **Device Discovery**: Automatically discovers nearby devices on the same WiFi network
- **File Selection**: Select multiple files of any type to send
- **File Transfer**: Transfer files directly between devices using TCP sockets
- **Progress Tracking**: Real-time progress indicator during file transfers
- **Received Files**: View, share, and manage received files
- **Cross-device**: Works between any Android devices on the same network

## Prerequisites

- Node.js (>= 18)
- React Native CLI
- Android Studio
- Android SDK
- Java Development Kit (JDK)

## Installation

### 1. Clone and Setup

```bash
cd LocalShareApp
npm install
```

### 2. Install iOS Dependencies (if building for iOS)

```bash
cd ios && pod install && cd ..
```

### 3. Link Native Modules

```bash
npx react-native link
```

## Running the App

### Android

```bash
# Start Metro bundler
npm start

# Run on Android device/emulator
npm run android
```

### iOS

```bash
# Start Metro bundler
npm start

# Run on iOS simulator
npm run ios
```

## Building Release APK

```bash
cd android
./gradlew assembleRelease
```

The APK will be located at `android/app/build/outputs/apk/release/app-release.apk`

## How to Use

### Sending Files

1. Open the app and tap **"Send"**
2. Tap **"Add Files"** to select files from your device
3. Wait for nearby devices to appear in the list
4. Tap on a device to send the selected files
5. Wait for the transfer to complete

### Receiving Files

1. Open the app and tap **"Receive"**
2. Tap **"Start Receiving"** to activate the receiver mode
3. Your device IP address will be displayed
4. Wait for the sender to send files
5. Received files will appear in the list and be saved to `Downloads/LocalShare`

## Required Permissions

The app requires the following permissions:

- **Internet**: For network communication
- **Access Network State**: To check network connectivity
- **Access WiFi State**: For WiFi network information
- **Location**: Required for WiFi Direct discovery on Android
- **Read/Write Storage**: To access and save files
- **Nearby WiFi Devices**: For device discovery (Android 12+)

## Architecture

### Components

- **HomeScreen**: Main screen with Send/Receive options
- **SendScreen**: File selection and device discovery
- **ReceiveScreen**: Receiver mode and received files management
- **DeviceItem**: UI component for displaying discovered devices
- **SelectedFileItem**: UI component for selected files
- **ReceivedFileItem**: UI component for received files
- **TransferProgress**: Modal showing transfer progress

### Services

- **NetworkService**: Handles device discovery using UDP broadcast
- **FileTransferService**: Manages TCP file transfers

### Types

- `Device`: Represents a discovered device
- `FileInfo`: Information about a file to be sent
- `ReceivedFile`: Information about a received file
- `NetworkMessage`: Message format for device discovery

## Technical Details

### Device Discovery

- Uses UDP broadcast on port 8888
- Sends discovery messages every 3 seconds
- Devices timeout after 10 seconds of inactivity

### File Transfer

- Uses TCP sockets on port 9000
- Files are transferred in 64KB chunks
- Progress is reported in real-time
- Files are saved to `Downloads/LocalShare`

## Troubleshooting

### Devices not appearing

1. Ensure both devices are on the same WiFi network
2. Check that location permissions are granted
3. Disable any VPN or firewall that might block UDP broadcasts
4. Try restarting the app on both devices

### File transfer fails

1. Check that the receiver has started receiving mode
2. Ensure both devices have stable network connections
3. Check that storage permissions are granted
4. Try with smaller files first

### App crashes

1. Clear app data and cache
2. Reinstall the app
3. Check Android logs with `adb logcat`

## Dependencies

- `react-native-document-picker`: File selection
- `react-native-fs`: File system operations
- `react-native-network-info`: Network information
- `react-native-tcp-socket`: TCP socket communication
- `react-native-udp`: UDP socket communication
- `react-native-vector-icons`: Icons
- `@react-navigation/native`: Navigation

## License

MIT

## Contributing

Feel free to submit issues and pull requests.

## Acknowledgments

- Built with React Native
- Inspired by ShareMe, SHAREit, and similar file sharing apps
