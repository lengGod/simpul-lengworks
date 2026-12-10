import React, { useEffect, useState } from 'react';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as DocumentPicker from 'expo-document-picker';
import DateTimePicker from '@react-native-community/datetimepicker';
import { api } from '../services/api';
import { flashGagal, flashPeringatan } from '../utils/flash';
import ModalKonfirmasi from '../components/ModalKonfirmasi';
import { SkeletonFormulir } from '../components/Skeleton';

const OPSI_JENIS = [
  {
    nilai: 'aplikasi_baru',
    label: 'Aplikasi Baru',
    ikon: 'rocket-outline',
    ikonAktif: 'rocket',
    keterangan: 'Buat aplikasi atau sistem yang benar-benar baru.',
  },
  {
    nilai: 'pengembangan_fitur',
    label: 'Pengembangan Fitur',
    ikon: 'construct-outline',
    ikonAktif: 'construct',
    keterangan: 'Tambah atau ubah fitur pada aplikasi yang sudah ada.',
  },
  {
    nilai: 'perbaikan_bug',
    label: 'Perbaikan Bug',
    ikon: 'bug-outline',
    ikonAktif: 'bug',
    keterangan: 'Perbaiki kerusakan atau kesalahan pada aplikasi.',
  },
];

const TIPE_BOLEH = ['application/pdf', 'image/jpeg', 'image/png'];
const UKURAN_MAKS_LAMPIRAN = 2 * 1024 * 1024;

function tipeDariNama(nama = '') {
  const kecil = nama.toLowerCase();
  if (kecil.endsWith('.pdf')) return 'application/pdf';
  if (kecil.endsWith('.jpg') || kecil.endsWith('.jpeg')) return 'image/jpeg';
  if (kecil.endsWith('.png')) return 'image/png';
  return null;
}

function formatUkuran(ukuran) {
  if (!ukuran) return '';
  if (ukuran < 1024 * 1024) return `${Math.round(ukuran / 1024)} KB`;
  return `${(ukuran / (1024 * 1024)).toFixed(1).replace('.', ',')} MB`;
}

function Label({ ikon, children, pertama = false }) {
  return (
    <View style={[styles.labelBaris, pertama && styles.labelBarisPertama]}>
      <Ionicons name={ikon} size={14} color="#C98A00" />
      <Text style={styles.label}>{children}</Text>
    </View>
  );
}

