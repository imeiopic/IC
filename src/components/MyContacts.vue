<template>
  <div class="contacts-page">
    <header class="page-header">
      <div>
        <p class="eyebrow">My World / Contacts</p>
        <h1>MY CONTACTS</h1>
      </div>

      <div class="header-actions">
        <button class="secondary-button" @click="router.push('/myworld')">BACK_TO_MY_WORLD</button>
        <button class="primary-button" @click="importContacts">IMPORT_CONTACTS</button>
        <button class="ghost-button" @click="triggerCsvImport">IMPORT_CSV</button>
        <button class="ghost-button" @click="exportCsv">EXPORT_CSV</button>
      </div>
      <input ref="csvInput" type="file" accept=".csv,text/csv" class="hidden-file-input" @change="handleCsvImport" />
    </header>

    <section class="summary-grid">
      <article class="summary-card highlight">
        <span class="label">Total contacts</span>
        <strong>{{ contacts.length }}</strong>
      </article>
      <article class="summary-card">
        <span class="label">Device imports</span>
        <strong>{{ deviceCount }}</strong>
      </article>
      <article class="summary-card">
        <span class="label">Manual entries</span>
        <strong>{{ manualCount }}</strong>
      </article>
    </section>

    <section class="composer-panel">
      <h2>Quick add</h2>
      <form class="contact-form" @submit.prevent="submitManualContact">
        <label>
          <span>Name</span>
          <input v-model="draft.name" type="text" placeholder="Jordan Smith" required />
        </label>
        <label>
          <span>Email</span>
          <input v-model="draft.email" type="email" placeholder="name@example.com" />
        </label>
        <label>
          <span>Phone</span>
          <input v-model="draft.phone" type="tel" placeholder="+1 (415) 555-0123" />
        </label>
        <label>
          <span>Company</span>
          <input v-model="draft.company" type="text" placeholder="IOPIC Labs" />
        </label>
        <label class="full-width">
          <span>Notes</span>
          <textarea v-model="draft.notes" rows="3" placeholder="Favorite signal or context"></textarea>
        </label>

        <div class="form-actions">
          <button class="primary-button" type="submit">SAVE_CONTACT</button>
          <button class="ghost-button" type="button" @click="resetDraft">CLEAR</button>
        </div>
      </form>
    </section>

    <section class="contacts-panel">
      <div class="panel-header">
        <h2>Contact list</h2>
        <div class="panel-tools">
          <input v-model="search" type="search" placeholder="Search by name or email" class="search-input" />
        </div>
      </div>

      <div v-if="selectedIds.length" class="bulk-bar">
        <span>{{ selectedIds.length }} selected</span>
        <div class="bulk-actions">
          <button class="secondary-button" type="button" @click="selectAllFiltered">SELECT_ALL</button>
          <button class="ghost-button" type="button" @click="clearSelection">CLEAR_SELECTION</button>
          <button class="danger-button" type="button" @click="deleteSelected">DELETE_SELECTED</button>
        </div>
      </div>

      <div v-if="filteredContacts.length" class="contacts-grid">
        <article v-for="contact in filteredContacts" :key="contact.id" class="contact-card">
          <div class="select-check">
            <input :checked="selectedIds.includes(contact.id)" type="checkbox" @change="toggleSelection(contact.id)" />
          </div>

          <div class="avatar">{{ initial(contact.name) }}</div>

          <div class="contact-content">
            <div class="identity-row">
              <h3>{{ contact.name }}</h3>
              <span class="badge" :class="contact.source">{{ contact.source }}</span>
            </div>

            <p class="meta-line">{{ contact.email || 'No email' }}</p>
            <p class="meta-line">{{ contact.phone || 'No phone' }}</p>
            <p class="meta-line company">{{ contact.company || 'Independent' }}</p>
            <p v-if="contact.notes" class="notes">{{ contact.notes }}</p>
          </div>

          <div class="contact-actions">
            <button class="secondary-button" type="button" @click="openContact(contact.id)">EDIT</button>
            <button class="danger-button" type="button" @click="removeContact(contact.id)">DELETE</button>
          </div>
        </article>
      </div>

      <div v-else class="empty-state">
        No contacts match that filter yet. Import from a device or add one manually.
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref, watch } from 'vue';
import { useRouter } from 'vue-router';
import { useAuth } from '@/composables/useAuth';
import { deleteContactRecord, listenToContacts, saveContact, type MyContact } from '@/utils/myContacts';

