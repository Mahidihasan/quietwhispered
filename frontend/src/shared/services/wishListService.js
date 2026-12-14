import { doc, getDoc } from 'firebase/firestore';
import { db } from '../firebase';

const wishListRef = () => doc(db, 'wishLists', 'main');

export const getPublicWishList = async () => {
  if (!db) throw new Error('Firebase is not initialized.');
  const snap = await getDoc(wishListRef());
  return snap.exists() ? snap.data() : { wishes: [] };
};
