import { ref, uploadBytes, getDownloadURL } from "firebase/storage";
import { storage } from "../firebaseConfig";

export async function uploadImage(image, imagePath) {
  try {
    const response = await fetch(image.uri);
    const blob = await response.blob();
    const imageRef = ref(storage, imagePath);

    await uploadBytes(imageRef, blob, {
      contentType: image.mimeType || "application/octet-stream",
    });

    const downloadURL = await getDownloadURL(imageRef);

    return downloadURL;
  } catch (error) {
    console.log("Error uploading image: ", error);
    throw error;
  }
}
