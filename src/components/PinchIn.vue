<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { httpsCallable } from 'firebase/functions';
import { auth, functions } from '@/firebase';
import { useBankLinkingStore } from '@/stores/bankLinking';
import { getPinchInItem, PINCH_IN_CATALOG } from '../../functions/src/pinchInCatalog';
import cgffImage from '@/assets/images/cgff.jpg';
import ffsImage from '@/assets/images/ffs.jpg';
import coffeeImage from '@/assets/images/coffee.jpg';
import lunchImage from '@/assets/images/lunch.jpg';
import dinnerImage from '@/assets/images/dinner.jpg';
import nightOutImage from '@/assets/images/night_out.jpg';

interface CheckoutItem {
  id?: string | number;
  currency?: string;
  name?: string;
  description?: string;
  price?: number | string;
  amount?: number | string;
  priceId?: string;
  stripePriceId?: string;
  checkoutPriceId?: string;
  checkoutUrl?: string;
  paymentLink?: string;
  stripeCheckoutUrl?: string;
  url?: string;
  imageUrl?: string;
  category_image?: string;
  catabory_image?: string;
}

const defaultCatalog: CheckoutItem[] = [
  {
    id: PINCH_IN_CATALOG[0].id,
    name: 'Coffee',
    description: 'Support a quick coffee run and keep the momentum moving.',
    price: PINCH_IN_CATALOG[0].amountCents / 100,
    amount: PINCH_IN_CATALOG[0].amountCents / 100,
    currency: 'usd',
    category_image: coffeeImage,
    catabory_image: coffeeImage,
    imageUrl: coffeeImage,
    paymentLink: 'https://buy.stripe.com/4gMbJ10dDbeu2cVcFG3wQ01',
  },
  {
    id: PINCH_IN_CATALOG[1].id,
    name: 'Lunch',
    description: 'Cover a lunch contribution with one-tap support.',
    price: PINCH_IN_CATALOG[1].amountCents / 100,
    amount: PINCH_IN_CATALOG[1].amountCents / 100,
    currency: 'usd',
    category_image: lunchImage,
    catabory_image: lunchImage,
    imageUrl: lunchImage,
    paymentLink: 'https://buy.stripe.com/14A00jbWleqGeZHgVW3wQ02',
  },
  {
    id: PINCH_IN_CATALOG[2].id,
    name: 'Dinner',
    description: 'A simple dinner-level contribution for the mission.',
    price: PINCH_IN_CATALOG[2].amountCents / 100,
    amount: PINCH_IN_CATALOG[2].amountCents / 100,
    currency: 'usd',
    category_image: dinnerImage,
    catabory_image: dinnerImage,
    imageUrl: dinnerImage,
    paymentLink: 'https://buy.stripe.com/bJe5kD4tTgyOeZH9tu3wQ03',
  },
  {
    id: PINCH_IN_CATALOG[3].id,
    name: 'Night out',
    description: 'A bigger gesture for friends and family backing the launch.',
    price: PINCH_IN_CATALOG[3].amountCents / 100,
    amount: PINCH_IN_CATALOG[3].amountCents / 100,
    currency: 'usd',
    category_image: nightOutImage,
    catabory_image: nightOutImage,
    imageUrl: nightOutImage,
    paymentLink: 'https://buy.stripe.com/28E9ATaShdmC4l349a3wQ04',
  },
];

const props = withDefaults(defineProps<{
  item?: CheckoutItem | null;
  title?: string;
  buttonText?: string;
  closeLabel?: string;
}>(), {
  title: 'PinchIn',
  buttonText: 'Pinch In & Checkout',
  closeLabel: 'Close',
});

const emit = defineEmits<{
  (event: 'close'): void;
  (event: 'checkout-started', item: CheckoutItem): void;
  (event: 'checkout-failed', reason: string): void;
}>();

const isProcessing = ref(false);
const errorMessage = ref('');
const splashVisible = ref(true);
const splashFading = ref(false);
const activeItem = ref<CheckoutItem | null>(props.item ?? null);
const router = useRouter();
const route = useRoute();
let splashTimer: number | undefined;
const SPLASH_HOLD_MS = 2000;
const SPLASH_FADE_ANIMATION_MS = 1600;

