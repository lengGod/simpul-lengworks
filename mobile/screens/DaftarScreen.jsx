import React, { useCallback, useState } from "react";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useFocusEffect } from "@react-navigation/native";
import {
  ActivityIndicator,
  FlatList,
  RefreshControl,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import StatusBadge from "../components/StatusBadge";
import ProgressLine from "../components/ProgressLine";
import { useAuth } from "../context/AuthContext";
import { api } from "../services/api";
import { flashBerhasil } from "../utils/flash";
import ModalKeluar from "../components/ModalKeluar";
import { formatWaktu } from "../utils/status";

const FILTER = [
  { key: "semua", label: "Semua" },
  { key: "berjalan", label: "Berjalan" },
  { key: "selesai", label: "Selesai" },
];

export default function DaftarScreen({ navigation }) {
  const { user, logout } = useAuth();
  const insets = useSafeAreaInsets();
  const [tampilKonfirmasiKeluar, setTampilKonfirmasiKeluar] = useState(false);
  // Judul mengikuti peran: admin melihat semua, developer tugasnya,
  // operator permintaan perangkat daerahnya (data sudah difilter backend).
  const judulDaftar =
    user?.peran === "admin"
      ? "Semua Permintaan"
      : user?.peran === "developer"
        ? "Tugas Saya"
        : "Permintaan saya";
  async function keluar() {
    await logout();
    flashBerhasil("Anda telah keluar.");
  }

  const [daftar, setDaftar] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [galat, setGalat] = useState("");
  const [filter, setFilter] = useState("semua");
  const [kataKunci, setKataKunci] = useState("");
  const [filterJenis, setFilterJenis] = useState("semua");
  const [filterPrioritas, setFilterPrioritas] = useState("semua");
  const [urutan, setUrutan] = useState("terbaru");

  const muat = useCallback(async () => {
    setGalat("");
    try {
      // Ambil SEMUA halaman dari API: default per_page backend adalah 10,
      // tanpa ini daftar hanya menampilkan 10 data pertama.
      const semua = [];
      let halaman = 1;
      let totalHalaman = 1;
      while (halaman <= totalHalaman) {
        const hasil = await api.daftar({ page: halaman, per_page: 50 });
        semua.push(...(hasil.data || []));
        const total = hasil.meta?.total ?? semua.length;
        totalHalaman = Math.max(1, Math.ceil(total / 50));
        halaman += 1;
      }
      setDaftar(semua);
    } catch (error) {
      setGalat(error.message);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      muat();
    }, [muat]),
  );

  const OPSI_JENIS = [
    { key: "aplikasi_baru", label: "Baru" },
    { key: "pengembangan_fitur", label: "Fitur" },
    { key: "perbaikan_bug", label: "Bug" },
  ];
  const LABEL_JENIS = {
    aplikasi_baru: "Aplikasi Baru",
    pengembangan_fitur: "Pengembangan Fitur",
    perbaikan_bug: "Perbaikan Bug",
  };
  const kata = kataKunci.trim().toLowerCase();
  const filterAktif =
    filter !== "semua" || filterJenis !== "semua" || filterPrioritas !== "semua" || kata !== "";

  const tersaring = daftar.filter((item) => {
    if (filter === "berjalan" && !["diajukan", "diverifikasi", "disetujui", "dikerjakan"].includes(item.status)) {
      return false;
    }
    if (filter === "selesai" && item.status !== "selesai") return false;
    if (filterJenis !== "semua" && item.jenis !== filterJenis) return false;
    if (filterPrioritas === "belum" && item.prioritas) return false;
    if (filterPrioritas !== "semua" && filterPrioritas !== "belum" && item.prioritas !== filterPrioritas) return false;
    if (kata) {
      const haystack = [
        item.judul,
        item.nomor,
        item.perangkat_daerah,
        item.pemohon,
        item.developer,
        LABEL_JENIS[item.jenis] || item.jenis,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
      if (!haystack.includes(kata)) return false;
    }
    return true;
  });

  const terurut = [...tersaring].sort((a, b) => {
    if (urutan === "target") {
      if (!a.target_tanggal) return 1;
      if (!b.target_tanggal) return -1;
      return a.target_tanggal.localeCompare(b.target_tanggal);
    }
    if (urutan === "prioritas") {
      const peringkat = { tinggi: 0, sedang: 1, rendah: 2 };
      const pa = peringkat[a.prioritas] ?? 3;
      const pb = peringkat[b.prioritas] ?? 3;
      return pa - pb || b.id - a.id;
    }
    return 0;
  });

  const labelUrutan =
    urutan === "target" ? "Target terdekat" : urutan === "prioritas" ? "Prioritas" : "Terbaru";

  function putarUrutan() {
    setUrutan((u) => (u === "terbaru" ? "target" : u === "target" ? "prioritas" : "terbaru"));
  }

  function aturUlangFilter() {
    setFilter("semua");
    setFilterJenis("semua");
    setFilterPrioritas("semua");
    setKataKunci("");
  }

  function hitung(key) {
    if (key === "semua") return daftar.length;
    return daftar.filter((item) =>
      key === "selesai"
        ? item.status === "selesai"
        : ["diajukan", "diverifikasi", "disetujui", "dikerjakan"].includes(
            item.status,
          ),
    ).length;
  }

  function kartu(item) {
    return (
      <TouchableOpacity
        style={styles.kartu}
        onPress={() => navigation.navigate("Detail", { id: item.id })}
      >
        <View style={styles.kepala}>
          <Text style={styles.nomor}>{item.nomor}</Text>
          <StatusBadge status={item.status} />
        </View>
        <Text style={styles.judul}>{item.judul}</Text>
        <ProgressLine status={item.status} />
        <Text style={styles.catatan} numberOfLines={1}>
          {item.catatan_progres
            ? `Catatan dev: ${item.catatan_progres}`
            : `Diperbarui pukul ${formatWaktu(item.updated_at)}`}
        </Text>
      </TouchableOpacity>
    );
  }

  return (
    <View style={styles.layar}>
      <View style={[styles.header, { paddingTop: insets.top }]}>
        <View style={styles.headerAtas}>
          <Text style={styles.logo}>Simpul</Text>
          <TouchableOpacity
            style={styles.keluar}
            onPress={() => setTampilKonfirmasiKeluar(true)}
            accessibilityRole="button"
            accessibilityLabel="Keluar"
          >
            <Ionicons name="log-out-outline" size={17} color="#FFFFFF" />
          </TouchableOpacity>
        </View>
        <Text style={styles.sub}>{user?.perangkat_daerah || "Diskominfo"}</Text>
        <Text style={styles.judulBesar}>{judulDaftar}</Text>
      </View>

      <View style={styles.barPencarian}>
        <View style={styles.kotakCari}>
          <Ionicons name="search-outline" size={17} color="#5F6D68" />
          <TextInput
            style={styles.inputCari}
            value={kataKunci}
            onChangeText={setKataKunci}
            placeholder="Cari judul, nomor, atau perangkat daerah..."
            placeholderTextColor="#8A978F"
            returnKeyType="search"
          />
          {kataKunci ? (
            <TouchableOpacity onPress={() => setKataKunci("")} accessibilityRole="button" accessibilityLabel="Hapus kata pencarian">
              <Ionicons name="close-circle" size={18} color="#8A978F" />
            </TouchableOpacity>
          ) : null}
        </View>
        <TouchableOpacity
          style={styles.tombolUrutan}
          onPress={putarUrutan}
          accessibilityRole="button"
          accessibilityLabel={`Urutkan: ${labelUrutan}. Ketuk untuk mengubah urutan.`}
        >
          <Ionicons name="swap-vertical-outline" size={16} color="#173A34" />
          <Text style={styles.teksUrutan}>{labelUrutan}</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.filter}>
        {FILTER.map((f) => (
          <TouchableOpacity
            key={f.key}
            style={[styles.chip, filter === f.key && styles.chipAktif]}
            onPress={() => setFilter(f.key)}
          >
            <Text
              style={[
                styles.teksChip,
                filter === f.key && styles.teksChipAktif,
              ]}
            >
              {f.label} {hitung(f.key)}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <View style={styles.filterGeser}>
        {OPSI_JENIS.map((o) => (
          <TouchableOpacity
            key={o.key}
            style={[styles.chip, filterJenis === o.key && styles.chipAktif]}
            onPress={() => setFilterJenis(filterJenis === o.key ? "semua" : o.key)}
          >
            <Text style={[styles.teksChip, filterJenis === o.key && styles.teksChipAktif]}>
              {o.label}
            </Text>
          </TouchableOpacity>
        ))}
        <TouchableOpacity
          style={[styles.chip, filterPrioritas === "belum" && styles.chipAktif]}
          onPress={() => setFilterPrioritas(filterPrioritas === "belum" ? "semua" : "belum")}
          accessibilityRole="button"
          accessibilityState={{ selected: filterPrioritas === "belum" }}
          accessibilityLabel="Prioritas belum ditetapkan"
        >
          <Text style={[styles.teksChip, filterPrioritas === "belum" && styles.teksChipAktif]}>
            Belum
          </Text>
        </TouchableOpacity>
      </View>


      {filterAktif && (
        <View style={styles.barisHasil}>
          <Text style={styles.teksHasil}>
            Menampilkan {terurut.length} dari {daftar.length} permintaan
          </Text>
          <TouchableOpacity onPress={aturUlangFilter} accessibilityRole="button">
            <Text style={styles.teksAturUlang}>Atur ulang</Text>
          </TouchableOpacity>
        </View>
      )}

      {loading ? (
        <View style={styles.tengah}>
          <ActivityIndicator color="#173A34" />
        </View>
      ) : galat ? (
        <View style={styles.tengah}>
          <Text style={styles.galat}>{galat}</Text>
          <TouchableOpacity style={styles.coba} onPress={muat}>
            <Text style={styles.teksCoba}>Coba lagi</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={terurut}
          keyExtractor={(item) => String(item.id)}
          renderItem={({ item }) => kartu(item)}
          contentContainerStyle={styles.daftar}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={() => {
                setRefreshing(true);
                muat();
              }}
            />
          }
          ListEmptyComponent={
            <View style={styles.tengah}>
              <Text style={styles.kosong}>
                {filterAktif
                  ? "Tidak ada permintaan yang cocok dengan pencarian atau filter."
                  : "Belum ada permintaan pada filter ini."}
              </Text>
              {filterAktif && (
                <TouchableOpacity style={styles.coba} onPress={aturUlangFilter}>
                  <Text style={styles.teksCoba}>Atur ulang filter</Text>
                </TouchableOpacity>
              )}
            </View>
          }
        />
      )}

      <ModalKeluar
        visible={tampilKonfirmasiKeluar}
        onBatal={() => setTampilKonfirmasiKeluar(false)}
        onYaKeluar={async () => {
          setTampilKonfirmasiKeluar(false);
          await keluar();
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  layar: { flex: 1, backgroundColor: "#F7F4EC" },
  header: {
    backgroundColor: "#173A34",
    paddingHorizontal: 18,
    paddingTop: 20,
    paddingBottom: 14,
  },
  headerAtas: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  logo: { color: "#fff", fontSize: 22, fontWeight: "800" },
  keluar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.35)",
    backgroundColor: "rgba(255,255,255,0.10)",
    alignItems: "center",
    justifyContent: "center",
  },
  sub: { color: "#B9C8C2", fontSize: 11.5, marginTop: 8 },
  judulBesar: { color: "#fff", fontSize: 22, fontWeight: "800", marginTop: 3 },
  filter: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 8,
  },
  barPencarian: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingHorizontal: 16,
    paddingTop: 16,
  },
  kotakCari: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: "#FFFFFF",
    borderWidth: 1.5,
    borderColor: "#173A34",
    borderRadius: 999,
    paddingHorizontal: 14,
  },
  inputCari: { flex: 1, fontSize: 13.5, color: "#1E2A26", paddingVertical: 11 },
  tombolUrutan: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: "#FFFFFF",
    borderWidth: 1.5,
    borderColor: "#173A34",
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 11,
  },
  teksUrutan: { color: "#173A34", fontWeight: "700", fontSize: 12 },
  filterGeser: { flexDirection: "row", flexWrap: "wrap", paddingHorizontal: 16, paddingBottom: 8, gap: 8 },
  barisHasil: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingBottom: 10,
  },
  teksHasil: { color: "#5F6D68", fontSize: 11.5 },
  teksAturUlang: {
    color: "#B97900",
    fontSize: 12,
    fontWeight: "700",
    textDecorationLine: "underline",
  },
  chip: {
    borderWidth: 1.5,
    borderColor: "#173A34",
    borderRadius: 10,
    paddingHorizontal: 13,
    paddingVertical: 8,
  },
  chipAktif: { backgroundColor: "#173A34" },
  teksChip: { color: "#173A34", fontWeight: "700", fontSize: 12 },
  teksChipAktif: { color: "#fff" },
  daftar: { paddingHorizontal: 16, paddingBottom: 20 },
  kartu: {
    backgroundColor: "#fff",
    borderWidth: 1.5,
    borderColor: "#173A34",
    borderRadius: 14,
    padding: 15,
    marginBottom: 12,
  },
  kepala: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  nomor: { color: "#4B5A55", fontSize: 11, fontWeight: "600" },
  judul: {
    color: "#173A34",
    fontSize: 16,
    fontWeight: "700",
    marginTop: 8,
    lineHeight: 21,
  },
  catatan: { color: "#5F6D68", fontSize: 11, marginTop: 10 },
  tengah: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 30,
  },
  galat: { color: "#A43737", fontSize: 13, textAlign: "center" },
  coba: {
    borderWidth: 1.5,
    borderColor: "#173A34",
    borderRadius: 10,
    paddingHorizontal: 16,
    paddingVertical: 9,
    marginTop: 12,
  },
  teksCoba: { color: "#173A34", fontWeight: "700" },
  kosong: { color: "#5F6D68", fontSize: 13, textAlign: "center" },
});