const router = useRouter();
const { user } = useAuth();

const contacts = ref<MyContact[]>([]);
const search = ref('');
const selectedIds = ref<string[]>([]);
const csvInput = ref<HTMLInputElement | null>(null);
const draft = ref({
  name: '',
  email: '',
  phone: '',
  company: '',
  notes: '',
});
let unsubscribe: (() => void) | null = null;

const syncContacts = (uid: string | undefined) => {
  if (unsubscribe) {
    unsubscribe();
    unsubscribe = null;
  }

  if (!uid) {
    contacts.value = [];
    return;
  }

  unsubscribe = listenToContacts(uid, (nextContacts) => {
    contacts.value = nextContacts;
  });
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

const filteredContacts = computed(() => {
  const query = search.value.trim().toLowerCase();

  if (!query) {
    return contacts.value;
  }

  return contacts.value.filter((contact) => {
    const haystack = `${contact.name} ${contact.email ?? ''} ${contact.phone ?? ''} ${contact.company ?? ''}`.toLowerCase();
    return haystack.includes(query);
  });
});

const deviceCount = computed(() => contacts.value.filter((contact) => contact.source === 'device').length);
const manualCount = computed(() => contacts.value.filter((contact) => contact.source === 'manual').length);

const initial = (name: string) => name.trim().charAt(0).toUpperCase() || 'C';

const resetDraft = () => {
  draft.value = {
    name: '',
    email: '',
    phone: '',
    company: '',
    notes: '',
  };
};

const submitManualContact = async () => {
  if (!user.value?.uid || !draft.value.name.trim()) {
    return;
  }

  await saveContact(user.value.uid, {
    name: draft.value.name,
    email: draft.value.email,
    phone: draft.value.phone,
    company: draft.value.company,
    notes: draft.value.notes,
    source: 'manual',
  });

  resetDraft();
};

const importContacts = async () => {
  if (!user.value?.uid) {
    return;
  }

  const supported = 'contacts' in navigator && 'ContactsManager' in window;
  if (!supported) {
    alert('Contact Picker is not supported in this browser. Try Chrome on Android or a supported device.');
    return;
  }

  try {
    const props = ['name', 'email', 'tel', 'organization'];
    const options = { multiple: true };
    // @ts-expect-error - experimental browser API
    const selected = await navigator.contacts.select(props, options);

    await Promise.all(
      selected.map(async (entry: any) => {
        const name = entry.name?.[0] || entry.email?.[0] || 'Unnamed contact';
        await saveContact(user.value!.uid, {
          name,
          email: Array.isArray(entry.email) ? entry.email[0] : entry.email || '',
          phone: Array.isArray(entry.tel) ? entry.tel[0] : entry.tel || '',
          company: Array.isArray(entry.organization) ? entry.organization[0] : entry.organization || '',
          source: 'device',
        });
      }),
    );
  } catch (error) {
    console.warn('[MyContacts] Contact import failed:', error);
  }
};

const openContact = (id: string) => {
  router.push({ name: 'ContactDetail', params: { contactId: id } });
};

const toggleSelection = (id: string) => {
  selectedIds.value = selectedIds.value.includes(id)
    ? selectedIds.value.filter((existingId) => existingId !== id)
    : [...selectedIds.value, id];
};

const selectAllFiltered = () => {
  const nextIds = filteredContacts.value.map((contact) => contact.id);
  selectedIds.value = Array.from(new Set([...selectedIds.value, ...nextIds]));
};

const clearSelection = () => {
  selectedIds.value = [];
};

const deleteSelected = async () => {
  if (!user.value?.uid || !selectedIds.value.length) {
    return;
  }

  await Promise.all(selectedIds.value.map((id) => deleteContactRecord(user.value!.uid, id)));
  selectedIds.value = [];
};

const triggerCsvImport = () => {
  csvInput.value?.click();
};

const parseCsvValue = (value: string) => {
  const normalized = value.trim();
  if (!normalized) {
    return '';
  }

  return normalized.replace(/^"|"$/g, '').replace(/""/g, '"');
};

const parseCsvText = (text: string) => {
  const rows: string[][] = [];
  let currentRow: string[] = [];
  let currentValue = '';
  let inQuotes = false;

  for (let index = 0; index < text.length; index += 1) {
    const char = text[index];
    const nextChar = text[index + 1];

    if (char === '"') {
      if (inQuotes && nextChar === '"') {
        currentValue += '"';
        index += 1;
      } else {
        inQuotes = !inQuotes;
      }
      continue;
    }

    if (char === ',' && !inQuotes) {
      currentRow.push(currentValue);
      currentValue = '';
      continue;
    }

    if ((char === '\n' || char === '\r') && !inQuotes) {
      if (char === '\r' && nextChar === '\n') {
        index += 1;
      }
      currentRow.push(currentValue);
      if (currentRow.some((cell) => cell.trim() !== '')) {
        rows.push(currentRow);
      }
      currentRow = [];
      currentValue = '';
      continue;
    }

    currentValue += char;
  }

  if (currentValue.length || currentRow.length) {
    currentRow.push(currentValue);
    if (currentRow.some((cell) => cell.trim() !== '')) {
      rows.push(currentRow);
    }
  }

  return rows.filter((row) => row.length > 0).map((row) => row.map(parseCsvValue));
};

const handleCsvImport = async (event: Event) => {
  const input = event.target as HTMLInputElement;
  const file = input.files?.[0];
  input.value = '';

  if (!file || !user.value?.uid) {
    return;
  }

  const text = await file.text();
  const rows = parseCsvText(text);
  if (!rows.length) {
    return;
  }

  const headers = rows[0].map((header) => header.toLowerCase());
  const records = rows.slice(1).filter((row) => row.some((cell) => cell.trim() !== ''));

  await Promise.all(
    records.map(async (row) => {
      const record: Record<string, string> = {};
      headers.forEach((header, index) => {
        record[header] = row[index] ?? '';
      });

      const name = record.name || record['full name'] || record.contact || 'Unnamed contact';
      if (!name.trim()) {
        return;
      }

      await saveContact(user.value!.uid, {
        name,
        email: record.email || '',
        phone: record.phone || record.mobile || record.tel || '',
        company: record.company || record.organization || '',
        notes: record.notes || record['job title'] || '',
        source: 'manual',
      });
    }),
  );
};

const exportCsv = () => {
  if (!contacts.value.length) {
    return;
  }

  const rows = [
    ['name', 'email', 'phone', 'company', 'notes', 'source'],
    ...contacts.value.map((contact) => [
      contact.name,
      contact.email || '',
      contact.phone || '',
      contact.company || '',
      contact.notes || '',
      contact.source,
    ]),
  ];

  const csv = rows
    .map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(','))
    .join('\n');

  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');

  link.href = url;
  link.download = 'my-contacts.csv';
  link.click();
  URL.revokeObjectURL(url);
};