const preloadImage = (src: string) => new Promise<void>((resolve) => {
  if (!src) {
    resolve();
    return;
  }

  const image = new Image();
  image.decoding = 'async';
  image.onload = () => resolve();
  image.onerror = () => resolve();
  image.src = src;
});

const waitForPageLoad = () => new Promise<void>((resolve) => {
  if (document.readyState === 'complete') {
    resolve();
    return;
  }
  window.addEventListener('load', () => resolve(), { once: true });
});

const waitForRender = () => new Promise<void>((resolve) => {
  if (typeof requestAnimationFrame !== 'undefined') {
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        resolve();
      });
    });
  } else {
    resolve();
  }
});

const preloadCriticalAssets = async () => {
  const sources = [...new Set([
    ffsImage,
    cgffImage,
    coffeeImage,
    lunchImage,
    dinnerImage,
    nightOutImage,
    ...defaultCatalog.map((item) => item.category_image || item.catabory_image || item.imageUrl || ''),
  ].filter((src): src is string => Boolean(src)))];

  await Promise.all(sources.map((src) => preloadImage(src)));

  if (document.fonts && 'ready' in document.fonts) {
    try {
      await document.fonts.ready;
    } catch {
      // fonts.ready not supported or failed, continue anyway
    }
  }

  await waitForRender();
};

const dismissSplash = () => {
  if (splashTimer) {
    window.clearTimeout(splashTimer);
  }

  splashFading.value = true;
  splashTimer = window.setTimeout(() => {
    splashVisible.value = false;
  }, SPLASH_FADE_ANIMATION_MS);
};

onMounted(() => {
  const startSplashSequence = async () => {
    try {
      await waitForPageLoad();
      await preloadCriticalAssets();
    } catch (error) {
      console.error('Splash preload error:', error);
    }

    if (splashTimer) {
      window.clearTimeout(splashTimer);
    }

    splashTimer = window.setTimeout(() => {
      dismissSplash();
    }, SPLASH_HOLD_MS);
  };

  void startSplashSequence();
});

onBeforeUnmount(() => {
  if (splashTimer) {
    window.clearTimeout(splashTimer);
  }
});
const bankStore = useBankLinkingStore();
const linkedBanks = computed(() => bankStore.linkedBanks.filter((bank) => bank.status === 'active' && bank.accountId));
const selectedBankId = ref('');
const billingName = ref(auth.currentUser?.displayName ?? '');
const achAuthorized = ref(false);
const paymentStatus = ref<'idle' | 'processing' | 'succeeded'>('idle');
const paymentAttemptId = ref('');
const selectedCatalogItem = computed(() => props.item ? undefined : getPinchInItem(activeItem.value?.id));
const formatUsd = (cents: number) =>
  new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(cents / 100);

watch(linkedBanks, (banks) => {
  if (!banks.some((bank) => bank.id === selectedBankId.value)) {
    selectedBankId.value = banks[0]?.id ?? '';
  }
}, { immediate: true });

watch(selectedBankId, () => {
  achAuthorized.value = false;
});

const itemList = computed(() => (props.item ? [props.item] : defaultCatalog));
const productName = computed(() => activeItem.value?.name || 'Selected item');
const productDescription = computed(() => activeItem.value?.description || `Secure checkout for ${productName.value}.`);
const itemPrice = computed(() => {
  const raw = activeItem.value?.price ?? activeItem.value?.amount ?? 0;
  const numeric = Number(raw);
  return Number.isFinite(numeric) ? numeric : 0;
});
const priceId = computed(() => activeItem.value?.priceId || activeItem.value?.stripePriceId || activeItem.value?.checkoutPriceId || '');
const directCheckoutUrl = computed(() =>
  activeItem.value?.checkoutUrl ||
  activeItem.value?.paymentLink ||
  activeItem.value?.stripeCheckoutUrl ||
  activeItem.value?.url ||
  '',
);
const currency = computed(() => {
  const maybeUsd = Number(itemPrice.value);
  return Number.isFinite(maybeUsd) && maybeUsd > 0 ? '$' : 'USD';
});