export default function AjukanScreen({ navigation, route }) {
  const insets = useSafeAreaInsets();
  // Layar yang sama dipakai untuk tambah dan ubah: mode edit membawa id
  // permintaan (dari tombol Ubah di Detail) dan mengisi form dari API.
  const modeEdit = route?.params?.mode === 'edit' && !!route?.params?.id;
  const editId = route?.params?.id;
  const [judul, setJudul] = useState('');
  const [jenis, setJenis] = useState('aplikasi_baru');
  const [deskripsi, setDeskripsi] = useState('');
  const [target, setTarget] = useState('');
  const [lampiran, setLampiran] = useState(null);
  const [lampiranLama, setLampiranLama] = useState([]);
  const [dihapusLampiranIds, setDihapusLampiranIds] = useState([]);
  const [lampiranAkanDihapus, setLampiranAkanDihapus] = useState(null);
  const [loading, setLoading] = useState(false);
  const [memuatAwal, setMemuatAwal] = useState(modeEdit);
  const [modalSukses, setModalSukses] = useState(null);
  const [tampilPemilihTanggal, setTampilPemilihTanggal] = useState(false);

  useEffect(() => {
    if (!modeEdit) return;
    (async () => {
      try {
        const hasil = await api.detail(editId);
        const d = hasil.data;
        setJudul(d.judul || '');
        setJenis(d.jenis || 'aplikasi_baru');
        setDeskripsi(d.deskripsi || '');
        setTarget(d.target_tanggal || '');
        setLampiranLama(d.lampiran || []);
        setDihapusLampiranIds([]);
      } catch (error) {
        flashGagal('Gagal memuat data', error.detail || error.message);
      } finally {
        setMemuatAwal(false);
      }
    })();
  }, [modeEdit, editId]);

  // Tampilan untuk pengguna Indonesia: tanggal dulu, lalu bulan, tahun.
  // Nilai yang disimpan/dikirim tetap format standar YYYY-MM-DD.
  function formatTampilTanggal(iso) {
    if (!iso) return 'Pilih tanggal target';
    const d = new Date(`${iso}T00:00:00`);
    if (Number.isNaN(d.getTime())) return iso;
    const pad = (n) => String(n).padStart(2, '0');
    return `${pad(d.getDate())}-${pad(d.getMonth() + 1)}-${d.getFullYear()}`;
  }

  function pilihTanggal(event, terpilih) {
    setTampilPemilihTanggal(false);
    if (!terpilih || event?.type === 'dismissed') return;
    const pad = (n) => String(n).padStart(2, '0');
    setTarget(`${terpilih.getFullYear()}-${pad(terpilih.getMonth() + 1)}-${pad(terpilih.getDate())}`);
  }

  async function pilihLampiran() {
    try {
      const hasil = await DocumentPicker.getDocumentAsync({
        type: TIPE_BOLEH,
        multiple: false,
        // Jangan salin ke cache picker: file hasil salinannya di sebagian
        // perangkat Android tidak bisa dibaca pengunggah. Pakai URI asli
        // (content://); services/api menyalinnya sendiri sebelum unggah.
        copyToCacheDirectory: false,
      });
      if (hasil.canceled) return;
      const berkas = hasil.assets?.[0];
      if (!berkas) return;

      const tipe = berkas.mimeType || tipeDariNama(berkas.name);
      if (!TIPE_BOLEH.includes(tipe)) {
        flashGagal('Lampiran tidak didukung', 'Gunakan berkas PDF, JPG, atau PNG.');
        return;
      }
      if (berkas.size && berkas.size > UKURAN_MAKS_LAMPIRAN) {
        flashGagal('Lampiran terlalu besar', 'Ukuran maksimal lampiran adalah 2 MB.');
        return;
      }
      setLampiran({ ...berkas, mimeType: tipe });
    } catch (error) {
      flashGagal('Gagal membuka berkas', 'Pemilih berkas tidak dapat dibuka. Silakan coba lagi.');
    }
  }

  async function kirim() {
    if (!judul.trim() || deskripsi.trim().length < 10 || !/^\d{4}-\d{2}-\d{2}$/.test(target)) {
      flashPeringatan('Judul, deskripsi minimal 10 karakter, dan target tanggal wajib diisi dengan benar.');
      return;
    }
    setLoading(true);
    try {
      const dataKirim = {
        judul: judul.trim(),
        jenis,
        deskripsi: deskripsi.trim(),
        target_tanggal: target,
      };

      if (modeEdit) {
        await api.ubah(editId, dataKirim, lampiran, dihapusLampiranIds);
        setModalSukses({ mode: 'edit', id: editId, pesan: 'Permintaan berhasil diperbarui.' });
        return;
      }

      const hasil = await api.buat(dataKirim, lampiran);
      setModalSukses({
        mode: 'buat',
        id: hasil.data.id,
        pesan: `Permintaan berhasil diajukan dengan nomor ${hasil.data.nomor}.`,
      });
    } catch (error) {
      flashGagal('Gagal', error.detail || error.message);
    } finally {
      setLoading(false);
    }
  }

  function konfirmasiHapusLampiranLama() {
    const item = lampiranAkanDihapus;
    if (!item) return;
    setLampiranLama((prev) => prev.filter((l) => l.id !== item.id));
    setDihapusLampiranIds((prev) => (prev.includes(item.id) ? prev : [...prev, item.id]));
    setLampiranAkanDihapus(null);
  }

  function bersihForm() {
    setJudul('');
    setDeskripsi('');
    setTarget('');
    setLampiran(null);
  }

  function tutupModalSukses() {
    const mode = modalSukses?.mode;
    setModalSukses(null);
    if (mode === 'edit') {
      navigation.goBack();
    } else {
      bersihForm();
    }
  }

  function lihatDetailModal() {
    const data = modalSukses;
    if (!data) return;
    setModalSukses(null);
    if (data.mode === 'edit') {
      navigation.goBack();
    } else {
      bersihForm();
      navigation.navigate('Detail', { id: data.id });
    }
  }

  return (
    <KeyboardAvoidingView style={styles.layar} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
      <View style={[styles.header, { paddingTop: insets.top }]}>
        {modeEdit && (
          <TouchableOpacity
            style={styles.tombolKembali}
            onPress={() => navigation.goBack()}
            accessibilityRole="button"
            accessibilityLabel="Kembali ke detail"
          >
            <Ionicons name="arrow-back" size={18} color="#FFFFFF" />
            <Text style={styles.teksTombolKembali}>Kembali</Text>
          </TouchableOpacity>
        )}
        <Text style={styles.judulHeader}>{modeEdit ? 'Ubah Permintaan' : 'Ajukan Baru'}</Text>
        <Text style={styles.subHeader}>
          {modeEdit
            ? 'Perubahan hanya dapat dilakukan saat status masih Diajukan.'
            : 'Permintaan tersimpan dengan status Diajukan dan nomor otomatis.'}
        </Text>
      </View>

      <ScrollView
        contentContainerStyle={styles.isi}
        keyboardShouldPersistTaps="handled"
        automaticallyAdjustKeyboardInsets={true}
      >
        {memuatAwal && <SkeletonFormulir />}
        <View style={[styles.kartu, memuatAwal && styles.sembunyi]}>
          <Label ikon="create-outline" pertama>Judul permintaan *</Label>
          <TextInput style={styles.input} value={judul} onChangeText={setJudul} placeholder="Judul permintaan" />

          <Label ikon="grid-outline">Jenis permintaan *</Label>
          {OPSI_JENIS.map((opsi) => {
            const terpilih = jenis === opsi.nilai;
            return (
              <TouchableOpacity
                key={opsi.nilai}
                style={[styles.opsi, terpilih && styles.opsiAktif]}
                onPress={() => setJenis(opsi.nilai)}
                accessibilityRole="button"
                accessibilityState={{ selected: terpilih }}
              >
                <View style={[styles.opsiIkon, terpilih && styles.opsiIkonAktif]}>
                  <Ionicons name={terpilih ? opsi.ikonAktif : opsi.ikon} size={20} color="#173A34" />
                </View>
                <View style={styles.opsiTeks}>
                  <Text style={styles.opsiLabel}>{opsi.label}</Text>
                  <Text style={styles.opsiKeterangan}>{opsi.keterangan}</Text>
                </View>
                <Ionicons
                  name={terpilih ? 'checkmark-circle' : 'ellipse-outline'}
                  size={22}
                  color={terpilih ? '#C98A00' : '#C8CFCA'}
                />
              </TouchableOpacity>
            );
          })}

          <Label ikon="calendar-outline">Target waktu *</Label>
          <TouchableOpacity
            style={[styles.input, styles.kotakTanggal]}
            onPress={() => setTampilPemilihTanggal(true)}
            accessibilityRole="button"
            accessibilityLabel="Pilih tanggal target"
          >
            <Ionicons name="calendar-outline" size={18} color="#173A34" />
            <Text style={[styles.teksTanggal, !target && styles.teksTanggalKosong]}>
              {formatTampilTanggal(target)}
            </Text>
          </TouchableOpacity>
          <Text style={styles.petunjuk}>Ketuk untuk memilih tanggal (tampil tanggal-bulan-tahun).</Text>
          {tampilPemilihTanggal && (
            <DateTimePicker
              value={target ? new Date(`${target}T00:00:00`) : new Date()}
              mode="date"
              display="default"
              minimumDate={new Date()}
              onChange={pilihTanggal}
            />
          )}

          <Label ikon="chatbox-ellipses-outline">Deskripsi kebutuhan *</Label>
          <TextInput
            style={[styles.input, styles.textarea]}
            value={deskripsi}
            onChangeText={setDeskripsi}
            placeholder="Jelaskan kebutuhan pengguna dan hasil yang diharapkan..."
            multiline
            numberOfLines={5}
            textAlignVertical="top"
          />
          <Text style={styles.petunjuk}>Minimal 10 karakter.</Text>

          <Label ikon="attach-outline">Lampiran pendukung (opsional)</Label>

          {modeEdit && lampiranLama.length > 0 && (
            <View style={styles.grupLampiranLama}>
              <Text style={styles.petunjuk}>Lampiran yang sudah tersimpan — ketuk tempat sampah untuk menghapusnya saat disimpan.</Text>
              {lampiranLama.map((item) => (
                <View key={item.id} style={styles.berkasChip}>
                  <View style={styles.berkasIkon}>
                    <Ionicons name="document-outline" size={20} color="#173A34" />
                  </View>
                  <View style={styles.opsiTeks}>
                    <Text style={styles.berkasNama} numberOfLines={1}>{item.nama_file}</Text>
                    <Text style={styles.berkasUkuran}>{formatUkuran(item.ukuran)}</Text>
                  </View>
                  <TouchableOpacity
                    onPress={() => setLampiranAkanDihapus(item)}
                    accessibilityRole="button"
                    accessibilityLabel={`Hapus lampiran ${item.nama_file}`}
                    style={styles.tombolHapusBerkas}
                  >
                    <Ionicons name="trash-outline" size={20} color="#B23A3A" />
                  </TouchableOpacity>
                </View>
              ))}
            </View>
          )}

          {lampiran ? (
            <View style={styles.berkasChip}>
              <View style={styles.berkasIkon}>
                <Ionicons name="document-outline" size={20} color="#173A34" />
              </View>
              <View style={styles.opsiTeks}>
                <Text style={styles.berkasNama} numberOfLines={1}>{lampiran.name}</Text>
                <Text style={styles.berkasUkuran}>{formatUkuran(lampiran.size)}</Text>
              </View>
              <TouchableOpacity
                onPress={() => setLampiran(null)}
                accessibilityRole="button"
                accessibilityLabel="Hapus lampiran"
                style={styles.tombolHapusBerkas}
              >
                <Ionicons name="close-circle" size={22} color="#B23A3A" />
              </TouchableOpacity>
            </View>
          ) : (
            <TouchableOpacity style={styles.kotakUnggah} onPress={pilihLampiran} accessibilityRole="button">
              <Ionicons name="cloud-upload-outline" size={26} color="#C98A00" />
              <Text style={styles.teksUnggahJudul}>Tambah lampiran</Text>
              <Text style={styles.teksUnggahKet}>PDF, JPG, atau PNG · maksimal 2 MB</Text>
            </TouchableOpacity>
          )}

          <TouchableOpacity style={styles.tombol} onPress={kirim} disabled={loading}>
            {loading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <View style={styles.teksTombolBaris}>
                <Ionicons name={modeEdit ? 'save-outline' : 'send'} size={16} color="#FFFFFF" />
                <Text style={styles.teksTombol}>{modeEdit ? 'Simpan perubahan' : 'Kirim permintaan'}</Text>
              </View>
            )}
          </TouchableOpacity>
        </View>
      </ScrollView>

      <ModalKonfirmasi
        visible={!!modalSukses}
        onBatal={tutupModalSukses}
        onYa={lihatDetailModal}
        judul="Berhasil"
        sub="Permintaan tersimpan."
        isi={modalSukses?.pesan}
        ikon="checkmark-circle-outline"
        labelBatal="Tutup"
        labelYa="Lihat detail"
        warnaYa="#173A34"
        warnaIkon="#2F5D3C"
        latarIkon="#D2EAD9"
      />

      <ModalKonfirmasi
        visible={!!lampiranAkanDihapus}
        onBatal={() => setLampiranAkanDihapus(null)}
        onYa={konfirmasiHapusLampiranLama}
        judul="Hapus lampiran?"
        sub={lampiranAkanDihapus?.nama_file}
        isi="Lampiran ini akan dihapus dari permintaan saat Anda menyimpan perubahan. Tindakan ini tidak dapat dibatalkan setelah disimpan."
        ikon="trash-outline"
        labelYa="Ya, hapus"
      />
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  layar: { flex: 1, backgroundColor: '#F7F4EC' },
  header: { backgroundColor: '#173A34', paddingHorizontal: 20, paddingBottom: 18 },
  judulHeader: { color: '#FFFFFF', fontSize: 24, fontWeight: '800' },
  subHeader: { color: '#B9C8C2', fontSize: 12, marginTop: 4, lineHeight: 17 },
  tombolKembali: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(255,255,255,0.12)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.22)',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 999,
    marginBottom: 12,
  },
  teksTombolKembali: { color: '#FFFFFF', fontSize: 13, fontWeight: '700' },
  sembunyi: { display: 'none' },
  isi: { padding: 16, paddingBottom: 36 },
  kartu: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1.5,
    borderColor: '#173A34',
    borderRadius: 14,
    padding: 18,
  },
  labelBaris: { flexDirection: 'row', alignItems: 'center', gap: 7, marginTop: 18, marginBottom: 7 },
  labelBarisPertama: { marginTop: 0 },
  label: { fontSize: 11, fontWeight: '700', color: '#33433E', textTransform: 'uppercase', letterSpacing: 0.5 },
  input: { backgroundColor: '#fff', borderWidth: 1.5, borderColor: '#173A34', borderRadius: 10, padding: 12, fontSize: 14 },
  textarea: { minHeight: 110 },
  petunjuk: { color: '#5F6D68', fontSize: 11.5, marginTop: 5 },
  kotakTanggal: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  teksTanggal: { color: '#1E2A26', fontSize: 14 },
  teksTanggalKosong: { color: '#8A978F' },
  opsi: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderWidth: 1.5,
    borderColor: '#E3DDCC',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 12,
    marginBottom: 10,
  },
  opsiAktif: { borderColor: '#E9A200', backgroundColor: '#FBF3DC' },
  opsiIkon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#EEF3F1',
    alignItems: 'center',
    justifyContent: 'center',
  },
  opsiIkonAktif: { backgroundColor: '#F8EBC8' },
  opsiTeks: { flex: 1 },
  opsiLabel: { color: '#173A34', fontSize: 14, fontWeight: '700' },
  opsiKeterangan: { color: '#5F6D68', fontSize: 11.5, lineHeight: 16, marginTop: 2 },
  kotakUnggah: {
    borderWidth: 1.5,
    borderColor: '#CFC7AF',
    backgroundColor: '#FCFAF4',
    borderRadius: 12,
    paddingVertical: 16,
    paddingHorizontal: 14,
    alignItems: 'center',
    gap: 5,
  },
  teksUnggahJudul: { color: '#173A34', fontSize: 13.5, fontWeight: '700' },
  teksUnggahKet: { color: '#5F6D68', fontSize: 11.5 },
  grupLampiranLama: { gap: 10, marginBottom: 14 },
  berkasChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderWidth: 1.5,
    borderColor: '#173A34',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 12,
  },
  berkasIkon: {
    width: 38,
    height: 38,
    borderRadius: 10,
    backgroundColor: '#E8F3EC',
    alignItems: 'center',
    justifyContent: 'center',
  },
  berkasNama: { color: '#173A34', fontSize: 13, fontWeight: '700' },
  berkasUkuran: { color: '#5F6D68', fontSize: 11, marginTop: 2 },
  tombolHapusBerkas: { padding: 4 },
  tombol: { backgroundColor: '#E9A200', borderRadius: 12, paddingVertical: 14, alignItems: 'center', marginTop: 22 },
  teksTombolBaris: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  teksTombol: { color: '#fff', fontWeight: '700', fontSize: 15 },
});