const removeContact = async (id: string) => {
  if (!user.value?.uid) {
    return;
  }

  await deleteContactRecord(user.value.uid, id);
  selectedIds.value = selectedIds.value.filter((selectedId) => selectedId !== id);
};
</script>

<style scoped>
.contacts-page {
  min-height: 100vh;
  background: radial-gradient(circle at top, rgba(11, 28, 41, 0.88), rgba(2, 6, 12, 1) 55%);
  color: #ecfeff;
  padding: 40px 24px 80px;
}

.page-header,
.summary-grid,
.composer-panel,
.contacts-panel {
  max-width: 1120px;
  margin: 0 auto;
}

.hidden-file-input {
  display: none;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 16px;
  margin-bottom: 26px;
}

.eyebrow {
  margin: 0 0 8px;
  font-size: 0.72rem;
  letter-spacing: 0.16em;
  color: #7dd3fc;
  text-transform: uppercase;
}

h1,
h2,
h3 {
  margin: 0;
}

h1 {
  font-size: clamp(2rem, 3vw, 3rem);
  letter-spacing: 0.08em;
}

.header-actions {
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
}

.primary-button,
.secondary-button,
.ghost-button,
.danger-button {
  border-radius: 999px;
  border: 1px solid rgba(125, 211, 252, 0.35);
  padding: 0.8rem 1.2rem;
  cursor: pointer;
  font-weight: 800;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.primary-button {
  background: linear-gradient(135deg, #22d3ee, #38bdf8);
  border-color: transparent;
  color: #03161d;
}

.secondary-button,
.ghost-button {
  background: rgba(15, 23, 42, 0.7);
  color: #eff6ff;
}

.danger-button {
  background: rgba(127, 29, 29, 0.6);
  border-color: rgba(248, 113, 113, 0.38);
  color: #fee2e2;
}

.summary-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 18px;
  margin-bottom: 24px;
}

.summary-card,
.composer-panel,
.contacts-panel,
.contact-card {
  background: rgba(8, 15, 25, 0.85);
  border: 1px solid rgba(125, 211, 252, 0.18);
  border-radius: 22px;
}

.summary-card {
  padding: 22px;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.summary-card.highlight {
  border-color: rgba(34, 211, 238, 0.5);
  box-shadow: 0 0 18px rgba(34, 211, 238, 0.12);
}

.label {
  color: #93c5fd;
  text-transform: uppercase;
  letter-spacing: 0.12em;
  font-size: 0.7rem;
}

.summary-card strong {
  font-size: clamp(1.8rem, 3vw, 2.5rem);
}

.composer-panel,
.contacts-panel {
  padding: 24px;
  margin-bottom: 24px;
}

.contact-form {
  margin-top: 18px;
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 18px;
}

.contact-form label {
  display: flex;
  flex-direction: column;
  gap: 8px;
  color: #cbd5e1;
  font-size: 0.72rem;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.full-width {
  grid-column: 1 / -1;
}

.contact-form input,
.contact-form textarea,
.search-input {
  border: 1px solid rgba(125, 211, 252, 0.2);
  background: rgba(15, 23, 42, 0.7);
  color: #f8fafc;
  border-radius: 12px;
  padding: 0.9rem 1rem;
}

.form-actions {
  display: flex;
  gap: 12px;
  grid-column: 1 / -1;
}

.panel-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  margin-bottom: 18px;
}

.panel-tools {
  display: flex;
  align-items: center;
  gap: 12px;
}

.search-input {
  min-width: 240px;
}

.bulk-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  background: rgba(15, 23, 42, 0.6);
  border: 1px solid rgba(125, 211, 252, 0.16);
  border-radius: 16px;
  padding: 12px 16px;
  margin-bottom: 16px;
}

.bulk-actions {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
}

.contacts-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(270px, 1fr));
  gap: 16px;
}