const normalizeCheckoutUrl = (payload: Record<string, any>) => {
  if (typeof payload?.url === 'string' && payload.url) return payload.url;
  if (typeof payload?.checkout_url === 'string' && payload.checkout_url) return payload.checkout_url;
  if (typeof payload?.sessionUrl === 'string' && payload.sessionUrl) return payload.sessionUrl;
  if (payload?.data && typeof payload.data.url === 'string') return payload.data.url;
  return '';
};

const getLoveLevel = (amountLike?: number | string) => {
  const value = Number(amountLike ?? 0);
  if (!Number.isFinite(value) || value <= 0) return 1;
  if (value >= 100) return 4;
  if (value >= 50) return 3;
  if (value >= 20) return 2;
  return 1;
};

const getLoveTag = (amountLike?: number | string) => '♥'.repeat(getLoveLevel(amountLike));

const getActionLabel = (item?: CheckoutItem | null) => {
  const itemName = item?.name?.toLowerCase() || '';
  if (itemName.includes('coffee')) return 'Send a little love';
  if (itemName.includes('lunch')) return 'Share a warm meal';
  if (itemName.includes('dinner')) return 'Fuel the mission';
  if (itemName.includes('night')) return 'Back the night';
  return 'Send a little love';
};

const selectItem = (item: CheckoutItem) => {
  activeItem.value = item;
  errorMessage.value = '';
  paymentStatus.value = 'idle';
  achAuthorized.value = false;
  paymentAttemptId.value = '';
};

const startCatalogPayment = async () => {
  const item = selectedCatalogItem.value;
  if (!item || !activeItem.value || isProcessing.value || paymentStatus.value !== 'idle') return;
  if (!auth.currentUser) {
    errorMessage.value = 'Please sign in before starting your contribution.';
    return;
  }
  if (!linkedBanks.value.some((bank) => bank.id === selectedBankId.value) || !billingName.value.trim() || !achAuthorized.value) {
    errorMessage.value = 'Select a linked bank, enter the account holder name, and authorize the direct debit.';
    return;
  }

  isProcessing.value = true;
  errorMessage.value = '';
  if (!paymentAttemptId.value) paymentAttemptId.value = window.crypto.randomUUID();
  try {
    const createPayment = httpsCallable(functions, 'createPinchInBankPaymentIntent');
    const result = await createPayment({
      itemId: item.id,
      bankId: selectedBankId.value,
      billingName: billingName.value.trim(),
      achAuthorized: true,
      paymentAttemptId: paymentAttemptId.value,
    });
    const data = result.data as { success?: boolean; status?: string };
    if (!data.success || (data.status !== 'succeeded' && data.status !== 'processing')) {
      throw new Error('The bank payment was not confirmed to have started.');
    }
    paymentStatus.value = data.status;
    emit('checkout-started', activeItem.value);
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Payment could not be started.';
    errorMessage.value = message;
    emit('checkout-failed', message);
  } finally {
    isProcessing.value = false;
  }
};

const proceedToDirectBank = async (itemOverride?: CheckoutItem) => {
  const selectedItem = itemOverride ?? activeItem.value ?? props.item ?? null;
  if (!selectedItem) {
    errorMessage.value = 'No item selected for direct bank checkout.';
    return;
  }

  activeItem.value = selectedItem;
  const item = selectedItem;

  if (!auth.currentUser) {
    errorMessage.value = 'Please sign in before starting your contribution.';
    return;
  }

  if (!linkedBanks.value.some((bank) => bank.id === selectedBankId.value) || !billingName.value.trim() || !achAuthorized.value) {
    errorMessage.value = 'Select a linked bank, enter the account holder name, and authorize the direct debit.';
    return;
  }

  isProcessing.value = true;
  errorMessage.value = '';

  try {
    if (!paymentAttemptId.value) paymentAttemptId.value = window.crypto.randomUUID();
    const createPayment = httpsCallable(functions, 'createPinchInBankPaymentIntent');
    const result = await createPayment({
      itemId: item.id,
      bankId: selectedBankId.value,
      billingName: billingName.value.trim(),
      achAuthorized: true,
      paymentAttemptId: paymentAttemptId.value,
    });
    const data = result.data as { success?: boolean; status?: string };
    if (!data.success || (data.status !== 'succeeded' && data.status !== 'processing')) {
      throw new Error('The direct bank payment was not confirmed to have started.');
    }
    paymentStatus.value = data.status;
    emit('checkout-started', selectedItem);
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Direct bank checkout failed.';
    errorMessage.value = message;
    emit('checkout-failed', message);
  } finally {
    isProcessing.value = false;
  }
};
</script>

