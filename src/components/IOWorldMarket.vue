<template>
  <div class="io-world-market-shell">
    <header class="market-header">
      <div>
        <p class="eyebrow">IO WORLD / MARKET</p>
        <h2>IO_WORLD_MARKET</h2>
      </div>

      <div class="header-actions">
        <div class="balance-badge">
          <span>VAULT</span>
          <strong>{{ formatIoBalance(walletBalance) }} IO$</strong>
        </div>
        <button type="button" class="primary-button" @click="showListingForm = !showListingForm">
          {{ showListingForm ? 'CLOSE' : 'LIST_ASSET' }}
        </button>
      </div>
    </header>

    <div class="market-toolbar">
      <label class="search-box">
        <span>SEARCH</span>
        <input v-model="searchTerm" type="search" placeholder="Search assets, sellers, or tags" />
      </label>

      <label class="filter-box">
        <span>CATEGORY</span>
        <select v-model="activeCategory">
          <option value="All">All</option>
          <option v-for="category in categories" :key="category" :value="category">
            {{ category }}
          </option>
        </select>
      </label>
    </div>

    <section class="stats-grid">
      <article class="stat-card">
        <span class="stat-label">Listings</span>
        <strong>{{ listings.length }}</strong>
      </article>
      <article class="stat-card">
        <span class="stat-label">Market volume</span>
        <strong>{{ formatIoBalance(totalVolume) }} IO$</strong>
      </article>
      <article class="stat-card">
        <span class="stat-label">Avg. price</span>
        <strong>{{ formatIoBalance(avgPrice) }} IO$</strong>
      </article>
      <article class="stat-card">
        <span class="stat-label">Recent orders</span>
        <strong>{{ orders.length }}</strong>
      </article>
    </section>

    <div class="content-grid">
      <section class="catalog-panel">
        <div v-if="showListingForm" class="listing-form">
          <div class="card-title-row">
            <h3>LIST_NEW_ASSET</h3>
          </div>

          <div class="field-grid">
            <label>
              <span>Name</span>
              <input v-model="draft.name" type="text" placeholder="Quantum Relay Node" />
            </label>

            <label>
              <span>Category</span>
              <select v-model="draft.category">
                <option v-for="category in categoryOptions" :key="category" :value="category">
                  {{ category }}
                </option>
              </select>
            </label>

            <label>
              <span>Price (IO$)</span>
              <input v-model.number="draft.price" type="number" min="1" step="10" />
            </label>

            <label>
              <span>Stock</span>
              <input v-model.number="draft.stock" type="number" min="1" step="1" />
            </label>
          </div>

          <label>
            <span>Description</span>
            <textarea v-model="draft.description" rows="3" placeholder="Describe the asset, use case, and delivery terms." />
          </label>

          <label>
            <span>Tags</span>
            <input v-model="draft.tagsInput" type="text" placeholder="mesh, node, sovereign" />
          </label>

          <div class="form-actions">
            <button type="button" class="secondary-button" @click="showListingForm = false">CANCEL</button>
            <button type="button" class="primary-button" @click="submitListing">PUBLISH</button>
          </div>
        </div>

        <div class="market-grid">
          <article v-for="item in filteredItems" :key="item.id" class="market-card" :class="{ active: selectedItem?.id === item.id }" @click="selectedId = item.id">
            <div class="card-image" :style="{ background: item.image }">
              <span class="card-tag">{{ item.category }}</span>
            </div>

            <div class="card-body">
              <div class="card-head">
                <div>
                  <h3>{{ item.name }}</h3>
                  <p>{{ item.seller }}</p>
                </div>
                <span class="rating">★ {{ item.rating.toFixed(1) }}</span>
              </div>

              <p class="description">{{ item.description }}</p>

              <div class="meta-row">
                <span>{{ item.stock }} in stock</span>
                <span>{{ item.tags.slice(0, 2).join(' · ') }}</span>
              </div>

              <div class="price-row">
                <strong>{{ formatIoBalance(item.price) }} IO$</strong>
                <button type="button" class="secondary-button small-button" @click.stop="purchaseItem(item)">BUY</button>
              </div>
            </div>
          </article>
        </div>
      </section>

      <aside class="side-panel">
        <div class="selection-card">
          <div class="card-title-row">
            <h3>{{ selectedItem ? 'ASSET_DETAIL' : 'NO_SELECTION' }}</h3>
          </div>

          <template v-if="selectedItem">
            <div class="detail-header">
              <div class="detail-avatar" :style="{ background: selectedItem.image }">{{ selectedItem.name.slice(0, 1).toUpperCase() }}</div>
              <div>
                <strong>{{ selectedItem.name }}</strong>
                <small>{{ selectedItem.seller }}</small>
              </div>
            </div>

            <div class="detail-price">
              <span>Price</span>
              <strong>{{ formatIoBalance(selectedItem.price) }} IO$</strong>
            </div>

            <ul class="detail-metrics">
              <li><span>Category</span><strong>{{ selectedItem.category }}</strong></li>
              <li><span>Inventory</span><strong>{{ selectedItem.stock }}</strong></li>
              <li><span>Performance</span><strong>{{ selectedItem.rating.toFixed(1) }}/5</strong></li>
              <li><span>Tags</span><strong>{{ selectedItem.tags.join(', ') }}</strong></li>
            </ul>

            <button type="button" class="primary-button full-width" @click="purchaseItem(selectedItem)">
              PAY WITH IO$
            </button>
          </template>
        </div>

        <div class="ledger-card">
          <div class="card-title-row">
            <h3>LEDGER</h3>
          </div>

          <ul class="ledger-list">
            <li v-for="entry in orders" :key="entry.id">
              <div>
                <strong>{{ entry.item }}</strong>
                <small>{{ entry.seller }} → {{ entry.buyer }}</small>
              </div>
              <span>{{ formatIoBalance(entry.price) }} IO$</span>
            </li>
          </ul>
        </div>
      </aside>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from 'vue';
