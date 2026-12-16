import { collection, onSnapshot } from "firebase/firestore";
import { db } from "../firebaseConfig";

export function subscribeToAnalyses(callback) {
  return onSnapshot(
    collection(db, "sampleAnalyses"),
    (snapshot) => {
      const analysis = [];

      snapshot.forEach((document) => {
        analysis.push({
          id: document.id,
          ...document.data(),
        });
      });

      callback(analysis);
    },
    (error) => {
      console.log("Fejl i at hente analyser: ", error);
    },
  );
}