<template>
  <div class="pinchin-page">
    <div v-if="splashVisible" class="cinematic-splash" aria-live="polite" aria-label="Loading cinematic splash">
      <div class="cinematic-splash-image" :style="{ backgroundImage: `url('${ffsImage}')` }"></div>
      <div class="cinematic-splash-overlay"></div>
      <div class="cinematic-splash-copy">
        <span class="cinematic-splash-kicker">Signal in motion</span>
        <h2>Friends & family</h2>
        <p>Initializing the next chapter…</p>
      </div>
    </div>

    <div v-if="!props.item" class="pinchin-catalog">
      <div class="pinchin-header" :style="{ backgroundImage: `url('${cgffImage}')` }">
        <div class="pinchin-header-overlay">
          <div class="pinchin-kicker">{{ title }}</div>
          <h1>Friends & family support</h1>
          <p>Choose a contribution and settle it through the direct bank rail.</p>
          <div class="pinchin-summary">
            <span>Small wins</span>
            <span>Big momentum</span>
          </div>
        </div>
      </div>

      <div class="pinchin-grid">
        <article v-for="item in itemList" :key="item.id ?? item.name" class="pinchin-card">
          <img v-if="item.category_image || item.catabory_image || item.imageUrl" :src="item.category_image || item.catabory_image || item.imageUrl" :alt="item.name || 'Support item'" class="pinchin-card-image" />

          <div class="pinchin-card-top">
            <span class="pinchin-tag" :aria-label="`${getLoveLevel(item.amount ?? item.price)} love hearts`" :title="`${getLoveLevel(item.amount ?? item.price)} love hearts`">{{ getLoveTag(item.amount ?? item.price) }}</span>
            <span class="pinchin-price">{{ item.amount ?? item.price ? `$${Number(item.amount ?? item.price).toLocaleString(undefined, { maximumFractionDigits: 2 })}` : '$0' }}</span>
          </div>
          <p v-if="route.query.checkout === 'returned'" class="pinchin-copy" role="status">You returned from the direct bank flow. Check your bank settlement status for confirmation.</p>
          <p v-else-if="route.query.checkout === 'cancelled'" class="pinchin-copy" role="status">Direct bank authorization was cancelled.</p>

          <h2>{{ item.name }}</h2>
          <p>{{ item.description || 'Secure support checkout.' }}</p>

          <button type="button" class="pinchin-action" @click="selectItem(item)">
            {{ getActionLabel(item) }}
          </button>
        </article>
      </div>
    </div>

    <div v-if="props.item || selectedCatalogItem" class="pinchin-backdrop" role="dialog" aria-modal="true" aria-labelledby="pinchin-title">
      <div class="pinchin-shell">
        <button type="button" class="pinchin-close" :disabled="isProcessing" @click="props.item ? emit('close') : activeItem = null" :aria-label="closeLabel">
          ×
        </button>

        <div class="pinchin-kicker">{{ title }}</div>
        <h3 id="pinchin-title">{{ productName }}</h3>

        <div class="pinchin-meta">
          <span class="pinchin-tag" v-if="activeItem" :aria-label="`${getLoveLevel(activeItem.amount ?? activeItem.price)} love hearts`" :title="`${getLoveLevel(activeItem.amount ?? activeItem.price)} love hearts`">{{ getLoveTag(activeItem.amount ?? activeItem.price) }}</span>
          <span class="pinchin-price">{{ currency }}{{ Number(itemPrice).toLocaleString(undefined, { maximumFractionDigits: 2 }) }}</span>
        </div>

        <img v-if="activeItem?.imageUrl" :src="activeItem.imageUrl" :alt="productName" class="pinchin-feature-image" />

        <p class="pinchin-copy">{{ productDescription }}</p>

        <template v-if="selectedCatalogItem">
          <div class="pinchin-field pinchin-readout">
            <span>Payment method</span>
            <div class="pinchin-readout-body">Direct bank transfer</div>
          </div>

          <label class="pinchin-field">
            <span>Selected bank</span>
            <select v-model="selectedBankId" :disabled="isProcessing || paymentStatus !== 'idle'">
              <option disabled value="">Select a linked bank</option>
              <option v-for="bank in linkedBanks" :key="bank.id" :value="bank.id">{{ bank.name }}</option>
            </select>
          </label>
          <p v-if="linkedBanks.length === 0" class="pinchin-copy">
            Link a bank before authorizing the direct transfer.
            <button type="button" class="pinchin-link" @click="router.push('/banking')">Link bank</button>
          </p>
          <label class="pinchin-field">
            <span>Account holder name</span>
            <input v-model.trim="billingName" type="text" autocomplete="name" :disabled="isProcessing || paymentStatus !== 'idle'" />
          </label>
          <label class="pinchin-consent">
            <input v-model="achAuthorized" type="checkbox" :disabled="isProcessing || paymentStatus !== 'idle'" />
            <span>I authorize a one-time direct bank debit of {{ formatUsd(selectedCatalogItem.amountCents) }} from the selected bank for this contribution.</span>
          </label>
          <div class="pinchin-totals">
            <div><span>Contribution</span><strong>{{ formatUsd(selectedCatalogItem.amountCents) }}</strong></div>
            <div><span>Settles via</span><strong>Direct bank</strong></div>
            <div><span>Total</span><strong>{{ formatUsd(selectedCatalogItem.amountCents) }}</strong></div>
          </div>
          <p v-if="paymentStatus === 'processing'" class="pinchin-copy" role="status">Your bank payment is processing and may take several business days to settle.</p>
          <p v-else-if="paymentStatus === 'succeeded'" class="pinchin-copy" role="status">Your contribution was paid. Thank you!</p>
        </template>

        <div v-if="errorMessage" class="pinchin-error" role="alert">
          {{ errorMessage }}
        </div>

        <button
          type="button"
          class="pinchin-action"
          :disabled="isProcessing || !activeItem || (!props.item && paymentStatus !== 'idle')"
          @click="props.item ? proceedToDirectBank(activeItem ?? undefined) : startCatalogPayment()"
        >
          <span v-if="isProcessing" class="pinchin-spinner" aria-hidden="true"></span>
          {{ isProcessing ? 'Starting secure checkout…' : getActionLabel(activeItem) }}
        </button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.cinematic-splash {
  position: fixed;
  inset: 0;
  z-index: 2000;
  display: grid;
  place-items: center;
  overflow: hidden;
  background: #020817;
  pointer-events: none;
  animation: cinematic-splash-fade 1.6s ease forwards;
}

