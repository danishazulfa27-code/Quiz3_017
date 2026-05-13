import React, { useState } from 'react';
import { View, Text, SafeAreaView, StyleSheet, TextInput, TouchableOpacity, Alert, ActivityIndicator, ScrollView } from 'react-native';

const BASE_URL = 'http://10.1.11.55:8081/api/buildings';
const typeLabels = { 1: 'Home', 2: 'Apart', 3: 'House' };

export default function DetailScreen({ route, navigation }) {
  const building = route.params?.building ?? null;
  const defaultType = route.params?.defaultType ?? 1;
  const [buildingName, setBuildingName] = useState(building?.buildingName ?? '');
  const [buildingType, setBuildingType] = useState((building?.buildingType ?? defaultType).toString());
  const [location, setLocation] = useState(building?.location ?? '');
  const [buildingArea, setBuildingArea] = useState(building?.buildingArea?.toString() ?? '');
  const [price, setPrice] = useState(building?.price?.toString() ?? '');
  const [loading, setLoading] = useState(false);

  const createBuilding = async () => {
    if (!buildingName || !buildingType || !location || !buildingArea || !price) {
      Alert.alert('Perhatian', 'Lengkapi semua field terlebih dahulu.');
      return;
    }

    setLoading(true);
    try {
      const response = await fetch(BASE_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          buildingName,
          buildingType: Number(buildingType),
          location,
          buildingArea: Number(buildingArea),
          price: Number(price),
        }),
      });
      if (!response.ok) {
        throw new Error('Gagal membuat gedung');
      }
      Alert.alert('Sukses', 'Gedung berhasil ditambahkan.');
      navigation.goBack();
    } catch (error) {
      Alert.alert('Error', error.message || 'Gagal membuat gedung');
    } finally {
      setLoading(false);
    }
  };

  const deleteBuilding = async () => {
    if (!building?.idBuilding) return;
    setLoading(true);
    try {
      const response = await fetch(`${BASE_URL}/${building.idBuilding}`, { method: 'DELETE' });
      if (!response.ok) {
        throw new Error('Gagal menghapus gedung');
      }
      Alert.alert('Sukses', 'Gedung berhasil dihapus.');
      navigation.goBack();
    } catch (error) {
      Alert.alert('Error', error.message || 'Gagal menghapus gedung');
    } finally {
      setLoading(false);
    }
  };

  const formattedPrice = price ? `Rp ${price.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.')}` : '-';

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.title}>{building ? 'Detail Gedung' : 'Tambah Gedung Baru'}</Text>

        <View style={styles.field}>
          <Text style={styles.label}>Nama Gedung</Text>
          <TextInput
            style={styles.input}
            value={buildingName}
            onChangeText={setBuildingName}
            placeholder="Masukkan nama gedung"
            placeholderTextColor="#94A3B8"
          />
        </View>

        <View style={styles.field}>
          <Text style={styles.label}>Tipe Gedung</Text>
          <TextInput
            style={styles.input}
            value={buildingType}
            onChangeText={setBuildingType}
            placeholder="1 Home, 2 Apart, 3 House"
            placeholderTextColor="#94A3B8"
            keyboardType="numeric"
          />
          <Text style={styles.helpText}>{typeLabels[Number(buildingType)] ?? 'Tipe tidak dikenali'}</Text>
        </View>

        <View style={styles.field}>
          <Text style={styles.label}>Lokasi</Text>
          <TextInput
            style={styles.input}
            value={location}
            onChangeText={setLocation}
            placeholder="Masukkan lokasi"
            placeholderTextColor="#94A3B8"
          />
        </View>

        <View style={styles.fieldRow}>
          <View style={styles.fieldSmall}>
            <Text style={styles.label}>Luas (m²)</Text>
            <TextInput
              style={styles.input}
              value={buildingArea}
              onChangeText={setBuildingArea}
              placeholder="0"
              placeholderTextColor="#94A3B8"
              keyboardType="numeric"
            />
          </View>
          <View style={styles.fieldSmall}>
            <Text style={styles.label}>Harga</Text>
            <TextInput
              style={styles.input}
              value={price}
              onChangeText={setPrice}
              placeholder="0"
              placeholderTextColor="#94A3B8"
              keyboardType="numeric"
            />
          </View>
        </View>

        {building ? (
          <View style={styles.detailBox}>
            <Text style={styles.detailLabel}>ID Gedung</Text>
            <Text style={styles.detailText}>{building.idBuilding}</Text>
            <Text style={styles.detailLabel}>Tipe</Text>
            <Text style={styles.detailText}>{typeLabels[building.buildingType] ?? building.buildingType}</Text>
            <Text style={styles.detailLabel}>Lokasi</Text>
            <Text style={styles.detailText}>{building.location}</Text>
            <Text style={styles.detailLabel}>Luas</Text>
            <Text style={styles.detailText}>{building.buildingArea} m²</Text>
            <Text style={styles.detailLabel}>Harga</Text>
            <Text style={styles.detailText}>{formattedPrice}</Text>
          </View>
        ) : null}

        {loading ? (
          <ActivityIndicator size="large" color="#F25C54" style={styles.loading} />
        ) : (
          <View style={styles.buttonGroup}>
            {!building ? (
              <TouchableOpacity style={styles.saveButton} onPress={createBuilding}>
                <Text style={styles.saveButtonText}>Simpan</Text>
              </TouchableOpacity>
            ) : null}
            {building ? (
              <TouchableOpacity style={styles.deleteButton} onPress={deleteBuilding}>
                <Text style={styles.deleteButtonText}>Hapus Gedung</Text>
              </TouchableOpacity>
            ) : null}
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0B2447' },
  content: { padding: 24, paddingBottom: 40 },
  title: { fontSize: 24, fontWeight: 'bold', color: '#F8FAFF', marginBottom: 24 },
  field: { marginBottom: 18 },
  fieldRow: { flexDirection: 'row', justifyContent: 'space-between' },
  fieldSmall: { flex: 1, marginRight: 12 },
  label: { color: '#E2E8F0', fontSize: 14, marginBottom: 8 },
  input: { backgroundColor: '#1E293B', color: '#F8FAFF', borderRadius: 14, padding: 14, fontSize: 15 },
  helpText: { color: '#94A3B8', marginTop: 6 },
  detailBox: { marginTop: 20, backgroundColor: '#14274E', borderRadius: 18, padding: 18 },
  detailLabel: { color: '#94A3B8', marginTop: 12, fontSize: 13 },
  detailText: { color: '#F8FAFF', fontSize: 16, marginTop: 4 },
  loading: { marginTop: 24 },
  buttonGroup: { marginTop: 24 },
  saveButton: { backgroundColor: '#22C55E', borderRadius: 14, paddingVertical: 16, alignItems: 'center', marginBottom: 12 },
  saveButtonText: { color: 'white', fontWeight: '700', fontSize: 16 },
  deleteButton: { backgroundColor: '#EF4444', borderRadius: 14, paddingVertical: 16, alignItems: 'center' },
  deleteButtonText: { color: 'white', fontWeight: '700', fontSize: 16 },
});
