# iOS Build Instructions

## Prerequisites

1. **macOS** with Xcode installed (latest version recommended)
2. **CocoaPods** installed:
   ```bash
   sudo gem install cocoapods
   ```
3. **Node.js** and npm (already installed for React Native)

## Build Steps

### 1. Install Dependencies

Navigate to the iOS directory and install CocoaPods dependencies:

```bash
cd ios
pod install
cd ..
```

### 2. Open in Xcode

Open the workspace (not the project file):

```bash
open ios/TowBarControlApp.xcworkspace
```

**Note:** If the `.xcworkspace` file doesn't exist, you may need to run `pod install` first.

### 3. Configure Signing

1. In Xcode, select the **TowBarControlApp** project in the navigator
2. Select the **TowBarControlApp** target
3. Go to **Signing & Capabilities** tab
4. Select your **Team** (Apple Developer account)
5. Xcode will automatically generate a provisioning profile

### 4. Build for Simulator

To build and run on iOS Simulator:

```bash
npm run ios
```

Or in Xcode:
- Select a simulator from the device dropdown
- Press `Cmd + R` to build and run

### 5. Build for Device

To build for a physical iOS device:

1. Connect your iPhone/iPad via USB
2. Trust the computer on your device if prompted
3. In Xcode:
   - Select your device from the device dropdown
   - Press `Cmd + R` to build and run

### 6. Create IPA for Distribution

To create an IPA file for distribution:

1. In Xcode, select **Product > Archive**
2. Wait for the archive to complete
3. In the Organizer window:
   - Select your archive
   - Click **Distribute App**
   - Choose distribution method (App Store, Ad Hoc, Enterprise, or Development)
   - Follow the prompts to create the IPA

### Alternative: Command Line Build

You can also build from the command line:

```bash
# Build for simulator
xcodebuild -workspace ios/TowBarControlApp.xcworkspace \
  -scheme TowBarControlApp \
  -configuration Debug \
  -sdk iphonesimulator \
  -derivedDataPath ios/build

# Build for device (requires signing)
xcodebuild -workspace ios/TowBarControlApp.xcworkspace \
  -scheme TowBarControlApp \
  -configuration Release \
  -sdk iphoneos \
  -archivePath ios/build/TowBarControlApp.xcarchive \
  archive
```

## Troubleshooting

### Pod Install Issues

If `pod install` fails:
```bash
cd ios
pod deintegrate
pod install
```

### Build Errors

1. Clean build folder: `Product > Clean Build Folder` (Shift + Cmd + K)
2. Delete derived data: `~/Library/Developer/Xcode/DerivedData`
3. Reinstall pods: `cd ios && pod install`

### Bluetooth Permissions

The app requires Bluetooth permissions which are configured in `Info.plist`:
- `NSBluetoothAlwaysUsageDescription`
- `NSBluetoothPeripheralUsageDescription`
- `NSLocationWhenInUseUsageDescription` (required for Bluetooth scanning on iOS)

## Notes

- iOS Bluetooth Classic support is limited compared to Android
- The app uses `react-native-bluetooth-classic` which supports iOS External Accessory framework
- For iOS, Bluetooth Classic devices must be MFi (Made for iPhone) certified
- Most Arduino/HC-05 modules are NOT MFi certified and won't work on iOS
- For iOS, you'll need MFi-certified Bluetooth modules or use BLE (Bluetooth Low Energy) instead