.contact-card {
  display: flex;
  gap: 14px;
  padding: 18px;
  align-items: center;
}

.select-check {
  display: flex;
  align-items: center;
  justify-content: center;
}

.select-check input {
  width: 18px;
  height: 18px;
  accent-color: #22d3ee;
}

.contact-actions {
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-left: auto;
}

.avatar {
  width: 52px;
  height: 52px;
  background: linear-gradient(135deg, #22d3ee, #0ea5e9);
  border-radius: 16px;
  display: grid;
  place-items: center;
  color: #03161d;
  font-weight: 900;
  flex-shrink: 0;
}

.contact-content {
  flex: 1;
  min-width: 0;
}

.identity-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 8px;
  margin-bottom: 8px;
}

.identity-row h3 {
  font-size: 1.1rem;
}

.badge {
  border-radius: 999px;
  border: 1px solid rgba(125, 211, 252, 0.2);
  color: #dbeafe;
  font-size: 0.62rem;
  letter-spacing: 0.08em;
  padding: 0.28rem 0.6rem;
  text-transform: uppercase;
}

.badge.device {
  background: rgba(14, 165, 233, 0.08);
}

.badge.manual {
  background: rgba(34, 197, 94, 0.08);
}

.meta-line {
  margin: 0 0 4px;
  color: #cbd5e1;
  word-break: break-word;
}

.company {
  color: #93c5fd;
}

.notes {
  margin-top: 8px;
  color: #e2e8f0;
  line-height: 1.5;
}

.empty-state {
  padding: 30px 12px 12px;
  color: #cbd5e1;
  text-align: center;
}

@media (max-width: 820px) {
  .page-header,
  .panel-header,
  .bulk-bar {
    flex-direction: column;
    align-items: flex-start;
  }

  .summary-grid,
  .contact-form {
    grid-template-columns: 1fr;
  }

  .search-input {
    width: 100%;
    min-width: 0;
  }

  .contact-card {
    flex-wrap: wrap;
  }

  .contact-actions {
    width: 100%;
    margin-left: 0;
    flex-direction: row;
  }
}
</style>
