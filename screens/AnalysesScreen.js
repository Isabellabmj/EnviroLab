import { useState, useEffect } from "react";
import { View, Text, FlatList, StyleSheet, Pressable } from "react-native";

import { subscribeToAnalyses } from "../services/analysisService";
import { subscribeToSamples } from "../services/sampleService";

export default function AnalysesScreen({ navigation }) {
  const [analyses, setAnalyses] = useState([]);
  const [samples, setSamples] = useState([]);

  useEffect(() => {
    const unsubscribe = subscribeToAnalyses(setAnalyses);

    return unsubscribe;
  }, []);

  useEffect(() => {
    const unsubscribe = subscribeToSamples(setSamples);

    return unsubscribe;
  }, []);

  const availableAnalysis = analyses.filter((analysis) =>
    samples.some(
      (sample) =>
        sample.id === analysis.sampleId &&
        (sample.status === "RECEIVED" || sample.status === "IN_PROGRESS"),
    ),
  );

  const groupedAnalyses = {};

  availableAnalysis.forEach((analysis) => {
    if (!groupedAnalyses[analysis.method]) {
      groupedAnalyses[analysis.method] = [];
    }
    groupedAnalyses[analysis.method].push(analysis);
  });

  const methodOverview = Object.keys(groupedAnalyses).map((method) => {
    const methodAnalyses = groupedAnalyses[method];

    return {
      method: method,

      pending: methodAnalyses.filter(
        (analysis) => analysis.status === "PENDING",
      ).length,

      inProgress: methodAnalyses.filter(
        (analysis) => analysis.status === "IN_PROGRESS",
      ).length,
    };
  });

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Analyseoversigt</Text>

      <FlatList
        data={methodOverview}
        keyExtractor={(item) => item.method}
        renderItem={({ item }) => (
          <Pressable
            style={styles.card}
            onPress={() =>
              navigation.navigate("AnalysisDetail", {
                method: item.method,
              })
            }
          >
            <Text style={styles.methodTitle}>{item.method}</Text>

            <Text>Afventer analyse: {item.pending}</Text>

            <Text>Under analyse: {item.inProgress}</Text>
          </Pressable>
        )}
        ListEmptyComponent={<Text>Ingen prøver afventer analyse</Text>}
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

  methodTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#398363",
    marginBottom: 10,
  },
});