.cinematic-splash-image,
.cinematic-splash-overlay {
  position: absolute;
  inset: -6%;
}

.cinematic-splash-image {
  background-size: cover;
  background-position: center;
  background-repeat: no-repeat;
  transform: scale(1.12);
  filter: saturate(1.3) brightness(0.45) contrast(1.1);
  animation: cinematic-zoom 2.2s cubic-bezier(0.23, 1, 0.32, 1) forwards;
}

.cinematic-splash-overlay {
  background:
    linear-gradient(180deg, rgba(2, 6, 23, 0.15), rgba(2, 6, 23, 0.78) 38%, rgba(2, 6, 23, 0.92)),
    radial-gradient(circle at 50% 20%, rgba(125, 211, 252, 0.18), transparent 30%),
    linear-gradient(135deg, rgba(148, 163, 184, 0.08), transparent 50%);
  animation: cinematic-overlay 2.2s ease forwards;
}

.cinematic-splash-copy {
  position: relative;
  z-index: 1;
  display: grid;
  gap: 0.5rem;
  justify-items: center;
  text-align: center;
  text-transform: uppercase;
  letter-spacing: 0.22em;
  color: #f8fafc;
  opacity: 0;
  transform: translateY(10px);
  animation: cinematic-copy 1.1s ease 0.35s forwards;
}

