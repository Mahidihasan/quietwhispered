import { doc, getDoc, setDoc, serverTimestamp } from 'firebase/firestore';
import { auth, db } from '../firebase';

const wishListRef = () => doc(db, 'wishLists', 'main');

export const getWishList = async () => {
  if (!db) throw new Error('Firebase is not initialized.');
  const snap = await getDoc(wishListRef());
  return snap.exists() ? { wishes: [], ...snap.data() } : { wishes: [] };
};

export const saveWishList = async (wishes) => {
  if (!auth?.currentUser) throw new Error('Sign in to manage the wish list.');
  try {
    await setDoc(wishListRef(), { wishes, updatedAt: serverTimestamp(), updatedBy: auth.currentUser.uid });
  } catch (error) {
    if (error?.code === 'permission-denied') {
      const projectId = db?.app?.options?.projectId || 'unknown';
      throw new Error(
        `Firestore denied saving the wish list. This app is connected to project "${projectId}" ` +
        `and signed in as UID "${auth.currentUser.uid}". The deployed wish-list rule must allow that UID in that project.`,
        { cause: error }
      );
    }
    throw error;
  }
};