import { onAuthStateChanged } from 'firebase/auth';
import {
  addDoc,
  collection,
  doc,
  onSnapshot,
  orderBy,
  query,
  runTransaction,
  serverTimestamp,
  updateDoc,
  type DocumentData,
} from 'firebase/firestore';
import { auth, db } from '@/firebase';

type MarketListing = {
  id: string;
  name: string;
  category: string;
  description: string;
  seller: string;
  sellerId?: string | null;
  price: number;
  stock: number;
  rating: number;
  image: string;
  tags: string[];
  createdAt: string;
};

type LedgerEntry = {
  id: string;
  item: string;
  buyer: string;
  seller: string;
  price: number;
  paidAt: string;
};

const categoryOptions = ['Infrastructure', 'Access', 'Energy', 'Services', 'Synths'];
const walletBalance = ref(0);
const searchTerm = ref('');
const activeCategory = ref('All');
const showListingForm = ref(false);
const selectedId = ref<string | null>(null);
const listings = ref<MarketListing[]>([]);
const orders = ref<LedgerEntry[]>([]);
const currentUserId = ref<string | null>(null);

const formatIoBalance = (value: number) => new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 }).format(value);

const readMarketListings = () => {
  const marketRef = query(collection(db, 'marketplace'), orderBy('createdAt', 'desc'));
  return onSnapshot(marketRef, (snapshot) => {
    const nextListings = snapshot.docs.map((entry) => {
      const data = entry.data() as DocumentData;
      return {
        id: entry.id,
        name: data.name || 'Untitled asset',
        category: data.category || 'Infrastructure',
        description: data.description || 'No description yet.',
        seller: data.seller || 'IO World',
        sellerId: data.sellerId || null,
        price: Number(data.price || 0),
        stock: Number(data.stock || 0),
        rating: Number(data.rating || 4.5),
        image: data.image || 'linear-gradient(135deg, rgba(14,165,233,.9), rgba(15,23,42,.9))',
        tags: Array.isArray(data.tags) ? data.tags : ['market'],
        createdAt: data.createdAt && typeof data.createdAt.toDate === 'function'
          ? data.createdAt.toDate().toISOString()
          : String(data.createdAt || new Date().toISOString()),
      } satisfies MarketListing;
    });

    listings.value = nextListings;
    if (!selectedId.value && nextListings[0]) {
      selectedId.value = nextListings[0].id;
    }
  });
};

const readMarketLedger = () => {
  const ledgerRef = query(collection(db, 'marketplace-orders'), orderBy('paidAt', 'desc'));
  return onSnapshot(ledgerRef, (snapshot) => {
    orders.value = snapshot.docs.map((entry) => {
      const data = entry.data() as DocumentData;
      return {
        id: entry.id,
        item: data.item || 'Market order',
        buyer: data.buyer || 'IO Buyer',
        seller: data.seller || 'Marketplace',
        price: Number(data.price || 0),
        paidAt: data.paidAt && typeof data.paidAt.toDate === 'function'
          ? data.paidAt.toDate().toISOString()
          : String(data.paidAt || new Date().toISOString()),
      } satisfies LedgerEntry;
    });
  });
};

