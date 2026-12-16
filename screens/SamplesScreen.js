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
  receiveSamples,
} from "../services/sampleService";

import { subscribeToSamplings } from "../services/samplingService";

export default function SamplesScreen() {
  const [samples, setSamples] = useState([]);
  const [samplings, setSamplings] = useState([]);
  const [editingSamplingId, setEditingSamplingId] = useState(null);
  const [selectedSampleIds, setSelectedSampleIds] = useState([]);

  useEffect(() => {
    const unsubscribe = subscribeToSamples(setSamples);

    return unsubscribe;
  }, []);

  useEffect(() => {
    const unsubscribe = subscribeToSamplings(setSamplings);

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

  async function receiveAllSamples(samplingEventId) {
    try {
      const pendingSamples = samples.filter(
        (sample) =>
          sample.samplingEventId === samplingEventId &&
          sample.status === "COLLECTED",
      );

      let sampleIds = pendingSamples.map((sample) => sample.id);

      if (editingSamplingId === samplingEventId) {
        sampleIds = sampleIds.filter((id) => selectedSampleIds.includes(id));
      }

      if (sampleIds.length === 0) {
        return;
      }

      await receiveSamples(sampleIds);

      setEditingSamplingId(null);
      setSelectedSampleIds([]);

      Alert.alert("Prøver modtaget", `${sampleIds.length} prøver er modtaget`);
    } catch (error) {
      console.log("fejl i at modtage prøver " + error);
      Alert.alert("Fejl", "Kunne ikke modtage prøver");
    }
  }

  function editSampling(samplingEventId) {
    const pendingSamples = samples.filter(
      (sample) =>
        sample.samplingEventId === samplingEventId &&
        sample.status === "COLLECTED",
    );

    setEditingSamplingId(samplingEventId);
    setSelectedSampleIds(pendingSamples.map((sample) => sample.id));
  }

  function toggleSample(sampleId) {
    if (selectedSampleIds.includes(sampleId)) {
      setSelectedSampleIds(selectedSampleIds.filter((id) => id !== sampleId));
    } else {
      setSelectedSampleIds([...selectedSampleIds, sampleId]);
    }
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Prøvemodtagelse</Text>

      <FlatList
        data={samplings.filter((sampling) =>
          samples.some(
            (sample) =>
              sample.samplingEventId === sampling.id &&
              sample.status === "COLLECTED",
          ),
        )}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => {
          const pendingSamples = samples.filter(
            (sample) =>
              sample.samplingEventId === item.id &&
              sample.status === "COLLECTED",
          );

          const isEditing = editingSamplingId === item.id;

          const selectedCount = isEditing
            ? pendingSamples.filter((sample) =>
                selectedSampleIds.includes(sample.id),
              ).length
            : pendingSamples.length;

          return (
            <View style={styles.card}>
              <Text style={styles.sampleTitle}>{item.locationName}</Text>

              <Text>Prøvetype: {item.sampleType}</Text>

              <Text>Antal prøver: {pendingSamples.length}</Text>

              <Text>Analysemetoder: {item.analysisMethods.join(", ")}</Text>

              <Pressable
                style={styles.button}
                onPress={() => {
                  if (isEditing) {
                    setEditingSamplingId(null);
                    setSelectedSampleIds([]);
                  } else {
                    editSampling(item.id);
                  }
                }}
              >
                <Text style={styles.buttonText}>
                  {isEditing ? "Annuller redigering" : "Rediger valg"}
                </Text>
              </Pressable>

              {isEditing && (
                <View>
                  {pendingSamples.map((sample) => (
                    <Pressable
                      key={sample.id}
                      style={styles.sampleOption}
                      onPress={() => toggleSample(sample.id)}
                    >
                      <Text>
                        {selectedSampleIds.includes(sample.id) ? "☑" : "☐"}{" "}
                        {sample.sampleNumber}
                      </Text>
                    </Pressable>
                  ))}
                </View>
              )}

              <Pressable
                style={[styles.button, selectedCount === 0 && { opacity: 0.5 }]}
                disabled={selectedCount === 0}
                onPress={() => receiveAllSamples(item.id)}
              >
                <Text style={styles.buttonText}>
                  {isEditing ? "Modtag valgte" : "Modtag alle"} {selectedCount}{" "}
                  prøver
                </Text>
              </Pressable>
            </View>
          );
        }}
        ListEmptyComponent={<Text>Ingen prøver afventer modtagelse</Text>}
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

  sampleOption: {
  padding: 12,
  borderBottomWidth: 1,
  borderBottomColor: "#CCD8D0",
},
});
