import React, { useState, useCallback } from 'react';
import { View, Text, SafeAreaView, StyleSheet, FlatList, TouchableOpacity, ActivityIndicator, Alert } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';

const BASE_URL = 'http://10.1.11.55:8081/api/buildings';
const TYPE = 1;
const TYPE_LABEL = 'Home';

export default function HomeScreen({ navigation }) {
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
        <View style={styles.titleSection}>
          <Text style={styles.title}>{item.buildingName}</Text>
          <Text style={styles.subtitle}>Tipe {TYPE_LABEL} • {item.location}</Text>
        </View>
        <View style={styles.typeBadge}>
          <Text style={styles.typeBadgeText}>{TYPE_LABEL}</Text>
        </View>
      </View>
      <View style={styles.cardBody}>
        <Text style={styles.detailLabel}>Luas</Text>
        <Text style={styles.detailValue}>{item.buildingArea?.toString()} m²</Text>
      </View>
      <View style={styles.cardFooter}>
        <Text style={styles.price}>Rp {item.price?.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.')}</Text>
      </View>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Home</Text>
        <Text style={styles.headerSubtitle}>Hanya menampilkan tipe Home.</Text>
      </View>

      {loading && buildings.length === 0 ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#ffffff" />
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
              <Text style={styles.emptyTitle}>Tidak ada gedung Home</Text>
              <Text style={styles.emptySubtitle}>Tarik untuk memuat ulang.</Text>
            </View>
          )}
        />
      )}

      <TouchableOpacity style={styles.fab} onPress={() => navigation.navigate('Detail', { building: null, defaultType: TYPE })}>
        <MaterialIcons name="add" size={28} color="white" />
      </TouchableOpacity>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0B2447' },
  header: { padding: 24, paddingBottom: 32, backgroundColor: '#14274E', borderBottomLeftRadius: 24, borderBottomRightRadius: 24 },
  headerTitle: { color: '#F5F5F5', fontSize: 28, fontWeight: 'bold', marginBottom: 8 },
  headerSubtitle: { color: '#B8C6DB', fontSize: 14, lineHeight: 20 },
  list: { paddingHorizontal: 16, paddingTop: 16, paddingBottom: 100 },
  card: { backgroundColor: '#F8FAFF', borderRadius: 20, padding: 18, marginBottom: 16, shadowColor: '#000', shadowOpacity: 0.08, shadowRadius: 16, shadowOffset: { width: 0, height: 10 }, elevation: 6 },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  titleSection: { flex: 1, paddingRight: 12 },
  title: { fontSize: 18, fontWeight: '700', color: '#102A43', marginBottom: 4 },
  subtitle: { fontSize: 13, color: '#627D98', marginBottom: 12 },
  typeBadge: { backgroundColor: '#4F8A8B', paddingHorizontal: 10, paddingVertical: 6, borderRadius: 10, minWidth: 60, alignItems: 'center' },
  typeBadgeText: { color: 'white', fontWeight: '700', fontSize: 12 },
  cardBody: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 8 },
  detailLabel: { fontSize: 13, color: '#334E68' },
  detailValue: { fontSize: 13, color: '#102A43', fontWeight: '600' },
  cardFooter: { marginTop: 14, borderTopWidth: 1, borderTopColor: '#E2E8F0', paddingTop: 12 },
  price: { fontSize: 16, fontWeight: '700', color: '#0A5F7B' },
  fab: { position: 'absolute', bottom: 24, right: 24, backgroundColor: '#F25C54', width: 58, height: 58, borderRadius: 29, justifyContent: 'center', alignItems: 'center', shadowColor: '#F25C54', shadowOpacity: 0.35, shadowRadius: 10, shadowOffset: { width: 0, height: 10 }, elevation: 8 },
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#0B2447' },
  loadingText: { color: '#ffffff', marginTop: 12, fontSize: 16 },
  emptyContainer: { padding: 40, alignItems: 'center' },
  emptyTitle: { color: '#ffffff', fontSize: 18, fontWeight: '600', marginBottom: 8 },
  emptySubtitle: { color: '#A6B1C0', fontSize: 14, textAlign: 'center' },
});
