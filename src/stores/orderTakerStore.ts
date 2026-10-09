import { defineStore } from 'pinia';
import { auth, db } from '@/firebase';
import { collection, doc, increment, onSnapshot, query, serverTimestamp, updateDoc, where } from 'firebase/firestore';

export interface OrderItem { name: string; quantity: number; }
export interface Order { id: string; total: number; items: OrderItem[]; status?: string; }

export const useOrderTakerStore = defineStore('orderTaker', {
  state: () => ({
    activeOrders: [] as Order[],
    isProcessing: false,
  }),

  actions: {
    // Real-time listener for the Equity Bus
    listenToPendingOrders(entityId: string) {
      const q = query(
        collection(db, 'entities', entityId, 'orders'),
        where('status', '==', 'PENDING')
      );

      return onSnapshot(q, (snapshot) => {
        this.activeOrders = snapshot.docs.map((docSnapshot) => ({
          id: docSnapshot.id,
          ...docSnapshot.data()
        })) as Order[];
      });
    },

    async groundOrder(orderId: string, amount: number, entityId: string) {
      this.isProcessing = true;
      try {
        const entityRef = doc(db, 'entities', entityId, 'orders', orderId);
        const userRef = doc(db, 'users', entityId);

        await updateDoc(entityRef, {
          status: 'GROUNDED',
          groundedAt: serverTimestamp(),
        });

        await updateDoc(userRef, {
          'iowb.balance': increment(amount),
          'iowb.lastGroundedOrder': orderId,
        });

        this.activeOrders = this.activeOrders.filter((order) => order.id !== orderId);

        console.log(`[EQUITY_BUS] Grounded order ${orderId} into the IOWB Ledger.`);
      } catch (err) {
        console.error('Ledger Grounding Error:', err);
      } finally {
        this.isProcessing = false;
      }
    }
  }
});