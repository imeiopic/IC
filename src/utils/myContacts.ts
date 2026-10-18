import { addDoc, collection, deleteDoc, doc, onSnapshot, orderBy, query, serverTimestamp, type Unsubscribe } from 'firebase/firestore';
import { db } from '@/firebase';

export type ContactSource = 'device' | 'manual';

export interface MyContact {
  id: string;
  name: string;
  email?: string;
  phone?: string;
  company?: string;
  notes?: string;
  source: ContactSource;
  createdAt?: unknown;
}

export const getContactsCollection = (userId: string) => collection(db, `users/${userId}/contacts`);

export const buildContactPayload = (input: Partial<MyContact> & { name: string }) => ({
  name: input.name.trim(),
  email: input.email?.trim() || '',
  phone: input.phone?.trim() || '',
  company: input.company?.trim() || '',
  notes: input.notes?.trim() || '',
  source: input.source ?? 'manual',
  createdAt: serverTimestamp(),
});

export const listenToContacts = (
  userId: string,
  onUpdate: (contacts: MyContact[]) => void,
): Unsubscribe =>
  onSnapshot(
    query(getContactsCollection(userId), orderBy('name', 'asc')),
    (snapshot) => {
      const contacts = snapshot.docs.map((item) => {
        const data = item.data() as Partial<MyContact> & { createdAt?: { toDate?: () => Date } };

        return {
          id: item.id,
          name: data.name || 'Unnamed contact',
          email: data.email || '',
          phone: data.phone || '',
          company: data.company || '',
          notes: data.notes || '',
          source: data.source || 'manual',
          createdAt: data.createdAt?.toDate ? data.createdAt.toDate() : data.createdAt || new Date(),
        } as MyContact;
      });

      onUpdate(contacts);
    },
    (error) => {
      console.error('[myContacts] Firestore sync failed:', error);
      onUpdate([]);
    },
  );

export const saveContact = async (userId: string, contact: Partial<MyContact> & { name: string }) => {
  const payload = buildContactPayload(contact);
  return addDoc(getContactsCollection(userId), payload);
};

export const deleteContactRecord = async (userId: string, contactId: string) => {
  await deleteDoc(doc(db, `users/${userId}/contacts`, contactId));
};
