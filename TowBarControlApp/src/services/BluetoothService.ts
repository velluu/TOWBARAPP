/**
 * Bluetooth Service
 * Handles all Bluetooth Classic communication for servo control
 */

import RNBluetoothClassic, {
  BluetoothDevice,
  BluetoothEventSubscription,
} from 'react-native-bluetooth-classic';
import { PermissionsAndroid, Platform } from 'react-native';

export type ConnectionStatus = 'disconnected' | 'connecting' | 'connected' | 'error';

export interface BluetoothServiceState {
  status: ConnectionStatus;
  connectedDevice: BluetoothDevice | null;
  error: string | null;
}

class BluetoothServiceClass {
  private device: BluetoothDevice | null = null;
  private listeners: BluetoothEventSubscription[] = [];
  private statusListeners: Set<(status: ConnectionStatus, device: BluetoothDevice | null) => void> = new Set();
  private errorListeners: Set<(error: string) => void> = new Set();

  /**
   * Request Bluetooth permissions
   * Android: Explicit permission request
   * iOS: Permissions are handled automatically by the system when needed
   */
  async requestPermissions(): Promise<boolean> {
    if (Platform.OS === 'ios') {
      // iOS handles Bluetooth permissions automatically through system prompts
      try {
        const isEnabled = await RNBluetoothClassic.isBluetoothEnabled();
        return isEnabled;
      } catch (error) {
        console.error('[Bluetooth] iOS permission check error:', error);
        return false;
      }
    }

    try {
      const apiLevel = Platform.Version;
      
      if (apiLevel >= 31) {
        // Android 12+ (API 31+)
        const granted = await PermissionsAndroid.requestMultiple([
          PermissionsAndroid.PERMISSIONS.BLUETOOTH_SCAN,
          PermissionsAndroid.PERMISSIONS.BLUETOOTH_CONNECT,
          PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
        ]);
        
        return (
          granted[PermissionsAndroid.PERMISSIONS.BLUETOOTH_SCAN] === PermissionsAndroid.RESULTS.GRANTED &&
          granted[PermissionsAndroid.PERMISSIONS.BLUETOOTH_CONNECT] === PermissionsAndroid.RESULTS.GRANTED &&
          granted[PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION] === PermissionsAndroid.RESULTS.GRANTED
        );
      } else {
        // Android 6.0 - 11
        const granted = await PermissionsAndroid.requestMultiple([
          PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
          PermissionsAndroid.PERMISSIONS.ACCESS_COARSE_LOCATION,
        ]);
        
        return (
          granted[PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION] === PermissionsAndroid.RESULTS.GRANTED &&
          granted[PermissionsAndroid.PERMISSIONS.ACCESS_COARSE_LOCATION] === PermissionsAndroid.RESULTS.GRANTED
        );
      }
    } catch (err) {
      console.error('Error requesting permissions:', err);
      return false;
    }
  }

  /**
   * Check if Bluetooth is enabled
   */
  async isBluetoothEnabled(): Promise<boolean> {
    try {
      return await RNBluetoothClassic.isBluetoothEnabled();
    } catch (error) {
      console.error('Error checking Bluetooth status:', error);
      return false;
    }
  }

  /**
   * Enable Bluetooth (opens system dialog)
   */
  async enableBluetooth(): Promise<boolean> {
    try {
      return await RNBluetoothClassic.requestBluetoothEnabled();
    } catch (error) {
      console.error('Error enabling Bluetooth:', error);
      return false;
    }
  }

  /**
   * Get list of paired devices
   */
  async getPairedDevices(): Promise<BluetoothDevice[]> {
    try {
      const devices = await RNBluetoothClassic.getBondedDevices();
      return devices;
    } catch (error) {
      console.error('Error getting paired devices:', error);
      return [];
    }
  }