.cinematic-splash-kicker {
  color: rgba(125, 211, 252, 0.96);
  font-size: 0.64rem;
  font-weight: 700;
  text-shadow: 0 0 18px rgba(125, 211, 252, 0.6);
}

.cinematic-splash-copy h2 {
  margin: 0;
  font-size: clamp(2rem, 6vw, 4.8rem);
  line-height: 0.95;
  letter-spacing: -0.09em;
  text-transform: none;
  text-shadow: 0 12px 32px rgba(2, 6, 23, 0.9);
}

.cinematic-splash-copy p {
  margin: 0;
  font-size: 0.62rem;
  color: rgba(226, 232, 240, 0.94);
}

.pinchin-page {
  min-height: 100vh;
  padding: 2.5rem 1rem 3rem;
  background:
    radial-gradient(circle at top, rgba(34, 211, 238, 0.16), transparent 28%),
    linear-gradient(180deg, #020817, #0f172a 42%, #020817);
  color: #e2e8f0;
}

.pinchin-catalog {
  width: min(100%, 980px);
  margin: 0 auto;
}

.pinchin-header {
  margin-bottom: 1.5rem;
  position: relative;
  border-radius: 28px;
  overflow: hidden;
  background-size: cover;
  background-position: center;
  background-repeat: no-repeat;
  border: 1px solid rgba(125, 211, 252, 0.22);
  box-shadow: 0 18px 42px rgba(2, 6, 23, 0.28), 0 0 0 1px rgba(125, 211, 252, 0.08);
}

.pinchin-header::before {
  content: "";
  position: absolute;
  inset: 0;
  background: radial-gradient(circle at 18% 18%, rgba(125, 211, 252, 0.24), transparent 26%);
  pointer-events: none;
}

.pinchin-header-overlay {
  position: relative;
  z-index: 1;
  padding: 2.2rem 1.3rem 1.8rem;
  background:
    linear-gradient(135deg, rgba(2, 6, 23, 0.9), rgba(15, 23, 42, 0.6) 38%, rgba(15, 23, 42, 0.18)),
    radial-gradient(circle at top left, rgba(34, 211, 238, 0.2), transparent 30%),
    radial-gradient(circle at bottom right, rgba(244, 114, 182, 0.18), transparent 32%);
}

.pinchin-header h1 {
  margin: 0;
  font-size: clamp(2rem, 3vw, 3.2rem);
  letter-spacing: -0.07em;
  color: #f8fafc;
  text-transform: uppercase;
  text-shadow: 0 8px 24px rgba(2, 6, 23, 0.9), 0 0 24px rgba(34, 211, 238, 0.18);
  line-height: 0.96;
}

.pinchin-header p {
  margin: 0.8rem 0 0;
  color: #e2e8f0;
  font-size: 1rem;
  max-width: 38rem;
  text-shadow: 0 4px 18px rgba(2, 6, 23, 0.7);
}

.pinchin-summary {
  display: flex;
  align-items: center;
  gap: 0.55rem;
  margin-top: 1rem;
  flex-wrap: wrap;
}

.pinchin-summary span {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 0.38rem 0.72rem;
  border-radius: 999px;
  background: rgba(15, 23, 42, 0.42);
  border: 1px solid rgba(125, 211, 252, 0.22);
  color: #dbeafe;
  font-size: 0.66rem;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  box-shadow: inset 0 0 0 1px rgba(148, 163, 184, 0.08);
}

.pinchin-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  gap: 1rem;
}

.pinchin-card {
  position: relative;
  display: flex;
  flex: 1 1 0;
  flex-direction: column;
  gap: 0.8rem;
  padding: 0.95rem;
  border-radius: 18px;
  border: 1px solid rgba(125, 211, 252, 0.18);
  background: linear-gradient(180deg, rgba(15, 23, 42, 0.92), rgba(15, 23, 42, 0.82));
  box-shadow: 0 12px 30px rgba(2, 6, 23, 0.2), 0 0 0 1px rgba(125, 211, 252, 0.04);
  transition: transform 180ms ease, border-color 180ms ease, box-shadow 180ms ease;
  overflow: hidden;
}

