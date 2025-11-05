# Tow Bar Control App - Requirements Document

## Project Overview
A modern React Native application for controlling tow bar servos via Bluetooth connection. This app replaces an older MIT App Inventor-based application with significant improvements for modern smartphones.

---

## Core Features

### 1. Bluetooth Connection & Communication
- **Device Discovery**: Scan and list available Bluetooth devices
- **Connection Management**: 
  - Connect to selected Bluetooth device
  - Automatic reconnection on disconnect
  - Connection status indicator (Connected/Not Connected/Connecting)
  - Display connected device name
  - Manual disconnect functionality
- **Data Transmission**:
  - Send servo angle values (0-180°) to connected device
  - Real-time updates when sliders change
  - Data format: Single byte values (0-180) or custom protocol
  - Error handling for failed transmissions
  - Connection health monitoring

### 2. Servo Control
- **Servo 1**: Range 0-90° (default: 45°)
- **Servo 2**: Range 91-180° (default: 135°)
- **Vertical Sliders**: 
  - Touch-friendly vertical sliders optimized for phone screens
  - Real-time value display
  - Smooth drag interactions
  - Visual feedback during adjustment
- **Servo Visualization**:
  - Animated circular servo indicators
  - Real-time rotation animation matching slider values
  - Visual representation of current angle positions
  - Color-coded servos (primary/secondary)

### 3. User Interface
- **Modern Material Design**: Using React Native Paper components
- **Dark/Light Theme Support**: 
  - System theme detection
  - Manual theme toggle
  - Persistent theme preference
- **Responsive Layout**: 
  - Optimized for all phone screen sizes
  - Portrait orientation support
  - Safe area handling for notches/status bars
- **Status Indicators**:
  - Connection status with color coding
  - Real-time angle values display
  - Visual feedback for all actions

---

## Technical Requirements

### Platform Support
- **Android**: 
  - Minimum SDK: 21 (Android 5.0 Lollipop)
  - Target SDK: Latest (Android 14+)
  - Bluetooth Classic support (not BLE)
  - Runtime permission handling for Android 6.0+
- **iOS**: 
  - iOS 13.0+ support
  - Bluetooth Classic support
  - Info.plist permissions configured

### Dependencies
- React Native 0.82.1
- react-native-bluetooth-classic: ^1.73.0-rc.16
- react-native-paper: ^5.14.5
- react-native-safe-area-context: ^5.5.2
- TypeScript support

### Performance Requirements
- Smooth 60fps animations
- Real-time slider response (<50ms latency)
- Efficient Bluetooth communication
- Minimal battery drain
- Quick app startup (<2 seconds)

---

## Improvements Over Legacy App

### 1. Modern Architecture
- ✅ React Native instead of App Inventor
- ✅ TypeScript for type safety
- ✅ Component-based architecture
- ✅ Better state management
- ✅ Modern build tools and dependency management

### 2. Enhanced User Experience
- ✅ Vertical sliders (better for phone screens vs horizontal)
- ✅ Animated servo visualization (visual feedback)
- ✅ Dark mode support (reduces eye strain, battery saving on OLED)
- ✅ Modern Material Design UI
- ✅ Smooth animations and transitions
- ✅ Better touch targets for mobile interaction

### 3. Better Device Compatibility
- ✅ Support for modern Android versions (API 21+)
- ✅ Proper permission handling for Android 12+
- ✅ Safe area support for notched devices
- ✅ Responsive design for various screen sizes
- ✅ Better error handling and user feedback

### 4. Improved Functionality
- ✅ Better connection status monitoring
- ✅ Visual servo position feedback
- ✅ Persistent theme preference
- ✅ Better error messages and user guidance
- ✅ More robust Bluetooth connection handling

---

## Feature Ideas & Future Enhancements

### High Priority
1. **Bluetooth Service Implementation**
   - Device discovery and scanning
   - Connection lifecycle management
   - Automatic reconnection logic
   - Connection health monitoring

2. **Data Protocol**
   - Define communication protocol with Arduino
   - Command structure (e.g., "S1:45,S2:135")
   - Error detection and recovery
   - Data validation

3. **Connection UI Improvements**
   - Device list with pairing status
   - Connection progress indicator
   - Last connected device auto-connect
   - Connection history

### Medium Priority
4. **Preset Positions**
   - Quick action buttons (Extend, Retract, Park)
   - Custom preset positions
   - Save/load favorite configurations

5. **Enhanced Feedback**
   - Haptic feedback on slider changes
   - Sound feedback for connection events
   - Visual indicators for transmission status

6. **Settings Screen**
   - Bluetooth device preferences
   - Slider sensitivity adjustment
   - Animation speed settings
   - Reset to defaults

### Low Priority
7. **Advanced Features**
   - Servo calibration mode
   - Movement history/logging
   - Export settings/configurations
   - Multi-device support (control multiple tow bars)

8. **Analytics & Diagnostics**
   - Connection quality metrics
   - Error logging
   - Performance monitoring
   - Debug mode for troubleshooting

9. **Accessibility**
   - Screen reader support
   - High contrast mode
   - Larger text options
   - Voice commands (future)

---

## Implementation Phases

### Phase 1: Core Bluetooth (Current Priority)
- [ ] Bluetooth service creation
- [ ] Device discovery/scanning
- [ ] Connection/disconnection logic
- [ ] Basic data transmission
- [ ] Connection status UI updates

### Phase 2: Enhanced UX
- [ ] Connection status improvements
- [ ] Error handling and user feedback
- [ ] Auto-reconnection logic
- [ ] Connection health monitoring

### Phase 3: Advanced Features
- [ ] Preset positions
- [ ] Settings screen
- [ ] Enhanced feedback (haptic, sound)
- [ ] Connection history

### Phase 4: Polish & Optimization
- [ ] Performance optimization
- [ ] Accessibility improvements
- [ ] Analytics integration
- [ ] Final testing and bug fixes

---

## Testing Requirements

### Functional Testing
- Bluetooth connection/disconnection
- Servo value transmission accuracy
- Slider interaction responsiveness
- Theme switching
- Error handling scenarios

### Device Testing
- Various Android devices (different manufacturers)
- Different Android versions (5.0 to 14+)
- Various screen sizes
- Different Bluetooth modules

### Performance Testing
- App startup time
- Animation smoothness
- Battery consumption
- Memory usage
- Connection stability

---

## Notes

### Communication Protocol (To Be Defined)
The old app used `Send1ByteNumber` which sends a single byte (0-180). 
We need to determine:
- Whether to send both servo values together or separately
- Command format (e.g., "S1:45\nS2:135\n" or binary protocol)
- Arduino-side parsing requirements

### Bluetooth Compatibility
- Must support Bluetooth Classic (not BLE)
- Compatible with HC-05/HC-06 modules and similar
- May need to handle different baud rates

---

## Success Criteria

1. ✅ Successfully connects to Bluetooth device
2. ✅ Accurately transmits servo angles in real-time
3. ✅ Smooth, responsive UI on modern phones
4. ✅ Works reliably across different Android devices
5. ✅ Better user experience than legacy App Inventor app
6. ✅ Modern, professional appearance
7. ✅ Dark mode support for OLED displays
8. ✅ Proper error handling and user feedback

---

*Last Updated: [Current Date]*
*Version: 1.0*

