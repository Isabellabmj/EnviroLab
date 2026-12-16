import { collection, onSnapshot, doc, updateDoc, writeBatch } from "firebase/firestore";
import { db } from "../firebaseConfig";

export function subscribeToSamples(callback) {
  return onSnapshot(
    collection(db, "samples"),
    (snapshot) => {
      const samples = [];

      snapshot.forEach((document) => {
        samples.push({
          id: document.id,
          ...document.data(),
        });
      });

      callback(samples);
    },
    (error) => {
      console.log("Fejl i at hente prøver: ", error);
    },
  );
}

export async function updateSampleStatus(sampleId, status) {
    try {
        const sampleRef = doc(db, "samples", sampleId);

        await updateDoc(sampleRef, {
            status: status,
        });
    } catch (error) {
        console.log("Fejl i at opdatere prøvestatus: ", error);
        throw error;
    }
}

export async function receiveSamples(sampleIds) {
  try{
    const batch = writeBatch(db);

    for(let sampleId of sampleIds){
      const sampleRef = doc(db, "samples", sampleId);

      batch.update(sampleRef, { status: "RECEIVED" });
    }
    await batch.commit();
  }
  catch(error){
    console.log("Fejl i at modtage prøver: ", error);
    throw error;
  }
}