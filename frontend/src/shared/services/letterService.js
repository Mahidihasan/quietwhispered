import { addDoc, collection, serverTimestamp } from 'firebase/firestore';
import { db } from '../firebase';

const containsUnsafeText = (value) => /(?:https?:\/\/|www\.|<[^>]*>|\b(?:javascript|data):|\b(?:curl|wget|powershell|cmd\.exe|rm\s+-rf)\b)/i.test(value);

export const submitLetter = async (rawMessage) => {
  const message = String(rawMessage || '').trim();
  if (message.length < 1 || message.length > 3000) throw new Error('Letters must be between 1 and 3,000 characters.');
  if (containsUnsafeText(message)) throw new Error('Please send plain text only. Links, markup, and commands are not allowed.');
  if (!db) throw new Error('The inbox is unavailable right now.');
  return addDoc(collection(db, 'inboxLetters'), { message, createdAt: serverTimestamp() });
};