let unsubscribeMarket: (() => void) | null = null;
let unsubscribeLedger: (() => void) | null = null;
let unsubscribeVault: (() => void) | null = null;

onMounted(() => {
  unsubscribeMarket = readMarketListings();
  unsubscribeLedger = readMarketLedger();

  onAuthStateChanged(auth, (user) => {
    currentUserId.value = user?.uid || null;

    if (unsubscribeVault) {
      unsubscribeVault();
      unsubscribeVault = null;
    }

    if (!user) {
      walletBalance.value = 0;
      return;
    }

    const vaultRef = doc(db, 'users', user.uid, 'vault', 'current');
    unsubscribeVault = onSnapshot(vaultRef, (snapshot) => {
      const data = snapshot.data() as DocumentData | undefined;
      walletBalance.value = Number(data?.balance || 0);
    });
  });
});

onUnmounted(() => {
  unsubscribeMarket?.();
  unsubscribeLedger?.();
  unsubscribeVault?.();
});

const categories = computed(() => ['All', ...new Set(listings.value.map((item) => item.category))]);
const filteredItems = computed(() => {
  const query = searchTerm.value.trim().toLowerCase();

  return listings.value.filter((item) => {
    const matchesCategory = activeCategory.value === 'All' || item.category === activeCategory.value;
    const haystack = `${item.name} ${item.description} ${item.seller} ${item.tags.join(' ')}`.toLowerCase();
    const matchesQuery = !query || haystack.includes(query);
    return matchesCategory && matchesQuery;
  });
});

const selectedItem = computed(() => listings.value.find((item) => item.id === selectedId.value) || filteredItems.value[0] || null);
const totalVolume = computed(() => listings.value.reduce((sum, item) => sum + item.price, 0));
const avgPrice = computed(() => (listings.value.length ? totalVolume.value / listings.value.length : 0));

const draft = ref({
  name: '',
  category: categoryOptions[0],
  description: '',
  price: 200,
  stock: 1,
  tagsInput: '',
});

const purchaseItem = async (item: MarketListing | null) => {
  if (!item) {
    return;
  }

  if (!currentUserId.value) {
    alert('Sign in to purchase assets from the IO World Market.');
    return;
  }

  if (walletBalance.value < item.price) {
    alert('Insufficient IO$ balance in the vault to complete this purchase.');
    return;
  }

  try {
    await runTransaction(db, async (transaction) => {
      const buyerRef = doc(db, 'users', currentUserId.value!, 'vault', 'current');
      const buyerSnap = await transaction.get(buyerRef);
      const buyerData = buyerSnap.data() as DocumentData | undefined;
      const buyerBalance = Number(buyerData?.balance || 0);

      if (buyerBalance < item.price) {
        throw new Error('INSUFFICIENT_IO_BALANCE');
      }

      const sellerRef = item.sellerId ? doc(db, 'users', item.sellerId, 'vault', 'current') : null;
      const sellerSnap = sellerRef ? await transaction.get(sellerRef) : null;
      const sellerBalance = sellerRef && sellerSnap && sellerSnap.exists() ? Number((sellerSnap.data() as DocumentData | undefined)?.balance || 0) : 0;

      transaction.update(buyerRef, {
        balance: buyerBalance - item.price,
        updatedAt: serverTimestamp(),
      });

      if (sellerRef) {
        transaction.update(sellerRef, {
          balance: sellerBalance + item.price,
          updatedAt: serverTimestamp(),
        });
      }

      transaction.set(doc(collection(db, 'marketplace-orders')), {
        item: item.name,
        buyer: currentUserId.value,
        seller: item.seller,
        price: item.price,
        paidAt: serverTimestamp(),
      });

      transaction.update(doc(db, 'marketplace', item.id), {
        stock: Math.max(0, Number(item.stock || 0) - 1),
        updatedAt: serverTimestamp(),
      });
    });

    selectedId.value = item.id;
  } catch (error) {
    console.error('[IOWorldMarket] Purchase failed:', error);
    alert(error instanceof Error ? error.message : 'Purchase failed.');
  }
};

