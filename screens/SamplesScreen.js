import { useState, useEffect } from "react";
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  Pressable,
  Alert,
} from "react-native";
import {
  subscribeToSamples,
  updateSampleStatus,
} from "../services/sampleService";

export default function SamplesScreen() {
  const [samples, setSamples] = useState([]);

  useEffect(() => {
    const unsubscribe = subscribeToSamples(setSamples);

    return unsubscribe;
  }, []);

  async function changeStatus(sampleId, status) {
    try {
      await updateSampleStatus(sampleId, status);
    } catch (error) {
      console.log("error changeStatus " + error);
      Alert.alert("Fejl", "Kunne ikke ændre prøvestatus");
    }
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Prøveoversigt</Text>

      <FlatList
        data={[...samples].sort((a, b) =>
          String(a.sampleNumber).localeCompare(
            String(b.sampleNumber),
            undefined,
            { numeric: true },
          ),
        )}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <Text style={styles.sampleTitle}>Prøve {item.sampleNumber}</Text>

            <Text>Prøvetype: {item.sampleType}</Text>

            <Text>Analysemetoder: {item.analysisMethods.join(", ")}</Text>

            <Text>Status: {item.status}</Text>
            {item.status === "COLLECTED" && (
              <Pressable
                style={styles.button}
                onPress={() => changeStatus(item.id, "RECEIVED")}
              >
                <Text style={styles.buttonText}>Modtag prøve</Text>
              </Pressable>
            )}

            {item.status === "RECEIVED" && (
              <Pressable
                style={styles.button}
                onPress={() => changeStatus(item.id, "IN_PROGRESS")}
              >
                <Text style={styles.buttonText}>Start analyse</Text>
              </Pressable>
            )}

            {item.status === "IN_PROGRESS" && (
              <Pressable
                style={styles.button}
                onPress={() => changeStatus(item.id, "COMPLETED")}
              >
                <Text style={styles.buttonText}>Afslut analyse</Text>
              </Pressable>
            )}
          </View>
        )}
        ListEmptyComponent={<Text>Ingen registrerede prøver</Text>}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F5F8F6",
    padding: 20,
  },

  title: {
    fontSize: 28,
    fontWeight: "bold",
    color: "#398363",
    marginBottom: 20,
  },

  card: {
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#CCD8D0",
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
  },

  sampleTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#398363",
    marginBottom: 10,
  },

  button: {
    backgroundColor: "#398363",
    padding: 12,
    borderRadius: 10,
    alignItems: "center",
    marginTop: 12,
  },

  buttonText: {
    color: "#FFFFFF",
    fontWeight: "bold",
  },
});