  /**
   * Connect to a Bluetooth device
   */
  async connect(deviceAddress: string): Promise<boolean> {
    try {
      console.log(`[Bluetooth] Attempting to connect to device: ${deviceAddress}`);
      this.notifyStatusChange('connecting', null);
      
      // Get device object
      const device = await RNBluetoothClassic.getDevice(deviceAddress);
      
      if (!device) {
        throw new Error('Device not found');
      }
      
      console.log(`[Bluetooth] Device found: ${device.name || 'Unknown'} (${device.address})`);

      // Verify device has connect method
      if (typeof device.connect !== 'function') {
        throw new Error('Device does not have a connect method - invalid device object');
      }

      // Connect to device - connect() returns a Promise<boolean>
      // Add connection timeout (10 seconds)
      const connectionPromise = device.connect();
      let timeoutId: NodeJS.Timeout | null = null;
      const timeoutPromise = new Promise<boolean>((_, reject) => {
        timeoutId = setTimeout(() => {
          reject(new Error('Connection timeout - device may not support serial communication'));
        }, 10000);
      });

      // Race between connection and timeout
      let connected: boolean;
      try {
        connected = await Promise.race([connectionPromise, timeoutPromise]);
      } finally {
        // Clear timeout if connection resolved first
        if (timeoutId !== null) {
          clearTimeout(timeoutId);
        }
      }
      
      if (connected) {
        console.log(`[Bluetooth] ✓ Successfully connected to: ${device.name || 'Unknown'} (${device.address})`);
        // Store the connected device
        this.device = device;
        this.setupDeviceListeners();
        this.notifyStatusChange('connected', device);
        return true;
      } else {
        throw new Error('Connection failed - device may not support serial communication');
      }
    } catch (error: any) {
      let errorMessage = 'Connection failed';
      
      if (error?.message) {
        errorMessage = error.message;
      } else if (error?.toString) {
        errorMessage = error.toString();
      }
      
      // More specific error messages
      if (errorMessage.includes('timeout')) {
        errorMessage = 'Connection timeout - device may not support serial communication (try Arduino/HC-05/HC-06)';
      } else if (errorMessage.includes('permission') || errorMessage.includes('Permission')) {
        errorMessage = 'Bluetooth permission denied';
      } else if (errorMessage.includes('not support') || errorMessage.includes('serial')) {
        errorMessage = 'Device does not support serial communication';
      } else if (errorMessage.includes('undefined is not a function')) {
        errorMessage = 'Bluetooth API error - device may not support this connection method';
      }
      
      console.log(`[Bluetooth] ✗ Connection failed: ${errorMessage}`);
      console.error('[Bluetooth] Full error:', error);
      this.notifyError(errorMessage);
      this.notifyStatusChange('disconnected', null);
      return false;
    }
  }

  /**
   * Disconnect from current device
   */
  async disconnect(): Promise<void> {
    try {
      if (this.device) {
        console.log(`[Bluetooth] Disconnecting from: ${this.device.name || 'Unknown'}`);
        await this.device.disconnect();
        this.removeDeviceListeners();
        this.device = null;
        this.notifyStatusChange('disconnected', null);
        console.log('[Bluetooth] ✓ Disconnected successfully');
      }
    } catch (error) {
      console.error('[Bluetooth] ✗ Error disconnecting:', error);
      this.notifyStatusChange('disconnected', null);
    }
  }

  /**
   * Send servo value (single byte, 0-180)
   * Matches old app behavior: Send1ByteNumber
   */
  async sendServoValue(value: number): Promise<boolean> {
    try {
      if (!this.device) {
        console.log('[Bluetooth] Cannot send - no device');
        return false;
      }
      
      // Check connection status asynchronously
      const isConnected = await this.isConnectedAsync();
      if (!isConnected) {
        console.log('[Bluetooth] Cannot send - not connected');
        return false;
      }

      // Clamp value to 0-180 range
      const clampedValue = Math.max(0, Math.min(180, Math.round(value)));
      
      // Convert to single byte (0-180)
      // react-native-bluetooth-classic write() accepts base64-encoded string
      // For a single byte, we create a proper base64 string
      const byteArray = new Uint8Array([clampedValue]);
      
      // Base64 encode: Convert byte array to base64 string
      // react-native-bluetooth-classic write() expects base64-encoded string
      // React Native 0.82+ has btoa available globally
      const byteString = String.fromCharCode(clampedValue);
      const base64String = btoa(byteString);
      
      // Log the transmission for debugging
      console.log(`[Bluetooth] Sending servo value: ${clampedValue} (byte: ${clampedValue}, base64: ${base64String})`);
      
      // Send single byte (matches old app: Send1ByteNumber)
      // This sends the raw byte value that the Arduino expects
      await this.device.write(base64String);
      
      console.log(`[Bluetooth] ✓ Successfully sent value: ${clampedValue}`);
      return true;
    } catch (error) {
      console.error('[Bluetooth] ✗ Error sending servo value:', error);
      this.notifyError('Failed to send data');
      return false;
    }
  }

