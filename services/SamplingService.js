import {
  collection,
  doc,
  serverTimestamp,
  onSnapshot,
  runTransaction,
} from "firebase/firestore";
import { db, auth } from "../firebaseConfig";
import { uploadImage } from "./imageService";

export async function addSampling(sampling, images) {
  try {
    console.log("NY VERSION AF SAMPLINGSERVICE");
    const samplingRef = doc(collection(db, "samplingEvents"));
    const counterRef = doc(db, "counters", "sampleCounter");

    const imageURLs = [];

    for (let i = 0; i < images.length; i++) {
      const imagePath = `samplingEvents/${samplingRef.id}/image_${i + 1}`;
      const downloadURL = await uploadImage(images[i], imagePath);
      imageURLs.push(downloadURL);
    }

    await runTransaction(db, async (transaction) => {
      const counterDoc = await transaction.get(counterRef);

      if (!counterDoc.exists()) {
        throw new Error("Prøvetælleren findes ikke");
      }

      let lastNumber = counterDoc.data().lastNumber;

      const prefix = sampling.sampleType.charAt(0).toUpperCase();

      transaction.set(samplingRef, {
        ...sampling,
        imageURLs: imageURLs,
        registeredBy: auth.currentUser.uid,
        status: "ACTIVE",
        createdAt: serverTimestamp(),
      });

      for (let i = 0; i < sampling.sampleCount; i++) {
        const sampleRef = doc(collection(db, "samples"));

        lastNumber++;

        const sampleNumber = prefix + String(lastNumber).padStart(5, "0");

        transaction.set(sampleRef, {
          samplingEventId: samplingRef.id,
          sampleNumber: sampleNumber,
          sampleType: sampling.sampleType,
          analysisMethods: sampling.analysisMethods,
          status: "COLLECTED",
          createdAt: serverTimestamp(),
        });

        for (let method of sampling.analysisMethods) {
          const analysisRef = doc(collection(db, "sampleAnalyses"));

          transaction.set(analysisRef, {
            sampleId: sampleRef.id,
            method: method,
            status: "PENDING",
            instrumentId: null,
            result: null,
            createdAt: serverTimestamp(),
          });
        }
      }
      transaction.update(counterRef, {
        lastNumber: lastNumber,
      });
    });

    return samplingRef.id;
  } catch (error) {
    console.log("Fejl i at oprette prøve: ", error);
    throw error;
  }
}

export function subscribeToSamplings(callback) {
  return onSnapshot(
    collection(db, "samplingEvents"),
    (snapshot) => {
      const samplings = [];

      snapshot.forEach((document) => {
        samplings.push({
          id: document.id,
          ...document.data(),
        });
      });

      callback(samplings);
    },
    (error) => {
      console.log("Fejl i at abonnere på prøver: ", error);
    },
  );
}