.pinchin-card::before {
  content: "";
  position: absolute;
  inset: 0;
  background: linear-gradient(180deg, rgba(125, 211, 252, 0.06), transparent 18%, transparent 84%, rgba(236, 72, 153, 0.06));
  pointer-events: none;
}

.pinchin-card > * {
  position: relative;
  z-index: 1;
}

.pinchin-card-image,
.pinchin-feature-image {
  width: 100%;
  height: 190px;
  object-fit: cover;
  object-position: center;
  border-radius: 14px;
  border: 1px solid rgba(125, 211, 252, 0.16);
  background: rgba(15, 23, 42, 0.75);
  box-shadow: 0 12px 26px rgba(2, 6, 23, 0.18);
  filter: saturate(1.06) contrast(1.04) brightness(0.9);
}

.pinchin-feature-image {
  margin: 0 0 1rem;
  height: 260px;
}

.pinchin-card-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
}

.pinchin-card h2 {
  margin: 0;
  font-size: 1.45rem;
  color: #f8fafc;
  letter-spacing: -0.05em;
}

.pinchin-card p {
  margin: 0;
  color: #cbd5e1;
  line-height: 1.55;
}

.pinchin-card:hover .pinchin-card-image {
  filter: saturate(1.12) contrast(1.06) brightness(0.94);
}

.pinchin-backdrop {
  position: fixed;
  inset: 0;
  display: flex;
  align-items: safe center;
  justify-content: center;
  padding: 1rem;
  overflow-y: auto;
  background: rgba(2, 6, 23, 0.78);
  backdrop-filter: blur(6px);
  z-index: 1000;
}

.pinchin-shell {
  position: relative;
  width: min(100%, 460px);
  padding: 1.5rem;
  border-radius: 24px;
  border: 1px solid rgba(125, 211, 252, 0.22);
  background: linear-gradient(180deg, rgba(15, 23, 42, 0.96), rgba(8, 15, 24, 0.94));
  box-shadow: 0 30px 80px rgba(2, 6, 23, 0.5);
  color: #e2e8f0;
}

.pinchin-field {
  display: grid;
  gap: 0.4rem;
  margin: 1rem 0;
  color: #a5f3fc;
  font-size: 0.85rem;
}

.pinchin-field input,
.pinchin-field select {
  width: 100%;
  padding: 0.7rem;
  border: 1px solid rgba(125, 211, 252, 0.3);
  border-radius: 10px;
  background: #0f172a;
  color: #f8fafc;
  font: inherit;
}

.pinchin-consent {
  display: flex;
  align-items: flex-start;
  gap: 0.6rem;
  color: #cbd5e1;
  line-height: 1.5;
}

.pinchin-consent input {
  margin-top: 0.3rem;
}

.pinchin-totals {
  margin: 1rem 0;
}

.pinchin-totals div {
  display: flex;
  justify-content: space-between;
  gap: 1rem;
  padding: 0.4rem 0;
}

.pinchin-link {
  border: 0;
  background: transparent;
  color: #7dd3fc;
  text-decoration: underline;
  cursor: pointer;
}

.pinchin-close {
  position: absolute;
  top: 0.75rem;
  right: 0.85rem;
  width: 2.2rem;
  height: 2.2rem;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border: 1px solid rgba(148, 163, 184, 0.25);
  border-radius: 999px;
  background: rgba(15, 23, 42, 0.7);
  color: #f8fafc;
  font-size: 1.3rem;
  cursor: pointer;
}

.pinchin-kicker {
  margin: 0 0 0.7rem;
  color: #7dd3fc;
  font-size: 0.68rem;
  letter-spacing: 0.18em;
  text-transform: uppercase;
  text-shadow: 0 0 18px rgba(125, 211, 252, 0.35);
}

