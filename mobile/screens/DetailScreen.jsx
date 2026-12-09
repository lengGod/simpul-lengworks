import React, { useCallback, useEffect, useState } from 'react';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import StatusBadge from '../components/StatusBadge';
import ProgressLine from '../components/ProgressLine';
import { api } from '../services/api';
import { formatTanggal, LABEL } from '../utils/status';

export default function DetailScreen({ route, navigation }) {
  const insets = useSafeAreaInsets();
  const id = route.params.id;
  const [data, setData] = useState(null);
  const [galat, setGalat] = useState('');
  const [loading, setLoading] = useState(true);

  const muat = useCallback(async () => {
    setGalat('');
    try {
      const hasil = await api.detail(id);
      setData(hasil.data);
    } catch (error) {
      setGalat(error.message);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => { muat(); }, [muat]);

  return (
    <View style={styles.layar}>
      <View style={[styles.header, { paddingTop: insets.top + 12 }]}>
        <TouchableOpacity
          style={styles.tombolKembali}
          onPress={() => navigation.goBack()}
          accessibilityRole="button"
          accessibilityLabel="Kembali ke daftar">
          <Ionicons name="arrow-back" size={18} color="#FFFFFF" />
          <Text style={styles.teksKembali}>Kembali</Text>
        </TouchableOpacity>
        <Text style={styles.logo}>Simpul</Text>
      </View>

      {loading ? (
        <View style={styles.tengah}><ActivityIndicator color="#173A34" /></View>
      ) : galat ? (
        <View style={styles.tengah}>
          <Text style={styles.galat}>{galat}</Text>
          <TouchableOpacity style={styles.coba} onPress={muat}>
            <Text style={styles.teksCoba}>Coba lagi</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <ScrollView contentContainerStyle={styles.isi}>
          <Text style={styles.meta}>{data.nomor} · {String(data.perangkat_daerah || '-').toUpperCase()}</Text>
          <View style={styles.judulBaris}>
            <Text style={styles.judul}>{data.judul}</Text>
            <StatusBadge status={data.status} />
          </View>

          <View style={styles.kartu}>
            <Text style={styles.label}>Posisi saat ini</Text>
            <ProgressLine status={data.status} />
            <View style={styles.langkah}>
              <Text>Diajukan</Text><Text>Diverifikasi</Text><Text>Disetujui</Text><Text>Dikerjakan</Text><Text>Selesai</Text>
            </View>
          </View>

          <View style={styles.kartu}>
            <Text style={styles.judulKartu}>Kebutuhan</Text>
            <Baris label="Jenis" value={LABEL[data.jenis] || data.jenis} />
            <Baris label="Target" value={formatTanggal(data.target_tanggal)} />
            <Baris label="Pemohon" value={data.pemohon || '-'} />
            <Baris label="Prioritas" value={data.prioritas ? LABEL[data.prioritas] : 'Belum ditetapkan'} />
            <Baris label="Developer" value={data.developer || 'Belum ditugaskan'} />
            <Baris label="Lampiran" value={data.lampiran?.length ? data.lampiran[0].nama_file : 'Tidak ada'} />
            <Text style={styles.deskripsi}>{data.deskripsi}</Text>
          </View>

          <View style={styles.kartu}>
            <Text style={styles.judulKartu}>Riwayat status</Text>
            {(data.riwayat || []).map((r) => (
              <View key={r.id} style={styles.riwayat}>
                <View style={styles.titik} />
                <View style={{ flex: 1 }}>
                  <Text style={styles.riwayatJudul}>
                    {r.status_dari ? `${LABEL[r.status_dari]} → ` : ''}{LABEL[r.status_ke]}
                  </Text>
                  <Text style={styles.riwayatMeta}>{r.user} · {formatTanggal(r.waktu)} {String(r.waktu || '').slice(11, 16)}</Text>
                  {r.catatan ? <Text style={styles.riwayatCatatan}>{r.catatan}</Text> : null}
                </View>
              </View>
            ))}
          </View>
        </ScrollView>
      )}
    </View>
  );
}

function Baris({ label, value }) {
  return (
    <View style={styles.baris}>
      <Text style={styles.barisLabel}>{label}</Text>
      <Text style={styles.barisNilai}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  layar: { flex: 1, backgroundColor: '#F7F4EC' },
  header: { backgroundColor: '#173A34', paddingHorizontal: 18, paddingTop: 18, paddingBottom: 16, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  tombolKembali: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: 'rgba(255,255,255,0.12)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.22)', paddingHorizontal: 12, paddingVertical: 8, borderRadius: 999 },
  teksKembali: { color: '#fff', fontSize: 13, fontWeight: '700' },
  logo: { color: '#fff', fontSize: 17, fontWeight: '800' },
  isi: { padding: 16, paddingBottom: 30 },
  meta: { color: '#5F6D68', fontSize: 11, fontWeight: '600' },
  judulBaris: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', gap: 10, marginTop: 6 },
  judul: { color: '#173A34', fontSize: 23, fontWeight: '800', flex: 1, lineHeight: 28 },
  kartu: { backgroundColor: '#fff', borderWidth: 1.5, borderColor: '#173A34', borderRadius: 14, padding: 16, marginTop: 16 },
  label: { fontSize: 11, fontWeight: '700', color: '#33433E', textTransform: 'uppercase' },
  langkah: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 7 },
  judulKartu: { fontSize: 17, fontWeight: '800', color: '#173A34', marginBottom: 14 },
  baris: { flexDirection: 'row', marginBottom: 9 },
  barisLabel: { width: 92, color: '#5F6D68', fontSize: 12 },
  barisNilai: { flex: 1, color: '#1E2A26', fontSize: 12, fontWeight: '600' },
  deskripsi: { marginTop: 12, fontSize: 13, lineHeight: 20, color: '#1E2A26' },
  riwayat: { flexDirection: 'row', gap: 10, marginBottom: 16 },
  titik: { width: 11, height: 11, borderRadius: 6, backgroundColor: '#173A34', marginTop: 3 },
  riwayatJudul: { fontSize: 13, fontWeight: '700', color: '#173A34' },
  riwayatMeta: { fontSize: 11, color: '#5F6D68', marginTop: 2 },
  riwayatCatatan: { fontSize: 12, marginTop: 5, color: '#1E2A26' },
  tengah: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 30 },
  galat: { color: '#A43737', fontSize: 13, textAlign: 'center' },
  coba: { borderWidth: 1.5, borderColor: '#173A34', borderRadius: 10, paddingHorizontal: 16, paddingVertical: 9, marginTop: 12 },
  teksCoba: { color: '#173A34', fontWeight: '700' },
});
