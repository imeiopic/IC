<template>
  <div class="groups-page">
    <header class="page-header">
      <div>
        <p class="eyebrow">My World / Group access</p>
        <h1>MY GROUPS</h1>
      </div>
      <div class="header-actions">
        <button class="secondary-button" @click="goTo('/mywifi')">SHARE_WIFI</button>
        <button class="secondary-button" @click="goTo('/mycontacts')">MY_CONTACTS</button>
        <button class="primary-button" @click="goTo('/create-group')">CREATE_GROUP</button>
        <button class="ghost-button" @click="goTo('/manage-groups')">MANAGE_GROUPS</button>
      </div>
    </header>

    <section class="summary-grid">
      <article class="panel wifi-panel">
        <div class="panel-label">My Wi‑Fi</div>
        <div class="wifi-name">{{ wifi.name }}</div>
        <div class="wifi-password-row">
          <span>{{ showPassword ? wifi.password : '••••••••' }}</span>
          <button class="link-button" type="button" @click="showPassword = !showPassword">
            {{ showPassword ? 'Hide' : 'Show' }}
          </button>
        </div>
        <button class="secondary-button" type="button" @click="goTo('/mywifi')">Open QR</button>
      </article>

      <article class="panel stats-panel">
        <div class="panel-label">Invite status</div>
        <div class="stat-metric">{{ invitedCount }}</div>
        <div class="stat-caption">Invitations sent</div>
      </article>
    </section>

    <section class="invite-panel">
      <div class="invite-header">
        <h2>People on my Wi‑Fi</h2>
        <button class="ghost-button" type="button" @click="sendBulkInvite">INVITE_ALL</button>
      </div>

      <div v-if="invitees.length" class="invite-list">
        <article v-for="person in invitees" :key="person.id" class="invite-card">
          <div class="avatar">{{ initials(person.name) }}</div>

          <div class="profile-copy">
            <h3>{{ person.name }}</h3>
            <p>{{ person.device }} · {{ person.status }}</p>
          </div>

          <button
            class="invite-button"
            :class="{ joined: person.status === 'joined' }"
            :disabled="person.status === 'joined' || person.status === 'invited'"
            type="button"
            @click="sendInvite(person.id)"
          >
            {{ person.status === 'joined' ? 'JOINED' : person.status === 'invited' ? 'INVITED' : 'SEND_INVITE' }}
          </button>
        </article>
      </div>

      <div v-else class="empty-state">
        No trusted people are connected to this Wi‑Fi yet.
      </div>
    </section>

    <section class="invite-panel contact-panel">
      <div class="invite-header">
        <h2>Invite from My Contacts</h2>
        <button class="ghost-button" type="button" @click="goTo('/mycontacts')">MANAGE_CONTACTS</button>
      </div>

      <div v-if="contactsLoading" class="empty-state">Loading contacts…</div>
      <div v-else-if="contactInviteOptions.length" class="invite-list">
        <article v-for="person in contactInviteOptions" :key="person.id" class="invite-card">
          <div class="avatar">{{ initials(person.name) }}</div>

          <div class="profile-copy">
            <h3>{{ person.name }}</h3>
            <p>{{ person.device }}</p>
          </div>

          <button
            class="invite-button"
            :class="{ joined: invitedContactIds.has(person.id) }"
            :disabled="invitedContactIds.has(person.id)"
            type="button"
            @click="sendContactInvite(person.id)"
          >
            {{ invitedContactIds.has(person.id) ? 'INVITED' : 'SEND_INVITE' }}
          </button>
        </article>
      </div>
      <div v-else class="empty-state">
        You have no saved contacts yet. Import from your device or add one manually.
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref, watch } from 'vue';
import { useRouter } from 'vue-router';
import { useAuth } from '@/composables/useAuth';
import { listenToContacts, type MyContact } from '@/utils/myContacts';

type InviteStatus = 'ready' | 'invited' | 'joined';

interface Invitee {
  id: number;
  name: string;
  device: string;
  status: InviteStatus;
}

const router = useRouter();
const { user } = useAuth();
const showPassword = ref(false);
const contacts = ref<MyContact[]>([]);
const contactsLoading = ref(false);
const invitedContactIds = ref<Set<string>>(new Set());

let unsubscribe: (() => void) | null = null;

const wifi = computed(() => ({
  name: import.meta.env.VITE_WIFI_NAME || 'IOPIC_HOME',
  password: import.meta.env.VITE_WIFI_PASSWORD || 'IOPIC-Home-2026',
}));

const invitees = ref<Invitee[]>([
  { id: 1, name: 'Ava Stone', device: 'iPhone 15', status: 'ready' },
  { id: 2, name: 'Noah Kim', device: 'Pixel 9', status: 'ready' },
  { id: 3, name: 'Mila Chen', device: 'MacBook Pro', status: 'invited' },
  { id: 4, name: 'Leo Park', device: 'Galaxy S24', status: 'joined' },
]);

const contactInviteOptions = computed(() =>
  contacts.value.map((contact) => ({
    id: contact.id,
    name: contact.name || 'Unnamed contact',
    device: contact.company || contact.email || 'Saved contact',
  })),
);

const initials = (name: string) => name.trim().charAt(0).toUpperCase() || 'U';

const goTo = (path: string) => {
  void router.push(path);
};