.pinchin-shell h3 {
  margin: 0;
  font-size: clamp(1.45rem, 2vw, 2rem);
  color: #f8fafc;
}

.pinchin-meta {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
  margin: 1rem 0 0.8rem;
}

.pinchin-tag {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.14rem;
  min-width: 4.2rem;
  padding: 0.42rem 0.75rem;
  border-radius: 999px;
  border: 1px solid rgba(251, 113, 133, 0.4);
  background: linear-gradient(135deg, rgba(190, 24, 93, 0.22), rgba(236, 72, 153, 0.12));
  color: #fda4af;
  font-size: 0.9rem;
  letter-spacing: 0.04em;
  line-height: 1;
  box-shadow: inset 0 0 0 1px rgba(253, 164, 175, 0.12), 0 8px 18px rgba(190, 24, 93, 0.12);
}

.pinchin-price {
  color: #f8fafc;
  font-size: 1.1rem;
  font-weight: 700;
}

.pinchin-copy {
  margin: 0 0 1rem;
  color: #cbd5e1;
  line-height: 1.6;
}

.pinchin-error {
  margin-bottom: 1rem;
  padding: 0.75rem 0.9rem;
  border-radius: 12px;
  background: rgba(127, 29, 29, 0.35);
  border: 1px solid rgba(248, 113, 113, 0.4);
  color: #fecaca;
  font-size: 0.8rem;
}

.pinchin-action {
  width: 100%;
  margin-top: auto;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.65rem;
  border: none;
  border-radius: 14px;
  background: linear-gradient(135deg, #67e8f9, #38bdf8);
  color: #082f49;
  font-weight: 800;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  padding: 0.9rem 1rem;
  cursor: pointer;
  box-shadow: 0 12px 24px rgba(34, 211, 238, 0.18);
  transition: transform 150ms ease, opacity 150ms ease, box-shadow 150ms ease;
}

.pinchin-action:disabled {
  opacity: 0.72;
  cursor: wait;
}

.pinchin-action:hover:not(:disabled),
.pinchin-action:focus-visible:not(:disabled) {
  transform: translateY(-1px);
  box-shadow: 0 18px 30px rgba(34, 211, 238, 0.26);
  outline: none;
}

.pinchin-card:hover {
  transform: translateY(-2px);
  border-color: rgba(125, 211, 252, 0.28);
  box-shadow: 0 16px 34px rgba(2, 6, 23, 0.24), 0 0 0 1px rgba(125, 211, 252, 0.08);
}

.pinchin-spinner {
  display: inline-block;
  width: 0.9rem;
  height: 0.9rem;
  border: 2px solid rgba(8, 47, 73, 0.4);
  border-top-color: rgba(8, 47, 73, 0.9);
  border-radius: 50%;
  animation: pinchin-spin 0.8s linear infinite;
}

@keyframes pinchin-spin {
  to { transform: rotate(360deg); }
}

@keyframes cinematic-zoom {
  0% {
    transform: scale(1.3) translate3d(0, 0, 0);
    filter: saturate(1.4) brightness(0.45) contrast(1.2) blur(0.5px);
    opacity: 0.9;
  }
  42% {
    transform: scale(1.16) translate3d(0, 0, 0);
    filter: saturate(1.25) brightness(0.48) contrast(1.1) blur(0.2px);
    opacity: 1;
  }
  100% {
    transform: scale(1.02) translate3d(0, 0, 0);
    filter: saturate(1.1) brightness(0.72) contrast(1.05) blur(0);
    opacity: 0.8;
  }
}

@keyframes cinematic-overlay {
  0% {
    opacity: 0.5;
  }
  62% {
    opacity: 0.88;
  }
  100% {
    opacity: 0.95;
  }
}

@keyframes cinematic-copy {
  0% {
    opacity: 0;
    transform: translateY(18px) scale(0.98);
  }
  100% {
    opacity: 1;
    transform: translateY(0) scale(1);
  }
}

@keyframes cinematic-splash-fade {
  0% {
    opacity: 1;
  }
  80% {
    opacity: 1;
  }
  100% {
    opacity: 0;
    visibility: hidden;
  }
}
</style>
