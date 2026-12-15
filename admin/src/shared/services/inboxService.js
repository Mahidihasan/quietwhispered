import { collection, deleteDoc, doc, getDocs, orderBy, query } from 'firebase/firestore';
import { auth, db } from '../firebase';

const ADMIN_UID = 'P8XDi8J7v1ffk8Cd882QFsPw5fh2';
const ensureAdmin = () => {
  if (!auth?.currentUser || auth.currentUser.uid !== ADMIN_UID) throw new Error('Only the journal admin can access letters.');
};

export const getInboxLetters = async () => {
  ensureAdmin();
  const snapshot = await getDocs(query(collection(db, 'inboxLetters'), orderBy('createdAt', 'desc')));
  return snapshot.docs.map((item) => ({ id: item.id, ...item.data(), createdAt: item.data().createdAt?.toDate?.() || null }));
};

export const deleteInboxLetter = async (id) => {
  ensureAdmin();
  await deleteDoc(doc(db, 'inboxLetters', id));
};
