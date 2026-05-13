import React, { useState, useCallback } from 'react';
import { View, Text, SafeAreaView, StyleSheet, FlatList, TouchableOpacity, ActivityIndicator, Alert } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';

const BASE_URL = 'http://10.1.11.55:8081/api/buildings';
const TYPE = 2;
const TYPE_LABEL = 'Apart';

export default function ApartScreen({ navigation }) {
  const [buildings, setBuildings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchAllBuildings = async () => {
    setLoading(true);
    try {
      const response = await fetch(BASE_URL);
      const data = await response.json();
      setBuildings(data.filter((item) => Number(item.buildingType) === TYPE));
    } catch (error) {
      Alert.alert('Error', 'Gagal mengambil data gedung');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useFocusEffect(useCallback(() => { fetchAllBuildings(); }, []));

  const renderItem = ({ item }) => (
    <TouchableOpacity style={styles.card} onPress={() => navigation.navigate('Detail', { building: item })}>
      <View style={styles.cardHeader}>
        <Text style={styles.title}>{item.buildingName}</Text>
        <View style={styles.typeBadge}>
          <Text style={styles.typeBadgeText}>{TYPE_LABEL}</Text>
        </View>
      </View>
      <Text style={styles.subtitle}>{item.location}</Text>
      <View style={styles.cardBody}>
        <Text style={styles.detailLabel}>Luas</Text>
        <Text style={styles.detailValue}>{item.buildingArea} m²</Text>
      </View>
      <View style={styles.cardFooter}>
        <Text style={styles.price}>Rp {item.price?.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.')}</Text>
      </View>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Apart</Text>
        <Text style={styles.headerSubtitle}>Hanya menampilkan tipe Apart.</Text>
      </View>

      {loading && buildings.length === 0 ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#006064" />
          <Text style={styles.loadingText}>Memuat gedung...</Text>
        </View>
      ) : (
        <FlatList
          data={buildings}
          keyExtractor={(item) => item.idBuilding.toString()}
          renderItem={renderItem}
          contentContainerStyle={styles.list}
          refreshing={refreshing}
          onRefresh={() => { setRefreshing(true); fetchAllBuildings(); }}
          ListEmptyComponent={() => (
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyTitle}>Tidak ada gedung Apart</Text>
              <Text style={styles.emptySubtitle}>Tarik untuk memuat ulang.</Text>
            </View>
          )}
        />
      )}

      <TouchableOpacity style={styles.fab} onPress={() => navigation.navigate('Detail', { building: null, defaultType: TYPE })}>
        <MaterialIcons name="add" size={30} color="white" />
      </TouchableOpacity>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F0F4F4' },
  header: { padding: 24, paddingBottom: 24, backgroundColor: '#ffffff', borderBottomWidth: 1, borderBottomColor: '#E2E8F0' },
  headerTitle: { fontSize: 26, fontWeight: 'bold', color: '#102A43' },
  headerSubtitle: { fontSize: 14, color: '#64748B', marginTop: 4 },
  list: { paddingHorizontal: 16, paddingTop: 16, paddingBottom: 100 },
  card: { backgroundColor: 'white', borderRadius: 16, padding: 18, marginBottom: 16, shadowColor: '#000', shadowOpacity: 0.08, shadowRadius: 14, shadowOffset: { width: 0, height: 8 }, elevation: 4 },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  title: { fontSize: 18, fontWeight: '700', color: '#0F172A', flex: 1 },
  typeBadge: { backgroundColor: '#4F8A8B', paddingHorizontal: 10, paddingVertical: 6, borderRadius: 10 },
  typeBadgeText: { color: 'white', fontWeight: '700', fontSize: 12 },
  subtitle: { fontSize: 14, color: '#475569', marginVertical: 10 },
  cardBody: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 8 },
  detailLabel: { fontSize: 13, color: '#64748B' },
  detailValue: { fontSize: 13, fontWeight: '600', color: '#0F172A' },
  cardFooter: { flexDirection: 'row', justifyContent: 'flex-end', marginTop: 12 },
  price: { fontSize: 14, fontWeight: 'bold', color: '#0F172A' },
  fab: { position: 'absolute', bottom: 20, right: 20, backgroundColor: '#006064', width: 60, height: 60, borderRadius: 30, justifyContent: 'center', alignItems: 'center', elevation: 5 },
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  loadingText: { marginTop: 12, fontSize: 16, color: '#334155' },
  emptyContainer: { padding: 40, alignItems: 'center' },
  emptyTitle: { fontSize: 16, fontWeight: '700', marginBottom: 8 },
  emptySubtitle: { fontSize: 14, color: '#64748B', textAlign: 'center' },
});
