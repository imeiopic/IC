<template>
  <CContainer fluid class="seller-dashboard p-4 bg-black min-vh-100 font-mono text-white">
    <header class="d-flex justify-content-between align-items-center mb-4 border-bottom border-zinc-800 pb-3">
      <div class="brand d-flex align-items-center gap-3">
        <i class="bi bi-shop text-warning h3 m-0"></i>
        <h1 class="text-glow text-warning m-0 italic font-black">SELLER_DASHBOARD</h1>
      </div>
      <div class="equity-status text-end">
        <span class="tiny text-zinc-500 d-block">LIQUID_EQUITY</span>
        <span class="text-success fw-bold">{{ userEquity.toFixed(2) }} IO$</span>
      </div>
    </header>

    <CRow>
      <CCol lg="12">
        <CCard class="bg-zinc-900 border-warning text-white shadow-glow">
          <CCardHeader class="font-black italic text-warning">INCOMING_ORDERS</CCardHeader>
          <CCardBody>
            <div v-if="sellerOrders.length > 0">
              <div v-for="order in sellerOrders" :key="order.id" class="mb-4 pb-3 border-bottom border-zinc-800">
                <div class="d-flex justify-content-between small mb-1">
                  <span class="text-zinc-500">ORDER_ID:</span>
                  <span class="font-mono">{{ order.id.slice(-8) }}</span>
                </div>
                <div class="mb-2">
                  <span class="text-zinc-500 small d-block">ITEMS:</span>
                  <ul class="list-unstyled ms-3">
                    <li v-for="item in order.items" :key="item.id" class="small text-zinc-400">
                      {{ item.name }} - {{ item.price.toFixed(2) }} IO$
                    </li>
                  </ul>
                </div>
                
                <div class="mt-3 d-flex gap-2">
                  <CButton v-if="order.status === 'paid'" color="info" size="sm" @click="handleStatusUpdate(order.id, 'shipped')" :disabled="isProcessing">MARK_SHIPPED</CButton>
                  <CButton v-if="order.status === 'shipped'" color="success" size="sm" @click="handleStatusUpdate(order.id, 'delivered')" :disabled="isProcessing">MARK_DELIVERED</CButton>
                </div>
              </div>
            </div>
            <div v-else class="text-center py-4 opacity-25">NO_INCOMING_ORDERS</div>
          </CCardBody>
        </CCard>

        <CCard class="bg-zinc-900 border-zinc-800 text-white mt-4">
          <CCardHeader class="font-black italic text-warning">PAYMENT_ACCEPTANCE</CCardHeader>
          <CCardBody>
            <label class="d-flex align-items-start gap-2">
              <input
                v-model="acceptFiatOnly"
                type="checkbox"
                :disabled="isSavingPaymentAcceptance || !hasLinkedFiatBank"
                @change="savePaymentAcceptance"
              />
              <span>Accept USD only by fiat bank-to-bank transfer</span>
            </label>
            <p class="small text-zinc-400 mt-2 mb-0">
              Both the buyer and this entity must have a fiat bank account linked. Transfers are
              completed outside Iopic.
            </p>
            <p v-if="!hasLinkedFiatBank" class="small text-warning mt-2 mb-0">
              Link this entity's bank account before enabling fiat-only acceptance.
            </p>
            <p v-if="paymentAcceptanceError" class="small text-danger mt-2 mb-0">
              {{ paymentAcceptanceError }}
            </p>
          </CCardBody>
        </CCard>
      </CCol>
    </CRow>
  </CContainer>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue';
import { db, auth } from '../firebase';
import { collection, query, onSnapshot, doc, getDoc, setDoc, updateDoc, where, serverTimestamp, type Unsubscribe } from 'firebase/firestore';
import { useErrorStore } from '@/stores/error';
import { useSuccessStore } from '@/stores/success';
import type { EntityPaymentAcceptance } from '../services/ValueMesh';
import type { Order } from '@/types/order';

const sellerOrders = ref<Order[]>([]);
const isProcessing = ref(false);
const userEquity = ref(0);
const errorStore = useErrorStore();
const successStore = useSuccessStore();
const acceptFiatOnly = ref(false);
const hasLinkedFiatBank = ref(false);
const isSavingPaymentAcceptance = ref(false);
const paymentAcceptanceError = ref<string | null>(null);

let ordersUnsubscribe: Unsubscribe | null = null;

const initSubstrates = () => {
  const user = auth.currentUser;
  if (!user) return;

  void getDoc(doc(db, 'users', user.uid)).then((snapshot) => {
    const userData = snapshot.data() || {};
    acceptFiatOnly.value = userData.paymentAcceptance === 'FIAT_BANK_TRANSFER_ONLY';
    hasLinkedFiatBank.value = Array.isArray(userData.linkedBanks) && userData.linkedBanks.some(
      (bank: { status?: string; accountId?: string }) =>
        bank.status === 'active' && Boolean(bank.accountId)
    );
  }).catch(() => {
    paymentAcceptanceError.value = 'Could not load this entity payment setting.';
  });

  ordersUnsubscribe = onSnapshot(
    query(collection(db, 'orders'), where('sellerID', '==', user.uid)),
    (snapshot) => {
      sellerOrders.value = snapshot.docs.map(d => ({ id: d.id, ...d.data() } as Order));
    },
    (err) => {
      console.error('Subscription Fracture:', err);
      errorStore.setGlobalError('Failed to synchronize order substrate.');
    }
  );
};

const savePaymentAcceptance = async () => {
  const user = auth.currentUser;
  if (!user) return;

  if (acceptFiatOnly.value && !hasLinkedFiatBank.value) {
    acceptFiatOnly.value = false;
    paymentAcceptanceError.value = 'Link a fiat bank account before enabling this option.';
    return;
  }

  isSavingPaymentAcceptance.value = true;
  paymentAcceptanceError.value = null;
  const paymentAcceptance: EntityPaymentAcceptance = acceptFiatOnly.value
    ? 'FIAT_BANK_TRANSFER_ONLY'
    : 'IO_ONLY';

  try {
    await setDoc(doc(db, 'users', user.uid), { paymentAcceptance }, { merge: true });
  } catch {
    acceptFiatOnly.value = !acceptFiatOnly.value;
    paymentAcceptanceError.value = 'Could not save this entity payment setting.';
  } finally {
    isSavingPaymentAcceptance.value = false;
  }
};

const handleStatusUpdate = async (orderId: string, newStatus: Order['status']) => {
  isProcessing.value = true;
  try {
    await updateDoc(doc(db, 'orders', orderId), {
      status: newStatus,
      updatedAt: serverTimestamp()
    });
    successStore.setSuccessMessage(`ORDER ${orderId.slice(-4)}: TRANSITIONED TO ${newStatus.toUpperCase()}`);
  } catch (err) {
    errorStore.setGlobalError('SYNCHRONIZATION_FAILED: Verify network stability.');
  } finally {
    isProcessing.value = false;
  }
};

onMounted(initSubstrates);
onUnmounted(() => ordersUnsubscribe?.());
</script>