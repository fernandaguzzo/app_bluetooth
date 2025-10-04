import React, { useState, useEffect } from 'react';
import { View, Text, Button, FlatList, StyleSheet, PermissionsAndroid, Platform } from 'react-native';
import { BleManager } from 'react-native-ble-plx';

const manager = new BleManager();

export default function BleScannerComponente() {

  const [devices, setDevices] = useState([]);
  const [radioPowerOn, setRadioPowerOn] = useState(false);

  useEffect(() => {
    const subscription = manager.onStateChange((stage) => {
      if (stage === "PowerOn") {
        setRadioPowerOn(true);
        subscription.remove();
      }
    }, true);
    return () => {
      subscription.remove();
      manager.destroy();
    };
  }, []);

  const requestBluetoothPermission = async () => {
    const apiLevel = parseInt(Platform.Version.toString(), 10);
    if (apiLevel < 31) {
      const grant = await PermissionsAndroid.request(
        PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
        {
          title: 'Permissão de localização',
          message: 'O app precisa de acesso à sua localização para escanear dispositivos bluetooth',
          buttonPositive: 'Ok',
        }
      );
      return grant === PermissionsAndroid.RESULTS.GRANTED;
    } else {
      const result = await PermissionsAndroid.requestMultiple([
        PermissionsAndroid.PERMISSIONS.BLUETOOTH_SCAN,
        PermissionsAndroid.PERMISSIONS.BLUETOOTH_CONNECT,
        PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
      ]);

      return (
        result[PermissionsAndroid.PERMISSIONS.BLUETOOTH_SCAN] === PermissionsAndroid.RESULTS.GRANTED &&
        result[PermissionsAndroid.PERMISSIONS.BLUETOOTH_CONNECT] === PermissionsAndroid.RESULTS.GRANTED &&
        result[PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION] === PermissionsAndroid.RESULTS.GRANTED
      );
    }
    return true;
  };

  const scanForDevices = async () => {
    const hasPermission = await requestBluetoothPermission();
    if(!hasPermission){
      alert('Permissão negada. O aplicativo não pode escanear dispositivos Bluetooth');
      return;
    }
    if(!radionPowerOn){
      alert('Por favor, ligue o Bluetooth para escanear dispositivos');
      return;
    }
    setDevices([]);
    manager.sartDevicesScan(null,null,(error,device)) => {
      if(error){
        console.log('ERROR SCAN: ', error)
        if(error.errorCode === 601){
          alert('Error permission')
        }
        manager.stopDeviceScan();
        return;
      }
      if (device && devices.name){
        setDevices(pevDevices => {
          if (!prevDevices.some(d => d.id === devices.id)){
            return [... prevDevices, device];
          }
          return prevDevices;
        });
        setTimeout(()=> {
          manager.stopDeviceScan(), 5000
        })
      }
    }
  }
}
 