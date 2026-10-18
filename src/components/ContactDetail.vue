<template>
  <div class="contact-detail-page">
    <header class="page-header">
      <div>
        <p class="eyebrow">My World / Contact detail</p>
        <h1>{{ draft.name || 'CONTACT_DETAIL' }}</h1>
      </div>

      <div class="header-actions">
        <button class="secondary-button" type="button" @click="router.push('/mycontacts')">BACK_TO_CONTACTS</button>
        <button class="primary-button" type="button" @click="saveContact">SAVE_CHANGES</button>
      </div>
    </header>

    <section v-if="draft" class="detail-shell">
      <div class="profile-panel">
        <div class="avatar">{{ initial(draft.name) }}</div>
        <div class="details-block">
          <span class="tag">{{ contact?.source || 'manual' }}</span>
          <div class="meta-row">
            <span>{{ contact?.email || 'No email' }}</span>
            <span>{{ contact?.phone || 'No phone' }}</span>
          </div>
        </div>
      </div>

      <form class="form-grid" @submit.prevent="saveContact">
        <label>
          <span>Name</span>
          <input v-model="draft.name" type="text" required />
        </label>

        <label>
          <span>Email</span>
          <input v-model="draft.email" type="email" />
        </label>

        <label>
          <span>Phone</span>
          <input v-model="draft.phone" type="tel" />
        </label>

        <label>
          <span>Company</span>
          <input v-model="draft.company" type="text" />
        </label>

        <label class="full-width">
          <span>Notes</span>
          <textarea v-model="draft.notes" rows="5"></textarea>
        </label>

        <div class="form-actions full-width">
          <button class="primary-button" type="submit">SAVE_CONTACT</button>
          <button class="danger-button" type="button" @click="deleteContact">DELETE_CONTACT</button>
        </div>
      </form>
    </section>
  </div>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { doc, getDoc, updateDoc, deleteDoc } from 'firebase/firestore';
import { useAuth } from '@/composables/useAuth';
import { db } from '@/firebase';
import type { MyContact } from '@/utils/myContacts';

const route = useRoute();
const router = useRouter();
const { user } = useAuth();

const contact = ref<MyContact | null>(null);
const draft = ref({
  name: '',
  email: '',
  phone: '',
  company: '',
  notes: '',
});

const initial = (value: string) => value.trim().charAt(0).toUpperCase() || 'C';

const hydrateDraft = (payload: MyContact | null) => {
  if (!payload) {
    draft.value = { name: '', email: '', phone: '', company: '', notes: '' };
    return;
  }

  draft.value = {
    name: payload.name || '',
    email: payload.email || '',
    phone: payload.phone || '',
    company: payload.company || '',
    notes: payload.notes || '',
  };
};

const loadContact = async () => {
  const contactId = String(route.params.contactId || '');
  if (!user.value?.uid || !contactId) {
    router.replace('/mycontacts');
    return;
  }

  const contactRef = doc(db, `users/${user.value.uid}/contacts`, contactId);
  const snapshot = await getDoc(contactRef);

  if (!snapshot.exists()) {
    router.replace('/mycontacts');
    return;
  }

  const value = { id: snapshot.id, ...(snapshot.data() as Omit<MyContact, 'id'>) } as MyContact;
  contact.value = value;
  hydrateDraft(value);
};

watch(
  () => route.params.contactId,
  () => {
    loadContact();
  },
  { immediate: true },
);

const saveContact = async () => {
  if (!contact.value || !user.value?.uid) {
    return;
  }

  const contactRef = doc(db, `users/${user.value.uid}/contacts`, contact.value.id);
  await updateDoc(contactRef, {
    name: draft.value.name.trim(),
    email: draft.value.email.trim(),
    phone: draft.value.phone.trim(),
    company: draft.value.company.trim(),
    notes: draft.value.notes.trim(),
  });

  router.push('/mycontacts');
};

const deleteContact = async () => {
  if (!contact.value || !user.value?.uid) {
    return;
  }

  const contactRef = doc(db, `users/${user.value.uid}/contacts`, contact.value.id);
  await deleteDoc(contactRef);
  router.push('/mycontacts');
};
</script>

<style scoped>
.contact-detail-page {
  min-height: 100vh;
  background: radial-gradient(circle at center, rgba(10, 37, 48, 0.8), rgba(2, 6, 12, 1) 58%);
  color: #ecfeff;
  padding: 40px 24px 80px;
}

.page-header,
.detail-shell {
  max-width: 980px;
  margin: 0 auto;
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
  font-size: 0.7rem;
  letter-spacing: 0.16em;
  color: #7dd3fc;
  text-transform: uppercase;
}

h1 {
  margin: 0;
  font-size: clamp(2rem, 3vw, 3rem);
  letter-spacing: 0.08em;
}

.header-actions,
.form-actions {
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
}

.primary-button,
.secondary-button,
.danger-button {
  border-radius: 999px;
  border: 1px solid rgba(125, 211, 252, 0.35);
  padding: 0.8rem 1.2rem;
  font-weight: 800;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  cursor: pointer;
}

.primary-button {
  border-color: transparent;
  background: linear-gradient(135deg, #22d3ee, #38bdf8);
  color: #03161d;
}

.secondary-button {
  background: rgba(15, 23, 42, 0.7);
  color: #f0f9ff;
}

.danger-button {
  background: rgba(127, 29, 29, 0.6);
  border-color: rgba(248, 113, 113, 0.42);
  color: #fee2e2;
}

.detail-shell {
  background: rgba(8, 15, 25, 0.85);
  border: 1px solid rgba(125, 211, 252, 0.18);
  border-radius: 24px;
  padding: 24px;
}

.profile-panel {
  display: flex;
  align-items: center;
  gap: 18px;
  margin-bottom: 26px;
}

.avatar {
  width: 78px;
  height: 78px;
  border-radius: 18px;
  display: grid;
  place-items: center;
  background: linear-gradient(135deg, #22d3ee, #0ea5e9);
  color: #03161d;
  font-weight: 900;
  font-size: 2rem;
}

.details-block {
  display: flex;
  flex-direction: column;
  gap: 10px;
  min-width: 0;
}

.tag {
  display: inline-flex;
  width: fit-content;
  padding: 0.35rem 0.7rem;
  border-radius: 999px;
  background: rgba(34, 197, 94, 0.08);
  border: 1px solid rgba(34, 197, 94, 0.22);
  color: #86efac;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  font-size: 0.62rem;
}

.meta-row {
  display: flex;
  flex-wrap: wrap;
  gap: 1rem;
  color: #cbd5e1;
}

.form-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 18px;
}

.form-grid label {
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

.form-grid input,
.form-grid textarea {
  border: 1px solid rgba(125, 211, 252, 0.2);
  background: rgba(15, 23, 42, 0.75);
  color: #f8fafc;
  border-radius: 12px;
  padding: 0.9rem 1rem;
}

@media (max-width: 720px) {
  .page-header {
    flex-direction: column;
    align-items: flex-start;
  }

  .form-grid {
    grid-template-columns: 1fr;
  }
}
</style>
