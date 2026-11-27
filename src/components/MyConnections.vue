<template>
  <div class="connections-page">
    <header class="connections-header">
      <div>
        <p class="eyebrow">MyWorld / mesh network</p>
        <h1>My Connections</h1>
      </div>
      <button class="primary-button" @click="showAddForm = true">Add connection</button>
    </header>

    <section class="toolbar">
      <label class="search-field">
        <span>Search</span>
        <input v-model="search" type="search" placeholder="Find by name or relationship" />
      </label>

      <div class="filter-row" aria-label="Filter connections by type">
        <button
          v-for="type in connectionTypes"
          :key="type"
          type="button"
          class="filter-pill"
          :class="{ active: selectedType === type }"
          @click="selectedType = type"
        >
          {{ type }}
        </button>
        <button type="button" class="filter-pill" :class="{ active: selectedType === 'All' }" @click="selectedType = 'All'">
          All
        </button>
      </div>
    </section>

    <section class="stats-grid">
      <article class="stat-card">
        <span class="stat-label">Total</span>
        <strong>{{ filteredConnections.length }}</strong>
      </article>
      <article class="stat-card">
        <span class="stat-label">Family</span>
        <strong>{{ countByType('Family') }}</strong>
      </article>
      <article class="stat-card">
        <span class="stat-label">Friends</span>
        <strong>{{ countByType('Friends') }}</strong>
      </article>
      <article class="stat-card">
        <span class="stat-label">Work</span>
        <strong>{{ countByType('Work') }}</strong>
      </article>
    </section>

    <section v-if="showAddForm" class="add-connection-panel">
      <h2>Add a connection</h2>
      <form class="connection-form" @submit.prevent="addConnection">
        <label>
          <span>Name</span>
          <input v-model="draft.name" type="text" required placeholder="Jamie Chen" />
        </label>
        <label>
          <span>Type</span>
          <select v-model="draft.type">
            <option v-for="type in connectionTypes" :key="type" :value="type">{{ type }}</option>
          </select>
        </label>
        <label>
          <span>Location</span>
          <input v-model="draft.location" type="text" placeholder="Cleveland, OH" />
        </label>
        <label>
          <span>Status</span>
          <select v-model="draft.status">
            <option value="online">Online</option>
            <option value="busy">Busy</option>
            <option value="offline">Offline</option>
          </select>
        </label>
        <div class="form-actions">
          <button type="submit" class="primary-button">Save</button>
          <button type="button" class="secondary-button" @click="showAddForm = false">Cancel</button>
        </div>
      </form>
    </section>

    <section v-if="filteredConnections.length" class="connection-grid">
      <article v-for="connection in filteredConnections" :key="connection.id" class="connection-card">
        <div class="avatar" :style="{ background: connectionColor(connection.type) }">
          {{ connection.name.charAt(0).toUpperCase() }}
        </div>

        <div class="card-body">
          <div class="title-row">
            <h3>{{ connection.name }}</h3>
            <span class="type-badge" :style="{ background: `${connectionColor(connection.type)}22`, color: connectionColor(connection.type) }">
              {{ connection.type }}
            </span>
          </div>

          <p class="meta-row">
            <span class="status-dot" :class="connection.status"></span>
            {{ statusLabelMap[connection.status] }}
          </p>

          <p class="location">{{ connection.location || 'Location not shared' }}</p>

          <div class="detail-row">
            <span>Trust {{ connection.trust }}</span>
            <span>{{ connection.lastSeen }}</span>
          </div>
        </div>

        <div class="card-actions">
          <button type="button" class="ghost-button" @click="messageConnection(connection)">Message</button>
          <button type="button" class="ghost-button danger" @click="removeConnection(connection.id)">Remove</button>
        </div>
      </article>
    </section>

    <section v-else class="empty-state">
      <h2>No matching connections</h2>
      <p>Try another relationship type or add a new network link.</p>
    </section>

    <section class="share-panel">
      <div class="share-header">
        <h2>My mesh ID</h2>
        <button type="button" class="secondary-button" @click="copyMeshId">Copy</button>
      </div>
      <qrcode-vue :value="meshId" :size="170" background="#fff" foreground="#101827" />
      <p>{{ meshId }}</p>
    </section>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from 'vue';
import { onAuthStateChanged } from 'firebase/auth';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
} from 'firebase/firestore';
import { useRouter } from 'vue-router';
import QrcodeVue from 'qrcode.vue';
import { auth, db } from '@/firebase';

type ConnectionType = 'Family' | 'Friends' | 'Work' | 'Partners' | 'Support' | 'Other';
type ConnectionStatus = 'online' | 'busy' | 'offline';

