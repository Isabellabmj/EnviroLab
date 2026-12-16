import { useState, useEffect } from "react";
import { View, Text, FlatList, StyleSheet } from "react-native";

import { subscribeToAnalyses } from "../services/analysisService";
import { subscribeToSamples } from "../services/sampleService";
import { subscribeToSamplings } from "../services/samplingService";

export default function AnalysisDetailScreen({ route }) {
  const { method } = route.params;

  const [analyses, setAnalyses] = useState([]);
  const [samples, setSamples] = useState([]);
  const [samplings, setSamplings] = useState([]);

  useEffect(() =>{
    const unsubscribe = subscribeToAnalyses(setAnalyses);
    return unsubscribe;
  }, []);

    useEffect(() => {
    const unsubscribe = subscribeToSamples(setSamples);
    return unsubscribe;
  }, []);

   useEffect(() => {
    const unsubscribe = subscribeToSamplings(setSamplings);
    return unsubscribe;
  }, []);

  const pendingAnalyses = analyses.filter(
    (analysis) =>
      analysis.method === method &&
      analysis.status === "PENDING",
  );

   const availableSamples = samples.filter(
    (sample) =>
      (sample.status === "RECEIVED" ||
        sample.status === "IN_PROGRESS") &&
      pendingAnalyses.some(
        (analysis) => analysis.sampleId === sample.id,
      ),
  );

  const availableSamplings = samplings.filter((sampling) =>
    availableSamples.some(
      (sample) => sample.samplingEventId === sampling.id,
    ),
  );

  return (
    <View style={styles.container}>
      <Text style={styles.title}>{method}</Text>

      <Text style={styles.description}>
        {availableSamples.length} prøver afventer analyse
      </Text>

      <FlatList
        data={availableSamplings}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => {
          // Finder prøverne i det enkelte batch
          const batchSamples = availableSamples.filter(
            (sample) => sample.samplingEventId === item.id,
          );

          return (
            <View style={styles.card}>
              <Text style={styles.batchTitle}>
                {item.locationName}
              </Text>

              <Text>Prøvetype: {item.sampleType}</Text>

              <Text>Antal prøver: {batchSamples.length}</Text>

              {batchSamples.map((sample) => (
                <Text
                  key={sample.id}
                  style={styles.sampleNumber}
                >
                  {sample.sampleNumber}
                </Text>
              ))}
            </View>
          );
        }}
        ListEmptyComponent={
          <Text>Ingen prøver afventer analyse</Text>
        }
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
    marginBottom: 10,
  },

  description: {
    fontSize: 15,
    color: "#60756A",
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

  batchTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#398363",
    marginBottom: 10,
  },

  sampleNumber: {
    padding: 10,
    borderBottomWidth: 1,
    borderBottomColor: "#CCD8D0",
  },
});
