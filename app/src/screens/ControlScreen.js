import { useCallback, useMemo, useState } from "react";
import {
  ScrollView,
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import { SafeAreaView } from "react-native-safe-area-context";

import { Api } from "../services/api.js";
import { DataTable } from "../components/DataTable.js";
import { useAuth } from "../context/AuthContext.js"; 

export function ControlScreen() {
  const { session, user } = useAuth(); 
  
  // State untuk form
  const [thresholdValue, setThresholdValue] = useState(30);
  const [note, setNote] = useState("");
  const [submitting, setSubmitting] = useState(false);
  
  // State untuk data history
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Token yang digunakan untuk request API
  const token = session?.access_token; 
  // Status apakah pengguna diizinkan melakukan submit
  const canSubmit = !submitting && user && token; 

  const fetchHistory = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      // PERUBAHAN KRUSIAL: Panggil Api.getThresholds DENGAN token.
      // Meskipun GET endpoint tidak diproteksi, ini memastikan fetching data 
      // terjadi setelah token tersedia (setelah login).
      const data = await Api.getThresholds(token); 
      setHistory(data ?? []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [token]); // Dependency array harus menyertakan 'token'

  useFocusEffect(
    useCallback(() => {
      // GATING: Hanya fetch history jika token sudah tersedia
      if (token) {
        fetchHistory();
      }
    }, [fetchHistory, token]) // Dependency array harus menyertakan 'token'
  );

  const latestThreshold = useMemo(() => history?.[0]?.value ?? null, [history]);

  const handleSubmit = useCallback(async () => {
    if (!canSubmit) {
      setError("Unauthorized. Please ensure you are logged in.");
      return;
    }

    const valueNumber = Number(thresholdValue);
    if (Number.isNaN(valueNumber)) {
      setError("Please enter a numeric threshold.");
      return;
    }

    setSubmitting(true);
    setError(null);
    try {
      // PANGGIL API DENGAN TOKEN! (Untuk rute POST yang terproteksi)
      await Api.createThreshold({ value: valueNumber, note }, token); 
      
      setNote("");
      // Refresh history setelah sukses submit
      await fetchHistory(); 
    } catch (err) {
      // Tangani error, termasuk 401 Unauthorized dari backend
      setError(err.message); 
    } finally {
      setSubmitting(false);
    }
  }, [thresholdValue, note, fetchHistory, token, canSubmit]);

  // Tampilkan pesan jika user belum login
  if (!user) {
    return (
      <SafeAreaView style={styles.unauthContainer} edges={["top", "bottom"]}>
          <Text style={styles.unauthTitle}>Akses Ditolak</Text>
          <Text style={styles.unauthText}>Silakan login melalui tab 'Login/Logout' untuk mengakses kontrol.</Text>
          <Text style={styles.unauthText}>Status: Belum Login</Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={{ flex: 1 }} edges={["top", "bottom"]}>
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView contentContainerStyle={styles.container}>
        <View style={styles.card}>
          <Text style={styles.title}>Configure Threshold</Text>
          {latestThreshold !== null && (
            <Text style={styles.metaText}>
              Current threshold: {Number(latestThreshold).toFixed(2)}°C
            </Text>
          )}
          <Text style={styles.label}>Threshold (°C)</Text>
          <TextInput
            style={styles.input}
            keyboardType="numeric"
            value={String(thresholdValue)}
            onChangeText={setThresholdValue}
            editable={canSubmit} 
          />
          <Text style={styles.label}>Note (optional)</Text>
          <TextInput
            style={[styles.input, styles.noteInput]}
            value={note}
            onChangeText={setNote}
            multiline
            numberOfLines={3}
            placeholder="Describe why you are changing the threshold"
            editable={canSubmit} 
          />
          {error && <Text style={styles.errorText}>{error}</Text>}
          <TouchableOpacity
            style={[styles.button, !canSubmit && styles.buttonDisabled]} 
            onPress={handleSubmit}
            disabled={!canSubmit}
          >
            {submitting ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>Save Threshold</Text>}
          </TouchableOpacity>
        </View>

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Threshold History</Text>
          {loading && <ActivityIndicator />}
        </View>
        <DataTable
          columns={[
            {
              key: "created_at",
              title: "Saved At",
              render: (value) => (value ? new Date(value).toLocaleString() : "--"),
            },
            {
              key: "value",
              title: "Threshold (°C)",
              render: (value) =>
                typeof value === "number" ? `${Number(value).toFixed(2)}` : "--",
            },
            {
              key: "note",
              title: "Note",
              render: (value) => value || "-",
            },
          ]}
          data={history}
          keyExtractor={(item) => item.id}
        />
      </ScrollView>
    </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 16, backgroundColor: "#f8f9fb" },
  card: { backgroundColor: "#fff", padding: 20, borderRadius: 12, marginBottom: 16, shadowColor: "#000", shadowOpacity: 0.05, shadowRadius: 8, shadowOffset: { width: 0, height: 2 }, elevation: 2 },
  title: { fontSize: 18, fontWeight: "600", marginBottom: 12 },
  label: { marginTop: 16, fontWeight: "600", color: "#444" },
  input: { borderWidth: 1, borderColor: "#d0d0d0", borderRadius: 8, padding: 12, marginTop: 8, fontSize: 16, backgroundColor: "#fff" },
  noteInput: { minHeight: 80, textAlignVertical: "top" },
  button: { marginTop: 20, backgroundColor: "#2563eb", paddingVertical: 14, borderRadius: 10, alignItems: "center" },
  buttonDisabled: { opacity: 0.4 },
  buttonText: { color: "#fff", fontWeight: "600", fontSize: 16 },
  metaText: { color: "#666" },
  errorText: { marginTop: 12, color: "#c82333" },
  sectionHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginTop: 12 },
  sectionTitle: { fontSize: 16, fontWeight: "600" },
  unauthContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#f8f9fb' },
  unauthTitle: { fontSize: 22, fontWeight: 'bold', color: '#dc2626', marginBottom: 10 },
  unauthText: { fontSize: 16, color: '#444', textAlign: 'center', paddingHorizontal: 30 }
});