interface Connection {
  id: string;
  name: string;
  type: ConnectionType;
  status: ConnectionStatus;
  location: string;
  trust: number;
  lastSeen: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

const connectionTypes: ConnectionType[] = ['Family', 'Friends', 'Work', 'Partners', 'Support', 'Other'];
const router = useRouter();
const connections = ref<Connection[]>([]);
const search = ref('');
const selectedType = ref<ConnectionType | 'All'>('All');
const showAddForm = ref(false);
const meshId = ref('myworld://mesh/gh-8v42r');
const userId = ref<string | null>(null);
let unsubscribeConnections: (() => void) | undefined;

const draft = ref({
  name: '',
  type: 'Friends' as ConnectionType,
  location: '',
  status: 'online' as ConnectionStatus,
});

const filteredConnections = computed(() => {
  const term = search.value.trim().toLowerCase();

  return connections.value.filter((connection) => {
    const matchesType = selectedType.value === 'All' || connection.type === selectedType.value;
    const matchesTerm = !term || `${connection.name} ${connection.type} ${connection.location}`.toLowerCase().includes(term);
    return matchesType && matchesTerm;
  });
});

const countByType = (type: ConnectionType) =>
  connections.value.filter((connection) => connection.type === type).length;

const connectionColor = (type: ConnectionType) => {
  const palette: Record<ConnectionType, string> = {
    Family: '#7dd3fc',
    Friends: '#c084fc',
    Work: '#34d399',
    Partners: '#fbbf24',
    Support: '#f472b6',
    Other: '#94a3b8',
  };

  return palette[type];
};

const statusLabelMap: Record<ConnectionStatus, string> = {
  online: 'online',
  busy: 'busy',
  offline: 'offline',
};

const subscribeToConnections = () => {
  if (!userId.value) {
    connections.value = [];
    return;
  }

  unsubscribeConnections?.();

  const connectionCollection = collection(db, 'users', userId.value, 'connections');
  const q = query(connectionCollection, orderBy('createdAt', 'desc'));

  unsubscribeConnections = onSnapshot(q, (snapshot) => {
    connections.value = snapshot.docs.map((item) => ({
      id: item.id,
      name: item.data().name ?? 'Unknown contact',
      type: item.data().type ?? 'Other',
      status: item.data().status ?? 'offline',
      location: item.data().location ?? 'Location not shared',
      trust: Number(item.data().trust ?? 0),
      lastSeen: item.data().lastSeen ?? 'just now',
      createdAt: item.data().createdAt,
      updatedAt: item.data().updatedAt,
    } satisfies Connection));
  });
};

const addConnection = async () => {
  if (!draft.value.name.trim() || !userId.value) return;

  const payload = {
    name: draft.value.name.trim(),
    type: draft.value.type,
    status: draft.value.status,
    location: draft.value.location.trim() || 'Location not shared',
    trust: 88,
    lastSeen: 'just now',
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  await addDoc(collection(db, 'users', userId.value, 'connections'), payload);
  showAddForm.value = false;
  draft.value = {
    name: '',
    type: 'Friends',
    location: '',
    status: 'online',
  };
};

const removeConnection = async (id: string) => {
  if (!userId.value) return;
  await deleteDoc(doc(db, 'users', userId.value, 'connections', id));
};

const messageConnection = (connection: Connection) => {
  if (typeof window !== 'undefined') {
    window.alert(`Message ${connection.name} from your secure mesh network.`);
  }
};

const copyMeshId = async () => {
  if (typeof navigator !== 'undefined' && navigator.clipboard) {
    await navigator.clipboard.writeText(meshId.value);
  }
};

let authUnsubscribe: (() => void) | undefined;

onMounted(() => {
  authUnsubscribe = onAuthStateChanged(auth, (user) => {
    userId.value = user?.uid ?? null;
    subscribeToConnections();
  });
});

onUnmounted(() => {
  authUnsubscribe?.();
  unsubscribeConnections?.();
});

const updateConnectionStatus = async (connectionId: string, nextStatus: ConnectionStatus) => {
  if (!userId.value) return;

  await updateDoc(doc(db, 'users', userId.value, 'connections', connectionId), {
    status: nextStatus,
    updatedAt: serverTimestamp(),
  });
};

const handleMessageTap = () => {
  void router.push('/communication');
};
</script>

<style scoped>
:global(body) {
  background: #020817;
}

.connections-page {
  width: min(1100px, 100%);
  margin: 0 auto;
  padding: 2rem 1rem 3rem;
  color: #e2e8f0;
}

.connections-header,
.toolbar,
.stats-grid,
.connection-grid,
.share-panel,
.add-connection-panel {
  max-width: 1080px;
}

.connections-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  margin-bottom: 1.5rem;
}

.eyebrow {
  margin: 0 0 0.4rem;
  font-size: 0.7rem;
  letter-spacing: 0.18em;
  text-transform: uppercase;
  color: #7dd3fc;
}

h1, h2, h3, p {
  margin: 0;
}

h1 {
  font-size: clamp(2.2rem, 4vw, 3.3rem);
  font-weight: 900;
  letter-spacing: -0.04em;
}

.primary-button,
.secondary-button,
.ghost-button,
.filter-pill {
  border: 0;
  border-radius: 999px;
  cursor: pointer;
  transition: 0.2s ease all;
}

.primary-button {
  background: linear-gradient(135deg, #7dd3fc, #a5f3fc);
  color: #082f49;
  font-weight: 800;
  padding: 0.8rem 1.1rem;
}

.secondary-button {
  background: rgba(148, 163, 184, 0.12);
  color: #e2e8f0;
  border: 1px solid rgba(148, 163, 184, 0.22);
  padding: 0.7rem 1rem;
}

.toolbar {
  display: grid;
  gap: 1rem;
  margin-bottom: 1.5rem;
}

.search-field {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  color: #cbd5e1;
  font-size: 0.75rem;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.search-field input,
.connection-form input,
.connection-form select {
  width: 100%;
  padding: 0.8rem 0.9rem;
  border-radius: 14px;
  border: 1px solid rgba(148, 163, 184, 0.3);
  background: rgba(15, 23, 42, 0.8);
  color: #f8fafc;
}

.filter-row {
  display: flex;
  flex-wrap: wrap;
  gap: 0.65rem;
}

.filter-pill {
  background: rgba(15, 23, 42, 0.8);
  border: 1px solid rgba(148, 163, 184, 0.18);
  color: #dbeafe;
  padding: 0.55rem 0.9rem;
  font-size: 0.72rem;
  text-transform: uppercase;
  letter-spacing: 0.08em;
}

.filter-pill.active {
  background: linear-gradient(135deg, rgba(125, 211, 252, 0.18), rgba(165, 243, 252, 0.12));
  border-color: rgba(125, 211, 252, 0.3);
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(140px, 1fr));
  gap: 1rem;
  margin-bottom: 1.5rem;
}

.stat-card {
  background: rgba(15, 23, 42, 0.8);
  border: 1px solid rgba(148, 163, 184, 0.15);
  border-radius: 18px;
  padding: 1rem 1.1rem;
  display: flex;
  flex-direction: column;
  gap: 0.4rem;
}

.stat-label {
  color: #94a3b8;
  font-size: 0.7rem;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.stat-card strong {
  font-size: 1.8rem;
  font-weight: 900;
  letter-spacing: -0.04em;
}

.add-connection-panel,
.share-panel {
  background: rgba(15, 23, 42, 0.8);
  border: 1px solid rgba(148, 163, 184, 0.18);
  border-radius: 22px;
  padding: 1.2rem;
  margin-bottom: 1.5rem;
}

.connection-form {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
  gap: 1rem;
  margin-top: 1rem;
}

.connection-form label {
  display: flex;
  flex-direction: column;
  gap: 0.45rem;
  color: #cbd5e1;
  font-size: 0.76rem;
  letter-spacing: 0.06em;
  text-transform: uppercase;
}

.form-actions {
  display: flex;
  align-items: flex-end;
  gap: 0.75rem;
}

.connection-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
  gap: 1rem;
}

.connection-card {
  display: flex;
  flex-direction: column;
  gap: 1rem;
  padding: 1.1rem;
  background: rgba(15, 23, 42, 0.78);
  border: 1px solid rgba(148, 163, 184, 0.15);
  border-radius: 20px;
}

.avatar {
  display: grid;
  place-items: center;
  width: 3rem;
  height: 3rem;
  border-radius: 50%;
  font-weight: 800;
  color: #03131d;
  box-shadow: 0 0 18px rgba(125, 211, 252, 0.22);
}

.card-body {
  display: grid;
  gap: 0.5rem;
}

.title-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.7rem;
}

.title-row h3 {
  font-size: 1.15rem;
  font-weight: 800;
}

.type-badge {
  padding: 0.38rem 0.6rem;
  border-radius: 999px;
  font-size: 0.62rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.08em;
}

.meta-row,
.detail-row,
.location {
  color: #cbd5e1;
  font-size: 0.82rem;
}

.meta-row {
  display: inline-flex;
  align-items: center;
  gap: 0.45rem;
}

.status-dot {
  width: 0.6rem;
  height: 0.6rem;
  border-radius: 50%;
  display: inline-block;
}

.status-dot.online { background: #22c55e; }
.status-dot.busy { background: #fbbf24; }
.status-dot.offline { background: #94a3b8; }

.detail-row {
  display: flex;
  justify-content: space-between;
  gap: 0.5rem;
  border-top: 1px solid rgba(148, 163, 184, 0.12);
  padding-top: 0.7rem;
}

.card-actions {
  display: flex;
  gap: 0.7rem;
  margin-top: auto;
}

.ghost-button {
  background: rgba(148, 163, 184, 0.1);
  color: #f8fafc;
  border: 1px solid rgba(148, 163, 184, 0.16);
  padding: 0.7rem 0.9rem;
  flex: 1;
}

.ghost-button.danger {
  color: #fda4af;
}

.empty-state {
  background: rgba(15, 23, 42, 0.8);
  border: 1px solid rgba(148, 163, 184, 0.18);
  border-radius: 20px;
  padding: 2rem 1.2rem;
  text-align: center;
  color: #cbd5e1;
}

.share-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  margin-bottom: 1rem;
}

.share-panel p {
  margin-top: 1rem;
  font-size: 0.82rem;
  color: #cbd5e1;
  word-break: break-all;
}

@media (max-width: 640px) {
  .connections-header {
    flex-direction: column;
    align-items: flex-start;
  }

  .card-actions,
  .form-actions {
    flex-direction: column;
  }
}
</style>