  /**
   * Check if currently connected (synchronous check)
   * Note: isConnected() returns a Promise, so we cache the state
   */
  isConnected(): boolean {
    if (!this.device) {
      return false;
    }
    
    // Since isConnected() returns a Promise, we can't use it synchronously
    // Instead, we'll rely on the device object being set and check it asynchronously when needed
    // For synchronous checks, we assume if device exists, it might be connected
    // The actual connection state is managed via status listeners
    try {
      // Try to check if device has a connected property (some implementations cache this)
      if (typeof (this.device as any)._connected === 'boolean') {
        return (this.device as any)._connected === true;
      }
      // If device exists and we haven't disconnected, assume it might be connected
      // The actual state is managed by our status tracking
      return this.device !== null;
    } catch {
      return false;
    }
  }

  /**
   * Check if currently connected (async version)
   */
  async isConnectedAsync(): Promise<boolean> {
    if (!this.device) {
      return false;
    }
    
    try {
      if (typeof this.device.isConnected === 'function') {
        return await this.device.isConnected();
      }
      return false;
    } catch {
      return false;
    }
  }

  /**
   * Get current connected device
   */
  getConnectedDevice(): BluetoothDevice | null {
    return this.device;
  }

  /**
   * Get current connection status (synchronous - uses cached state)
   */
  getStatus(): ConnectionStatus {
    // This is a synchronous method, so we use the device presence as a proxy
    // The actual connection state is managed via status listeners
    if (this.device) {
      // We can't reliably check connection synchronously since isConnected() is async
      // The status is tracked via notifyStatusChange calls
      // Return 'connected' if device exists (actual state managed by listeners)
      return 'connected';
    }
    return 'disconnected';
  }

  /**
   * Setup device event listeners
   */
  private setupDeviceListeners(): void {
    if (!this.device) return;

    // Listen for disconnection
    const disconnectListener = this.device.onDisconnected(() => {
      this.removeDeviceListeners();
      this.device = null;
      this.notifyStatusChange('disconnected', null);
      this.notifyError('Device disconnected');
    });

    this.listeners.push(disconnectListener);
  }

  /**
   * Remove device event listeners
   */
  private removeDeviceListeners(): void {
    this.listeners.forEach(listener => listener.remove());
    this.listeners = [];
  }

  /**
   * Subscribe to status changes
   */
  onStatusChange(callback: (status: ConnectionStatus, device: BluetoothDevice | null) => void): () => void {
    this.statusListeners.add(callback);
    return () => {
      this.statusListeners.delete(callback);
    };
  }

  /**
   * Subscribe to error events
   */
  onError(callback: (error: string) => void): () => void {
    this.errorListeners.add(callback);
    return () => {
      this.errorListeners.delete(callback);
    };
  }

  /**
   * Notify status change listeners
   */
  private notifyStatusChange(status: ConnectionStatus, device: BluetoothDevice | null): void {
    this.statusListeners.forEach(listener => listener(status, device));
  }

  /**
   * Notify error listeners
   */
  private notifyError(error: string): void {
    this.errorListeners.forEach(listener => listener(error));
  }

  /**
   * Cleanup - disconnect and remove all listeners
   */
  async cleanup(): Promise<void> {
    await this.disconnect();
    this.statusListeners.clear();
    this.errorListeners.clear();
  }
}

// Export singleton instance
export const BluetoothService = new BluetoothServiceClass();

