import React, { useCallback, useEffect, useState } from 'react';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import {
  ActivityIndicator,
  Image,
  KeyboardAvoidingView,
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import StatusBadge from '../components/StatusBadge';
import ModalKonfirmasi from '../components/ModalKonfirmasi';
import { SkeletonDetail } from '../components/Skeleton';
import * as WebBrowser from 'expo-web-browser';
import * as Sharing from 'expo-sharing';
import { cacheDirectory, downloadAsync } from 'expo-file-system/legacy';
import ProgressLine from '../components/ProgressLine';
import { useFocusEffect } from '@react-navigation/native';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { flashBerhasil, flashGagal, flashPeringatan } from '../utils/flash';
import { formatTanggal, LABEL } from '../utils/status';

// Cerminan aturan perpindahan status di backend (PermintaanService):
// status asal yang sah dan peran yang boleh untuk setiap status tujuan.
const TRANSISI_DARI = {
  diverifikasi: 'diajukan',
  ditolak: 'diajukan',
  disetujui: 'diverifikasi',
  dikerjakan: 'disetujui',
  selesai: 'dikerjakan',
};
const PERAN_TRANSISI = {
  diverifikasi: 'admin',
  ditolak: 'admin',
  disetujui: 'admin',
  dikerjakan: 'developer',
  selesai: 'developer',
};
const OPSI_PRIORITAS = [
  { nilai: 'rendah', label: 'Rendah' },
  { nilai: 'sedang', label: 'Sedang' },
  { nilai: 'tinggi', label: 'Tinggi' },
];

export default function DetailScreen({ route, navigation }) {
  const insets = useSafeAreaInsets();
  const id = route.params.id;
  const [data, setData] = useState(null);
  const [galat, setGalat] = useState('');
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();
  const [aksiLoading, setAksiLoading] = useState(false);
  const [alasanPenolakan, setAlasanPenolakan] = useState('');
  const [catatanProgres, setCatatanProgres] = useState('');
  const [catatanPenyelesaian, setCatatanPenyelesaian] = useState('');
  const [prioritas, setPrioritas] = useState('sedang');
  const [developerTerpilih, setDeveloperTerpilih] = useState(null);
  const [daftarDeveloper, setDaftarDeveloper] = useState([]);
  const [tampilKonfirmasiHapus, setTampilKonfirmasiHapus] = useState(false);
  const [mengunduhId, setMengunduhId] = useState(null);
  const [pratinjauLampiran, setPratinjauLampiran] = useState(null);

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

  // Muat ulang setiap kembali ke layar ini (mis. setelah selesai mengedit),
  // agar perubahan isi/status langsung terlihat tanpa membuka ulang.
  useFocusEffect(
    useCallback(() => {
      muat();
    }, [muat]),
  );

  // Daftar developer hanya dimuat untuk admin saat akan menyetujui.
  useEffect(() => {
    if (user?.peran !== 'admin' || data?.status !== 'diverifikasi') return;
    api.developer()
      .then((hasil) => setDaftarDeveloper(hasil.data || []))
      .catch((error) => flashGagal('Gagal memuat developer', error.detail || error.message));
  }, [user?.peran, data?.status]);

  // Koreksi isi hanya untuk operator pemilik selama masih Diajukan.
  const bolehKoreksi =
    user?.peran === 'operator' &&
    data?.status === 'diajukan' &&
    Number(data?.pemohon_id) === Number(user?.id);

  // Eksekusi hapus setelah dikonfirmasi lewat modal bertema
  // (ModalKonfirmasi), bukan Alert bawaan sistem.
  async function eksekusiHapus() {
    setTampilKonfirmasiHapus(false);
    try {
      await api.hapus(id);
      flashBerhasil('Permintaan berhasil dihapus.');
      navigation.goBack();
    } catch (error) {
      flashGagal('Gagal menghapus', error.detail || error.message);
    }
  }

  function formatUkuranLampiran(ukuran) {
    if (!ukuran) return '';
    if (ukuran < 1024 * 1024) return `${Math.round(ukuran / 1024)} KB`;
    return `${(ukuran / (1024 * 1024)).toFixed(1).replace('.', ',')} MB`;
  }

  // Gambar dibuka sebagai pratinjau in-app; PDF tetap lewat browser.
  function bukaLampiran(lampiran) {
    if (lampiran.tipe?.startsWith('image/')) {
      setPratinjauLampiran(lampiran);
    } else {
      lihatLampiran(lampiran);
    }
  }

  async function lihatLampiran(lampiran) {
    try {
      await WebBrowser.openBrowserAsync(lampiran.url);
    } catch (error) {
      flashGagal('Gagal membuka lampiran', error.message);
    }
  }

  async function unduhLampiran(lampiran) {
    if (mengunduhId) return;
    setMengunduhId(lampiran.id);
    try {
      const namaAman = String(lampiran.nama_file || 'lampiran').replace(/[^\w.\-]+/g, '_');
      const tujuan = `${cacheDirectory}${namaAman}`;
      const hasil = await downloadAsync(lampiran.url, tujuan);
      if (hasil.status < 200 || hasil.status >= 300) {
        throw new Error(`Server merespons status ${hasil.status}.`);
      }
      flashBerhasil('Lampiran berhasil diunduh.');
      if (await Sharing.isAvailableAsync()) {
        await Sharing.shareAsync(tujuan, {
          mimeType: lampiran.tipe || undefined,
          dialogTitle: lampiran.nama_file,
        });
      }
    } catch (error) {
      flashGagal('Gagal mengunduh lampiran', error.message);
    } finally {
      setMengunduhId(null);
    }
  }

  function transisiBoleh(ke) {
    if (!data || !user) return false;
    if (data.status !== TRANSISI_DARI[ke]) return false;
    if (user.peran !== PERAN_TRANSISI[ke]) return false;
    if (PERAN_TRANSISI[ke] === 'developer') {
      return Number(data.developer_id) === Number(user.id);
    }
    return true;
  }

  async function kirimStatus(ke, payload = {}) {
    if (aksiLoading) return;
    setAksiLoading(true);
    try {
      await api.ubahStatus(id, { status: ke, ...payload });
      flashBerhasil(`Status berhasil diubah menjadi ${LABEL[ke]}.`);
      setAlasanPenolakan('');
      setCatatanProgres('');
      setCatatanPenyelesaian('');
      await muat();
    } catch (error) {
      flashGagal('Gagal mengubah status', error.detail || error.message);
    } finally {
      setAksiLoading(false);
    }
  }

  function kirimTolak() {
    if (alasanPenolakan.trim().length < 5) {
      flashPeringatan('Alasan penolakan wajib diisi minimal 5 karakter.');
      return;
    }
    kirimStatus('ditolak', { alasan_penolakan: alasanPenolakan.trim() });
  }

  function kirimSetujui() {
    if (!developerTerpilih) {
      flashPeringatan('Pilih developer terlebih dahulu sebelum menyetujui.');
      return;
    }
    kirimStatus('disetujui', { prioritas, developer_id: developerTerpilih });
  }

  function kirimSelesai() {
    if (catatanPenyelesaian.trim().length < 5) {
      flashPeringatan('Catatan penyelesaian wajib diisi minimal 5 karakter.');
      return;
    }
    kirimStatus('selesai', { catatan_penyelesaian: catatanPenyelesaian.trim() });
  }

  return (
    <KeyboardAvoidingView style={styles.layar} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
      <View style={[styles.header, { paddingTop: insets.top }]}>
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
        <ScrollView contentContainerStyle={styles.isi}>
          <SkeletonDetail />
        </ScrollView>
      ) : galat ? (
        <View style={styles.tengah}>
          <Text style={styles.galat}>{galat}</Text>
          <TouchableOpacity style={styles.coba} onPress={muat}>
            <Text style={styles.teksCoba}>Coba lagi</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <ScrollView
          contentContainerStyle={styles.isi}
          keyboardShouldPersistTaps="handled"
          automaticallyAdjustKeyboardInsets={true}
        >
          <Text style={styles.meta}>{data.nomor} · {String(data.perangkat_daerah || '-').toUpperCase()}</Text>
          <View style={styles.judulBaris}>
            <Text style={styles.judul}>{data.judul}</Text>
            <StatusBadge status={data.status} />
          </View>

          {bolehKoreksi && (
            <View style={styles.barisKoreksi}>
              <TouchableOpacity
                style={styles.tombolUbah}
                onPress={() => navigation.navigate('Ubah', { mode: 'edit', id })}
                accessibilityRole="button"
                accessibilityLabel="Ubah permintaan"
              >
                <Ionicons name="create-outline" size={16} color="#173A34" />
                <Text style={styles.teksTombolUbah}>Ubah</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.tombolHapus}
                onPress={() => setTampilKonfirmasiHapus(true)}
                accessibilityRole="button"
                accessibilityLabel="Hapus permintaan"
              >
                <Ionicons name="trash-outline" size={16} color="#B23A3A" />
                <Text style={styles.teksTombolHapus}>Hapus</Text>
              </TouchableOpacity>
            </View>
          )}

          <View style={styles.kartu}>
            <Text style={styles.label}>Posisi saat ini</Text>
            <ProgressLine status={data.status} />
            <View style={styles.langkah}>
              {['Diajukan', 'Diverifikasi', 'Disetujui', 'Dikerjakan', 'Selesai'].map((label, i) => (
                <Text
                  key={label}
                  style={[
                    styles.teksLangkah,
                    i === 0 && styles.langkahKiri,
                    i === 4 && styles.langkahKanan,
                    i > 0 && i < 4 && styles.langkahTengah,
                  ]}
                  numberOfLines={1}
                  adjustsFontSizeToFit
                  minimumFontScale={0.75}
                >
                  {label}
                </Text>
              ))}
            </View>
          </View>

          <View style={styles.kartu}>
            <Text style={styles.judulKartu}>Kebutuhan</Text>
            <Baris label="Jenis" value={LABEL[data.jenis] || data.jenis} />
            <Baris label="Target" value={formatTanggal(data.target_tanggal)} />
            <Baris label="Pemohon" value={data.pemohon || '-'} />
            <Baris label="Prioritas" value={data.prioritas ? LABEL[data.prioritas] : 'Belum ditetapkan'} />
            <Baris label="Developer" value={data.developer || 'Belum ditugaskan'} />
            {data.lampiran?.length ? (
              <View style={styles.grupLampiran}>
                <Text style={styles.label}>Lampiran</Text>
                {data.lampiran.map((lampiran) => (
                  <View key={lampiran.id} style={styles.lampiranBaris}>
                    <View style={styles.lampiranIkon}>
                      <Ionicons
                        name={lampiran.tipe?.startsWith('image/') ? 'image-outline' : 'document-outline'}
                        size={19}
                        color="#173A34"
                      />
                    </View>
                    <View style={styles.lampiranTeks}>
                      <Text style={styles.lampiranNama} numberOfLines={1}>{lampiran.nama_file}</Text>
                      <Text style={styles.lampiranMeta}>
                        {formatUkuranLampiran(lampiran.ukuran) || lampiran.tipe || ''}
                      </Text>
                    </View>
                    <TouchableOpacity
                      style={styles.tombolIkon}
                      onPress={() => bukaLampiran(lampiran)}
                      accessibilityRole="button"
                      accessibilityLabel={`Lihat lampiran ${lampiran.nama_file}`}
                    >
                      <Ionicons name="eye-outline" size={18} color="#173A34" />
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={[styles.tombolIkon, styles.tombolUnduh]}
                      disabled={mengunduhId === lampiran.id}
                      onPress={() => unduhLampiran(lampiran)}
                      accessibilityRole="button"
                      accessibilityLabel={`Unduh lampiran ${lampiran.nama_file}`}
                    >
                      {mengunduhId === lampiran.id ? (
                        <ActivityIndicator size="small" color="#FFFFFF" />
                      ) : (
                        <Ionicons name="download-outline" size={18} color="#FFFFFF" />
                      )}
                    </TouchableOpacity>
                  </View>
                ))}
              </View>
            ) : (
              <Baris label="Lampiran" value="Tidak ada" />
            )}
            <Text style={styles.deskripsi}>{data.deskripsi}</Text>
          </View>

          {(transisiBoleh('diverifikasi') || transisiBoleh('ditolak') || transisiBoleh('disetujui') || transisiBoleh('dikerjakan') || transisiBoleh('selesai')) && (
            <View style={styles.kartuAksi}>
              <View style={styles.kepalaAksi}>
                <Ionicons name="options-outline" size={16} color="#E9A200" />
                <Text style={styles.labelAksi}>{`Tindakan ${user.peran}`}</Text>
              </View>

              {transisiBoleh('diverifikasi') && (
                <TouchableOpacity
                  style={[styles.tombolAksi, aksiLoading && styles.tombolNonaktif]}
                  disabled={aksiLoading}
                  onPress={() => kirimStatus('diverifikasi')}
                >
                  <Ionicons name="checkmark-circle-outline" size={18} color="#FFFFFF" />
                  <Text style={styles.teksTombolAksi}>Verifikasi permintaan</Text>
                </TouchableOpacity>
              )}

              {transisiBoleh('ditolak') && (
                <>
                  {transisiBoleh('diverifikasi') && <View style={styles.pemisahAksi} />}
                  <Text style={styles.labelAksiForm}>Alasan penolakan *</Text>
                  <TextInput
                    style={styles.inputAksi}
                    value={alasanPenolakan}
                    onChangeText={setAlasanPenolakan}
                    placeholder="Tulis alasan penolakan..."
                    multiline
                    numberOfLines={3}
                    textAlignVertical="top"
                  />
                  <TouchableOpacity
                    style={[styles.tombolAksi, styles.tombolTolak, aksiLoading && styles.tombolNonaktif]}
                    disabled={aksiLoading}
                    onPress={kirimTolak}
                  >
                    <Ionicons name="close-circle-outline" size={18} color="#F3B4B4" />
                    <Text style={styles.teksTombolTolak}>Tolak permintaan</Text>
                  </TouchableOpacity>
                </>
              )}

              {transisiBoleh('disetujui') && (
                <>
                  <Text style={styles.labelAksiForm}>Prioritas *</Text>
                  <View style={styles.pilihanPrioritas}>
                    {OPSI_PRIORITAS.map((p) => (
                      <TouchableOpacity
                        key={p.nilai}
                        style={[styles.chipPrioritas, prioritas === p.nilai && styles.chipPrioritasAktif]}
                        onPress={() => setPrioritas(p.nilai)}
                        accessibilityRole="button"
                        accessibilityState={{ selected: prioritas === p.nilai }}
                      >
                        <Text style={[styles.teksChipPrioritas, prioritas === p.nilai && styles.teksChipPrioritasAktif]}>
                          {p.label}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>

                  <Text style={styles.labelAksiForm}>Developer *</Text>
                  {daftarDeveloper.length === 0 ? (
                    <Text style={styles.petunjukAksi}>Memuat daftar developer...</Text>
                  ) : (
                    daftarDeveloper.map((dev) => (
                      <TouchableOpacity
                        key={dev.id}
                        style={[styles.opsiDeveloper, developerTerpilih === dev.id && styles.opsiDeveloperAktif]}
                        onPress={() => setDeveloperTerpilih(dev.id)}
                        accessibilityRole="button"
                        accessibilityState={{ selected: developerTerpilih === dev.id }}
                      >
                        <Ionicons
                          name={developerTerpilih === dev.id ? 'checkmark-circle' : 'ellipse-outline'}
                          size={20}
                          color={developerTerpilih === dev.id ? '#E9A200' : '#8FA39A'}
                        />
                        <View style={styles.flex1}>
                          <Text style={styles.namaDeveloper}>{dev.nama}</Text>
                          <Text style={styles.usernameDeveloper}>{dev.username}</Text>
                        </View>
                      </TouchableOpacity>
                    ))
                  )}

                  <TouchableOpacity
                    style={[styles.tombolAksi, aksiLoading && styles.tombolNonaktif]}
                    disabled={aksiLoading}
                    onPress={kirimSetujui}
                  >
                    <Ionicons name="checkmark-circle-outline" size={18} color="#FFFFFF" />
                    <Text style={styles.teksTombolAksi}>Setujui permintaan</Text>
                  </TouchableOpacity>
                </>
              )}

              {transisiBoleh('dikerjakan') && (
                <>
                  <Text style={styles.labelAksiForm}>Catatan progres (opsional)</Text>
                  <TextInput
                    style={styles.inputAksi}
                    value={catatanProgres}
                    onChangeText={setCatatanProgres}
                    placeholder="Catatan progres pekerjaan..."
                    multiline
                    numberOfLines={3}
                    textAlignVertical="top"
                  />
                  <TouchableOpacity
                    style={[styles.tombolAksi, aksiLoading && styles.tombolNonaktif]}
                    disabled={aksiLoading}
                    onPress={() => kirimStatus('dikerjakan', { catatan_progres: catatanProgres.trim() || undefined })}
                  >
                    <Ionicons name="play-outline" size={18} color="#FFFFFF" />
                    <Text style={styles.teksTombolAksi}>Mulai kerjakan</Text>
                  </TouchableOpacity>
                </>
              )}

              {transisiBoleh('selesai') && (
                <>
                  <Text style={styles.labelAksiForm}>Catatan penyelesaian *</Text>
                  <TextInput
                    style={styles.inputAksi}
                    value={catatanPenyelesaian}
                    onChangeText={setCatatanPenyelesaian}
                    placeholder="Catatan penyerahan hasil pekerjaan..."
                    multiline
                    numberOfLines={3}
                    textAlignVertical="top"
                  />
                  <TouchableOpacity
                    style={[styles.tombolAksi, aksiLoading && styles.tombolNonaktif]}
                    disabled={aksiLoading}
                    onPress={kirimSelesai}
                  >
                    <Ionicons name="flag-outline" size={18} color="#FFFFFF" />
                    <Text style={styles.teksTombolAksi}>Tandai selesai</Text>
                  </TouchableOpacity>
                </>
              )}
            </View>
          )}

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

      <ModalKonfirmasi
        visible={tampilKonfirmasiHapus}
        onBatal={() => setTampilKonfirmasiHapus(false)}
        onYa={eksekusiHapus}
        judul="Hapus permintaan?"
        sub="Tindakan ini tidak dapat dibatalkan."
        isi="Permintaan yang dihapus tidak dapat dikembalikan. Pastikan permintaan ini memang sudah tidak diperlukan."
        ikon="trash-outline"
        labelYa="Ya, hapus"
      />

      {/* Pratinjau gambar in-app; PDF tetap dibuka lewat browser (tombol mata). */}
      <Modal
        visible={!!pratinjauLampiran}
        transparent
        animationType="fade"
        onRequestClose={() => setPratinjauLampiran(null)}
      >
        <View style={styles.latarPratinjau}>
          <View style={styles.kartuPratinjau}>
            <View style={styles.kepalaPratinjau}>
              <Text style={styles.judulPratinjau} numberOfLines={1}>
                {pratinjauLampiran?.nama_file}
              </Text>
              <TouchableOpacity
                onPress={() => setPratinjauLampiran(null)}
                accessibilityRole="button"
                accessibilityLabel="Tutup pratinjau"
                style={styles.tombolTutupPratinjau}
              >
                <Ionicons name="close" size={20} color="#173A34" />
              </TouchableOpacity>
            </View>
            {pratinjauLampiran && (
              <Image
                source={{ uri: pratinjauLampiran.url }}
                style={styles.gambarPratinjau}
                resizeMode="contain"
                accessibilityLabel={`Pratinjau ${pratinjauLampiran.nama_file}`}
              />
            )}
            <View style={styles.barisTombolPratinjau}>
              <TouchableOpacity
                style={[styles.tombolPratinjau, styles.tombolPratinjauTutup]}
                onPress={() => setPratinjauLampiran(null)}
                accessibilityRole="button"
                accessibilityLabel="Tutup pratinjau"
              >
                <Text style={styles.teksTombolPratinjauTutup}>Tutup</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.tombolPratinjau, styles.tombolPratinjauUnduh]}
                disabled={!pratinjauLampiran || mengunduhId === pratinjauLampiran?.id}
                onPress={() => {
                  const lampiran = pratinjauLampiran;
                  setPratinjauLampiran(null);
                  if (lampiran) unduhLampiran(lampiran);
                }}
                accessibilityRole="button"
                accessibilityLabel="Unduh lampiran"
              >
                <Ionicons name="download-outline" size={16} color="#FFFFFF" />
                <Text style={styles.teksTombolPratinjauUnduh}>Unduh</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </KeyboardAvoidingView>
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
  langkah: { flexDirection: 'row', marginTop: 7 },
  // Tiap label menempati kolom selebar segmennya (flex:1) agar tidak
  // pernah melebar keluar kartu pada layar sempit/font sistem besar.
  teksLangkah: { flex: 1, fontSize: 10, fontWeight: '600', color: '#33433E' },
  langkahKiri: { textAlign: 'left' },
  langkahTengah: { textAlign: 'center' },
  langkahKanan: { textAlign: 'right' },
  judulKartu: { fontSize: 17, fontWeight: '800', color: '#173A34', marginBottom: 14 },
  baris: { flexDirection: 'row', marginBottom: 9 },
  barisLabel: { width: 92, color: '#5F6D68', fontSize: 12 },
  barisNilai: { flex: 1, color: '#1E2A26', fontSize: 12, fontWeight: '600' },
  deskripsi: { marginTop: 12, fontSize: 13, lineHeight: 20, color: '#1E2A26' },
  grupLampiran: { marginTop: 2 },
  lampiranBaris: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: '#EEF3F1',
    borderRadius: 12,
    padding: 10,
    marginTop: 8,
  },
  lampiranIkon: {
    width: 38,
    height: 38,
    borderRadius: 10,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  lampiranTeks: { flex: 1 },
  lampiranNama: { color: '#1E2A26', fontSize: 12.5, fontWeight: '700' },
  lampiranMeta: { color: '#5F6D68', fontSize: 11, marginTop: 2 },
  tombolIkon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    borderWidth: 1.5,
    borderColor: '#173A34',
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  tombolUnduh: { backgroundColor: '#E9A200', borderColor: '#E9A200' },
  latarPratinjau: {
    flex: 1,
    backgroundColor: 'rgba(26, 42, 38, 0.55)',
    justifyContent: 'center',
    paddingHorizontal: 20,
  },
  kartuPratinjau: {
    backgroundColor: '#FFFEFB',
    borderWidth: 1.5,
    borderColor: '#173A34',
    borderRadius: 16,
    padding: 16,
  },
  kepalaPratinjau: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 10 },
  judulPratinjau: { flex: 1, color: '#173A34', fontSize: 14, fontWeight: '700' },
  tombolTutupPratinjau: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#EEF3F1',
    alignItems: 'center',
    justifyContent: 'center',
  },
  gambarPratinjau: { width: '100%', height: 320, borderRadius: 10, backgroundColor: '#EEF3F1' },
  barisTombolPratinjau: { flexDirection: 'row', gap: 10, marginTop: 14 },
  tombolPratinjau: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
    borderRadius: 12,
    paddingVertical: 12,
  },
  tombolPratinjauTutup: { backgroundColor: '#FFFFFF', borderWidth: 1.5, borderColor: '#173A34' },
  teksTombolPratinjauTutup: { color: '#173A34', fontWeight: '700', fontSize: 13.5 },
  tombolPratinjauUnduh: { backgroundColor: '#E9A200' },
  teksTombolPratinjauUnduh: { color: '#FFFFFF', fontWeight: '700', fontSize: 13.5 },
  kartuAksi: { backgroundColor: '#173A34', borderRadius: 14, padding: 16, marginTop: 16 },
  kepalaAksi: { flexDirection: 'row', alignItems: 'center', gap: 7, marginBottom: 12 },
  labelAksi: { color: '#E9A200', fontSize: 11, fontWeight: '800', textTransform: 'uppercase', letterSpacing: 0.6 },
  labelAksiForm: { color: '#CFE0D8', fontSize: 11, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 0.5, marginTop: 14, marginBottom: 7 },
  inputAksi: { backgroundColor: '#FFFFFF', borderRadius: 10, padding: 12, fontSize: 13.5, color: '#1E2A26', minHeight: 48 },
  tombolAksi: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#E9A200',
    borderRadius: 12,
    paddingVertical: 13,
    marginTop: 14,
  },
  tombolTolak: { backgroundColor: 'transparent', borderWidth: 1.5, borderColor: '#F0A3A3' },
  tombolNonaktif: { opacity: 0.55 },
  teksTombolAksi: { color: '#FFFFFF', fontWeight: '700', fontSize: 14 },
  teksTombolTolak: { color: '#F3B4B4', fontWeight: '700', fontSize: 14 },
  pemisahAksi: { height: 1, backgroundColor: 'rgba(255,255,255,0.15)', marginVertical: 14 },
  pilihanPrioritas: { flexDirection: 'row', gap: 8 },
  chipPrioritas: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 9,
    borderRadius: 999,
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.35)',
  },
  chipPrioritasAktif: { backgroundColor: '#E9A200', borderColor: '#E9A200' },
  teksChipPrioritas: { color: '#CFE0D8', fontWeight: '700', fontSize: 12.5 },
  teksChipPrioritasAktif: { color: '#173A34' },
  opsiDeveloper: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.18)',
    borderRadius: 12,
    padding: 12,
    marginBottom: 8,
  },
  opsiDeveloperAktif: { borderColor: '#E9A200', backgroundColor: 'rgba(233,162,0,0.18)' },
  namaDeveloper: { color: '#FFFFFF', fontSize: 13.5, fontWeight: '700' },
  usernameDeveloper: { color: '#B9C8C2', fontSize: 11.5, marginTop: 1 },
  flex1: { flex: 1 },
  petunjukAksi: { color: '#B9C8C2', fontSize: 12 },
  barisKoreksi: { flexDirection: 'row', gap: 10, marginTop: 12 },
  tombolUbah: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
    borderWidth: 1.5,
    borderColor: '#173A34',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    paddingVertical: 11,
  },
  teksTombolUbah: { color: '#173A34', fontWeight: '700', fontSize: 13.5 },
  tombolHapus: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
    borderWidth: 1.5,
    borderColor: '#B23A3A',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    paddingVertical: 11,
  },
  teksTombolHapus: { color: '#B23A3A', fontWeight: '700', fontSize: 13.5 },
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