const syncContacts = (uid?: string) => {
  if (unsubscribe) {
    unsubscribe();
    unsubscribe = null;
  }

  if (!uid) {
    contacts.value = [];
    contactsLoading.value = false;
    return;
  }

  contactsLoading.value = true;

  try {
    unsubscribe = listenToContacts(uid, (nextContacts) => {
      contacts.value = nextContacts;
      contactsLoading.value = false;
    });
  } catch (error) {
    console.error('[MyGroups] Failed to subscribe to contacts:', error);
    contacts.value = [];
    contactsLoading.value = false;
  }
};

onMounted(() => syncContacts(user.value?.uid));
watch(
  () => user.value?.uid,
  (uid) => syncContacts(uid),
);

onUnmounted(() => {
  if (unsubscribe) {
    unsubscribe();
  }
});

const invitedCount = computed(() => invitees.value.filter((person) => person.status !== 'ready').length);

const sendInvite = (id: number) => {
  const target = invitees.value.find((person) => person.id === id);
  if (!target || target.status === 'joined') {
    return;
  }

  target.status = 'invited';
};

const sendContactInvite = (id: string) => {
  invitedContactIds.value = new Set(invitedContactIds.value).add(id);
};

const sendBulkInvite = () => {
  invitees.value = invitees.value.map((person) => ({
    ...person,
    status: person.status === 'ready' ? 'invited' : person.status,
  }));

  invitedContactIds.value = new Set(invitedContactIds.value);
  for (const key of invitedContactIds.value) {
    invitedContactIds.value = new Set(invitedContactIds.value).add(key);
  }
};
</script>

<style scoped>
.groups-page {
  min-height: 100vh;
  background: radial-gradient(circle at center, rgba(10, 37, 48, 0.78), rgba(2, 6, 12, 1) 58%);
  color: #ecfeff;
  padding: 40px 24px 80px;
}

.page-header,
.summary-grid,
.invite-panel {
  max-width: 1100px;
  margin: 0 auto;
}

.page-header {
  margin-bottom: 24px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
}

.eyebrow {
  margin: 0 0 8px;
  font-size: 0.72rem;
  letter-spacing: 0.16em;
  color: #7dd3fc;
  text-transform: uppercase;
}

h1 {
  margin: 0;
  font-size: clamp(2rem, 3vw, 3rem);
  letter-spacing: 0.08em;
}

.summary-grid {
  display: grid;
  grid-template-columns: minmax(0, 1.2fr) minmax(220px, 0.4fr);
  gap: 24px;
  margin-bottom: 24px;
}

.panel,
.invite-card {
  background: rgba(8, 15, 25, 0.85);
  border: 1px solid rgba(125, 211, 252, 0.18);
  border-radius: 24px;
}

.panel {
  padding: 22px;
}

.panel-label {
  font-size: 0.72rem;
  letter-spacing: 0.18em;
  color: #93c5fd;
  text-transform: uppercase;
}

.wifi-name {
  margin: 16px 0 12px;
  font-size: 2rem;
  font-weight: 900;
}

.wifi-password-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 0.85rem 1rem;
  border-radius: 12px;
  background: rgba(15, 23, 42, 0.7);
  border: 1px solid rgba(125, 211, 252, 0.12);
  margin-bottom: 16px;
}

.link-button {
  background: transparent;
  border: 0;
  color: #7dd3fc;
  cursor: pointer;
  font-weight: 700;
}

.header-actions {
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
}

.primary-button,
.secondary-button,
.ghost-button,
.invite-button {
  border-radius: 999px;
  border: 1px solid rgba(125, 211, 252, 0.35);
  background: rgba(15, 23, 42, 0.7);
  color: #f0f9ff;
  padding: 0.8rem 1.1rem;
  cursor: pointer;
  font-weight: 700;
}

.primary-button {
  background: linear-gradient(135deg, #22d3ee, #38bdf8);
  color: #03161d;
  border-color: transparent;
}

.invite-panel {
  background: rgba(8, 15, 25, 0.85);
  border: 1px solid rgba(125, 211, 252, 0.18);
  border-radius: 24px;
  padding: 24px;
}

.contact-panel {
  margin-top: 24px;
}

.invite-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 16px;
  margin-bottom: 18px;
}

h2 {
  margin: 0;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  font-size: 1.1rem;
}

.invite-list {
  display: grid;
  gap: 14px;
}

.invite-card {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 18px;
}

.avatar {
  width: 52px;
  height: 52px;
  display: grid;
  place-items: center;
  border-radius: 50%;
  background: linear-gradient(135deg, #22d3ee, #0ea5e9);
  color: #04151d;
  font-weight: 900;
}

.profile-copy {
  flex: 1;
}

.profile-copy h3 {
  margin: 0 0 4px;
  font-size: 1.05rem;
}

.profile-copy p {
  margin: 0;
  color: #cbd5e1;
}

.invite-button {
  min-width: 140px;
}

.invite-button.joined {
  background: rgba(34, 197, 94, 0.14);
  border-color: rgba(34, 197, 94, 0.28);
  color: #86efac;
}

.invite-button:disabled {
  opacity: 0.75;
  cursor: default;
}

.stat-metric {
  font-size: 2.5rem;
  font-weight: 900;
  margin-top: 12px;
}

.stat-caption {
  color: #cbd5e1;
}

.empty-state {
  color: #cbd5e1;
  padding: 1rem 0;
}

@media (max-width: 768px) {
  .page-header,
  .summary-grid,
  .invite-header {
    display: grid;
  }

  .page-header,
  .step-header,
  .invite-header {
    justify-items: stretch;
  }

  .invite-card {
    flex-wrap: wrap;
  }

  .invite-button,
  .primary-button,
  .secondary-button,
  .ghost-button {
    width: 100%;
  }
}
</style>
