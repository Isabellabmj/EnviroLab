import { collection, doc, setDoc, serverTimestamp } from "firebase/firestore";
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
            sampledBy: auth.currentUser.uid,
            status: "ACTIVE",
            createdAt: serverTimestamp(),
        })
        return samplingRef.id;
    } catch (error) {
        console.log("Fejl i at oprette prøve: ", error);
        throw error;
    }
}