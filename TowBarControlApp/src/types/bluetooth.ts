/**
 * Bluetooth-related types
 */

export interface BluetoothDeviceInfo {
  id: string;
  name: string;
  address: string;
  bonded: boolean;
}

export type ConnectionStatus = 'disconnected' | 'connecting' | 'connected' | 'error';