const submitListing = async () => {
  const cleanName = draft.value.name.trim();
  const cleanDescription = draft.value.description.trim();

  if (!cleanName || !cleanDescription) {
    alert('A listing name and description are required before publishing.');
    return;
  }

  try {
    await addDoc(collection(db, 'marketplace'), {
      name: cleanName,
      category: draft.value.category,
      description: cleanDescription,
      seller: currentUserId.value ? 'Ime Sovereign' : 'IO World',
      sellerId: currentUserId.value || null,
      price: Math.max(1, Number(draft.value.price) || 1),
      stock: Math.max(1, Number(draft.value.stock) || 1),
      rating: 4.8,
      image: 'linear-gradient(135deg, rgba(96,165,250,.9), rgba(30,41,59,.92))',
      tags: draft.value.tagsInput
        .split(',')
        .map((tag) => tag.trim())
        .filter(Boolean)
        .slice(0, 5) || ['market', 'sovereign'],
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    showListingForm.value = false;
    draft.value = {
      name: '',
      category: categoryOptions[0],
      description: '',
      price: 200,
      stock: 1,
      tagsInput: '',
    };
  } catch (error) {
    console.error('[IOWorldMarket] Listing failed:', error);
    alert('Unable to publish the asset right now.');
  }
};
</script>

<style scoped>
.io-world-market-shell {
  display: flex;
  flex-direction: column;
  gap: 24px;
  padding: 24px;
  min-height: 100%;
  background: radial-gradient(circle at top, rgba(14, 165, 233, 0.18), transparent 30%), rgba(2, 6, 23, 0.96);
  color: #edf6ff;
}

.market-header,
.market-toolbar,
.stats-grid,
.content-grid {
  width: min(1280px, 100%);
  margin: 0 auto;
}

.market-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
}

.eyebrow {
  margin: 0 0 8px;
  color: #67e8f9;
  letter-spacing: 0.18em;
  font-size: 0.72rem;
  text-transform: uppercase;
}

.market-header h2 {
  margin: 0;
  letter-spacing: 0.12em;
  font-size: clamp(1.8rem, 4vw, 3rem);
}

.header-actions {
  display: flex;
  align-items: center;
  gap: 12px;
}

.balance-badge {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 2px;
  padding: 0.8rem 1rem;
  border: 1px solid rgba(103, 232, 249, 0.24);
  border-radius: 14px;
  background: rgba(15, 23, 42, 0.7);
}

.balance-badge span {
  text-transform: uppercase;
  letter-spacing: 0.1em;
  font-size: 0.68rem;
  color: #93c5fd;
}

.balance-badge strong {
  font-size: 1.1rem;
}

.market-toolbar {
  display: grid;
  grid-template-columns: minmax(0, 1.5fr) minmax(220px, 0.6fr);
  gap: 14px;
}

.search-box,
.filter-box,
.field-grid label,
.listing-form label {
  display: flex;
  flex-direction: column;
  gap: 8px;
  color: #dbeafe;
}

.search-box span,
.filter-box span,
.field-grid label span,
.listing-form label span {
  letter-spacing: 0.12em;
  text-transform: uppercase;
  font-size: 0.7rem;
  color: #93c5fd;
}

input,
select,
textarea,
button {
  font: inherit;
}

input,
select,
textarea {
  width: 100%;
  border: 1px solid rgba(103, 232, 249, 0.22);
  background: rgba(15, 23, 42, 0.8);
  color: #f8fbff;
  border-radius: 14px;
  padding: 0.8rem 1rem;
}

textarea {
  resize: vertical;
  min-height: 90px;
}

.primary-button,
.secondary-button {
  border: none;
  border-radius: 12px;
  padding: 0.8rem 1.2rem;
  cursor: pointer;
  transition: transform 0.2s ease, box-shadow 0.2s ease;
}

.primary-button {
  background: linear-gradient(135deg, rgba(34, 211, 238, 0.9), rgba(14, 165, 233, 0.9));
  color: #02131d;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.secondary-button {
  background: rgba(15, 23, 42, 0.85);
  color: #e0f2fe;
  border: 1px solid rgba(103, 232, 249, 0.18);
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.primary-button:hover,
.secondary-button:hover {
  transform: translateY(-1px);
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 16px;
}

.stat-card {
  background: rgba(8, 15, 25, 0.88);
  border: 1px solid rgba(103, 232, 249, 0.18);
  border-radius: 18px;
  padding: 18px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.stat-label {
  color: #93c5fd;
  text-transform: uppercase;
  letter-spacing: 0.12em;
  font-size: 0.68rem;
}

.stat-card strong {
  font-size: clamp(1.2rem, 2vw, 2rem);
}

.content-grid {
  display: grid;
  grid-template-columns: minmax(0, 1.6fr) minmax(320px, 0.9fr);
  gap: 24px;
}

.catalog-panel,
.selection-card,
.ledger-card,
.listing-form {
  background: rgba(8, 15, 25, 0.88);
  border: 1px solid rgba(103, 232, 249, 0.18);
  border-radius: 20px;
  padding: 18px;
}

.market-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
  gap: 18px;
  margin-top: 20px;
}

.market-card {
  display: flex;
  flex-direction: column;
  overflow: hidden;
  border-radius: 18px;
  border: 1px solid rgba(103, 232, 249, 0.18);
  background: rgba(15, 23, 42, 0.8);
  cursor: pointer;
  transition: border-color 0.2s ease, transform 0.2s ease;
}

.market-card.active {
  border-color: rgba(34, 211, 238, 0.9);
  box-shadow: 0 0 20px rgba(34, 211, 238, 0.12);
}

.market-card:hover {
  transform: translateY(-2px);
}

.card-image {
  height: 160px;
  position: relative;
  display: flex;
  align-items: flex-start;
  justify-content: flex-start;
  padding: 16px;
}

.card-tag {
  border-radius: 999px;
  padding: 0.4rem 0.7rem;
  background: rgba(2, 6, 23, 0.35);
  border: 1px solid rgba(255, 255, 255, 0.1);
  font-size: 0.62rem;
  letter-spacing: 0.12em;
  text-transform: uppercase;
}

.card-body {
  display: flex;
  flex-direction: column;
  gap: 14px;
  padding: 18px;
}

.card-head {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 12px;
}

.card-head h3 {
  margin: 0;
  font-size: 1.2rem;
}

.card-head p {
  margin: 4px 0 0;
  color: #cbd5e1;
  font-size: 0.82rem;
}

.rating {
  color: #fbbf24;
  font-size: 0.8rem;
}

.description {
  margin: 0;
  color: #dbeafe;
  line-height: 1.5;
}

.meta-row,
.price-row,
.detail-price,
.detail-metrics li,
.card-title-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.meta-row {
  color: #7dd3fc;
  font-size: 0.75rem;
  text-transform: uppercase;
  letter-spacing: 0.08em;
}

.price-row {
  margin-top: auto;
}

.price-row strong,
.detail-price strong {
  font-size: 1.2rem;
}

.small-button {
  padding: 0.55rem 0.9rem;
  font-size: 0.7rem;
}

.side-panel {
  display: grid;
  gap: 18px;
  align-content: start;
}

.card-title-row h3 {
  margin: 0;
  font-size: 0.82rem;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: #93c5fd;
}

.detail-header {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-top: 18px;
  margin-bottom: 18px;
}

.detail-avatar {
  width: 56px;
  height: 56px;
  display: grid;
  place-items: center;
  border-radius: 16px;
  font-weight: 700;
  background: linear-gradient(135deg, rgba(34,211,238,.8), rgba(14,116,144,.8));
  color: #02131d;
}

.detail-header strong,
.detail-header small {
  display: block;
}

.detail-header small {
  color: #cbd5e1;
}

.detail-price {
  margin-bottom: 18px;
  padding: 12px 0;
  border-top: 1px solid rgba(103, 232, 249, 0.12);
  border-bottom: 1px solid rgba(103, 232, 249, 0.12);
}

.detail-metrics {
  list-style: none;
  padding: 0;
  margin: 0 0 18px;
  display: grid;
  gap: 10px;
}

.detail-metrics li {
  padding-bottom: 8px;
  border-bottom: 1px solid rgba(103, 232, 249, 0.08);
}

.detail-metrics span {
  color: #93c5fd;
  text-transform: uppercase;
  letter-spacing: 0.1em;
  font-size: 0.68rem;
}

.full-width {
  width: 100%;
}

.listing-form {
  margin-bottom: 18px;
}

.field-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 14px;
  margin: 18px 0;
}

.form-actions {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  margin-top: 18px;
}

.ledger-list {
  list-style: none;
  padding: 0;
  margin: 18px 0 0;
  display: grid;
  gap: 12px;
}

.ledger-list li {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 12px 0;
  border-bottom: 1px solid rgba(103, 232, 249, 0.08);
}

.ledger-list strong,
.ledger-list small {
  display: block;
}

.ledger-list small {
  margin-top: 4px;
  color: #cbd5e1;
}

@media (max-width: 900px) {
  .content-grid,
  .stats-grid,
  .market-toolbar,
  .field-grid {
    grid-template-columns: 1fr;
  }

  .market-header {
    flex-direction: column;
    align-items: flex-start;
  }

  .header-actions {
    width: 100%;
    justify-content: space-between;
  }
}
</style>
