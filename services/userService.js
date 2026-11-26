import { doc, getDoc } from 'firebase/firestore';
import { db } from '../firebaseConfig';

export async function getUserProfile(userId) {

  try {

    const userRef = doc(db, "users", userId);

    const userDoc = await getDoc(userRef);

    if (userDoc.exists()) {
      return userDoc.data();
    }

    return null;

  } catch (error) {
    console.log("error getUserProfile " + error);
    throw error;
  }

}