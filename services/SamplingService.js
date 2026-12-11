import { collection, doc, setDoc, serverTimestamp, onSnapshot } from "firebase/firestore";
import { db, auth } from "../firebaseConfig";
import { uploadImage } from "./imageService";

export async function addSampling(sampling, images) {
    try {
        const samplingRef = doc(collection(db, "samplingEvents"));

        const imageURLs = [];

        for(let i = 0; i < images.length; i++) {
            const imagePath = `samplingEvents/${samplingRef.id}/image_${i + 1}`;
            const downloadURL = await uploadImage(images[i], imagePath);
            imageURLs.push(downloadURL);
        }

        await setDoc(samplingRef, {
            ...sampling,
            imageURLs: imageURLs,
            registeredBy: auth.currentUser.uid,
            status: "ACTIVE",
            createdAt: serverTimestamp(),
        })
        return samplingRef.id;
    } catch (error) {
        console.log("Fejl i at oprette prøve: ", error);
        throw error;
    }
}

export function subscribeToSamplings(callback) {
    return onSnapshot(collection(db, "samplingEvents"), (snapshot) => {
        const samplings = [];

        snapshot.forEach((document) => {
            samplings.push({ id: document.id, ...document.data() });
        });

        callback(samplings);
    },
    (error) => {
    console.log("Fejl i at abonnere på prøver: ", error);
    });
}
