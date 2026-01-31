#!/bin/bash

echo "=========================================="
echo "Local Share App - Setup Script"
echo "=========================================="
echo ""

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js 18 or higher."
    exit 1
fi

NODE_VERSION=$(node -v | cut -d'v' -f2 | cut -d'.' -f1)
if [ "$NODE_VERSION" -lt 18 ]; then
    echo "❌ Node.js version 18 or higher is required. Current version: $(node -v)"
    exit 1
fi

echo "✅ Node.js version: $(node -v)"

# Check if npm is installed
if ! command -v npm &> /dev/null; then
    echo "❌ npm is not installed."
    exit 1
fi

echo "✅ npm version: $(npm -v)"

# Install dependencies
echo ""
echo "📦 Installing dependencies..."
npm install

if [ $? -ne 0 ]; then
    echo "❌ Failed to install dependencies."
    exit 1
fi

echo "✅ Dependencies installed successfully."

# Check for React Native CLI
if ! command -v npx react-native &> /dev/null; then
    echo ""
    echo "📱 Installing React Native CLI..."
    npm install -g @react-native-community/cli
fi

echo "✅ React Native CLI is available."

# Setup for Android
echo ""
echo "🤖 Setting up Android..."
if [ -z "$ANDROID_HOME" ]; then
    echo "⚠️  ANDROID_HOME environment variable is not set."
    echo "   Please set it to your Android SDK path."
    echo "   Example: export ANDROID_HOME=$HOME/Android/Sdk"
else
    echo "✅ ANDROID_HOME is set to: $ANDROID_HOME"
fi

echo ""
echo "=========================================="
echo "Setup completed!"
echo "=========================================="
echo ""
echo "To run the app:"
echo ""
echo "1. Start Metro bundler:"
echo "   npm start"
echo ""
echo "2. Run on Android (in another terminal):"
echo "   npm run android"
echo ""
echo "3. Or run on iOS (macOS only):"
echo "   npm run ios"
echo ""
echo "Make sure you have:"
echo "- An Android emulator running or a device connected"
echo "- USB debugging enabled on your device (if using physical device)"
echo ""
