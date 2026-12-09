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

  const tersaring = daftar.filter((item) => {
    if (filter === "berjalan") {
      return ["diajukan", "diverifikasi", "disetujui", "dikerjakan"].includes(
        item.status,
      );
    }
    if (filter === "selesai") return item.status === "selesai";
    return true;
  });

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
            <Ionicons name="log-out-outline" size={19} color="#FFFFFF" />
          </TouchableOpacity>
        </View>
        <Text style={styles.sub}>{user?.perangkat_daerah || "Diskominfo"}</Text>
        <Text style={styles.judulBesar}>{judulDaftar}</Text>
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
          data={tersaring}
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
                Belum ada permintaan pada filter ini.
              </Text>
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
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 22,
  },
  headerAtas: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  logo: { color: "#fff", fontSize: 26, fontWeight: "800" },
  keluar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.35)",
    backgroundColor: "rgba(255,255,255,0.10)",
    alignItems: "center",
    justifyContent: "center",
  },
  sub: { color: "#B9C8C2", fontSize: 12, marginTop: 16 },
  judulBesar: { color: "#fff", fontSize: 26, fontWeight: "800", marginTop: 5 },
  filter: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    paddingHorizontal: 16,
    paddingVertical: 16,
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
