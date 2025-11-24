/**
 * Device List Modal
 * Shows list of paired Bluetooth devices for selection
 */

import React, { useState, useEffect } from 'react';
import { View, StyleSheet, FlatList, ActivityIndicator } from 'react-native';
import { Modal, Portal, Text, Button, List, useTheme } from 'react-native-paper';
import { BluetoothDevice } from 'react-native-bluetooth-classic';
import { BluetoothService } from '../services/BluetoothService';

interface DeviceListModalProps {
  visible: boolean;
  onClose: () => void;
  onDeviceSelected: (device: BluetoothDevice) => void;
}

export const DeviceListModal: React.FC<DeviceListModalProps> = ({
  visible,
  onClose,
  onDeviceSelected,
}) => {
  const theme = useTheme();
  const [devices, setDevices] = useState<BluetoothDevice[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (visible) {
      loadDevices();
    }
  }, [visible]);

  const loadDevices = async () => {
    setLoading(true);
    setError(null);
    try {
      // Request permissions first
      const hasPermissions = await BluetoothService.requestPermissions();
      if (!hasPermissions) {
        setError('Bluetooth permissions are required');
        setLoading(false);
        return;
      }

      // Check if Bluetooth is enabled
      const isEnabled = await BluetoothService.isBluetoothEnabled();
      if (!isEnabled) {
        const enabled = await BluetoothService.enableBluetooth();
        if (!enabled) {
          setError('Bluetooth must be enabled to scan for devices');
          setLoading(false);
          return;
        }
      }

      // Get paired devices
      const pairedDevices = await BluetoothService.getPairedDevices();
      setDevices(pairedDevices);
      
      if (pairedDevices.length === 0) {
        setError('No paired devices found. Please pair your device in Android Bluetooth settings first.');
      }
    } catch (err: any) {
      console.error('Error loading devices:', err);
      setError(err?.message || 'Failed to load devices');
    } finally {
      setLoading(false);
    }
  };

  const handleDevicePress = (device: BluetoothDevice) => {
    onDeviceSelected(device);
  };

  const renderDevice = ({ item }: { item: BluetoothDevice }) => (
    <List.Item
      title={item.name || 'Unknown Device'}
      description={item.address}
      left={(props) => <List.Icon {...props} icon="bluetooth" />}
      onPress={() => handleDevicePress(item)}
      style={styles.deviceItem}
    />
  );

  return (
    <Portal>
      <Modal
        visible={visible}
        onDismiss={onClose}
        contentContainerStyle={[
          styles.modalContainer,
          { backgroundColor: theme.colors.surface },
        ]}>
        <View style={styles.modalContent}>
          <Text variant="titleLarge" style={styles.modalTitle}>
            Select Bluetooth Device
          </Text>

          {loading && (
            <View style={styles.centerContent}>
              <ActivityIndicator size="large" color={theme.colors.primary} />
              <Text style={[styles.loadingText, { color: theme.colors.onSurface }]}>
                Loading devices...
              </Text>
            </View>
          )}

          {error && (
            <View style={styles.errorContainer}>
              <Text style={[styles.errorText, { color: theme.colors.error }]}>
                {error}
              </Text>
            </View>
          )}

          {!loading && !error && devices.length > 0 && (
            <FlatList
              data={devices}
              renderItem={renderDevice}
              keyExtractor={(item) => item.address}
              style={styles.deviceList}
            />
          )}

          {!loading && !error && devices.length === 0 && (
            <View style={styles.centerContent}>
              <Text style={[styles.emptyText, { color: theme.colors.onSurfaceVariant }]}>
                No devices found
              </Text>
            </View>
          )}

          <View style={styles.buttonContainer}>
            <Button mode="outlined" onPress={loadDevices} style={styles.button}>
              Refresh
            </Button>
            <Button mode="contained" onPress={onClose} style={styles.button}>
              Close
            </Button>
          </View>
        </View>
      </Modal>
    </Portal>
  );
};

const styles = StyleSheet.create({
  modalContainer: {
    margin: 20,
    borderRadius: 8,
    padding: 0,
    maxHeight: '80%',
  },
  modalContent: {
    padding: 20,
  },
  modalTitle: {
    marginBottom: 16,
    fontWeight: 'bold',
  },
  centerContent: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 40,
  },
  loadingText: {
    marginTop: 16,
  },
  errorContainer: {
    padding: 16,
    marginVertical: 16,
    borderRadius: 8,
    backgroundColor: 'rgba(211, 47, 47, 0.1)',
  },
  errorText: {
    textAlign: 'center',
  },
  emptyText: {
    textAlign: 'center',
  },
  deviceList: {
    maxHeight: 400,
    marginVertical: 16,
  },
  deviceItem: {
    paddingVertical: 8,
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 16,
    gap: 12,
  },
  button: {
    flex: 1,
  },
});

