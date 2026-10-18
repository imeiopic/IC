<template>
  <div class="create-group-page">
    <header class="page-header">
      <div>
        <p class="eyebrow">My World / Build a group</p>
        <h1>CREATE_GROUP</h1>
      </div>
      <button class="secondary-button" @click="router.push('/manage-groups')">MANAGE_GROUPS</button>
    </header>

    <div class="content-grid">
      <section class="form-panel">
        <div class="field-grid">
          <label>
            <span>Group name</span>
            <input v-model="groupName" type="text" placeholder="Civic Pulse" />
          </label>

          <label>
            <span>Category</span>
            <select v-model="category">
              <option value="community">Community</option>
              <option value="security">Security</option>
              <option value="commerce">Commerce</option>
              <option value="family">Family</option>
              <option value="team">Team</option>
            </select>
          </label>
        </div>

        <label>
          <span>Description</span>
          <textarea v-model="description" rows="4" placeholder="Describe the group, purpose, and access model." />
        </label>

        <div class="field-grid compact">
          <label>
            <span>Privacy</span>
            <select v-model="privacy">
              <option value="private">Private</option>
              <option value="invite-only">Invite only</option>
              <option value="public">Public</option>
            </select>
          </label>

          <label>
            <span>Members</span>
            <input v-model.number="memberCount" type="number" min="1" max="500" />
          </label>
        </div>

        <div class="payment-block">
          <div class="section-title">Who pays the grounding fee?</div>
          <div class="payment-options">
            <label class="payment-option" :class="{ active: fundingMode === 'grounding' }">
              <input v-model="fundingMode" type="radio" value="grounding" />
              <span>Grounding pays</span>
            </label>
            <label class="payment-option" :class="{ active: fundingMode === 'invitee' }">
              <input v-model="fundingMode" type="radio" value="invitee" />
              <span>Invitee pays</span>
            </label>
          </div>
        </div>

        <div class="logo-dropzone" @dragover.prevent @dragenter.prevent="isDragging = true" @dragleave.prevent="isDragging = false" @drop.prevent="handleDrop">
          <input ref="fileInput" type="file" accept="image/*" class="hidden-input" @change="handleFileSelect" />
          <div class="dropzone-inner" :class="{ active: isDragging }">
            <div v-if="!logoPreview" class="placeholder-copy">
              <strong>Drop MyGroupLogo here</strong>
              <span>or click to upload</span>
            </div>
            <img v-else :src="logoPreview" alt="MyGroupLogo preview" />
          </div>
          <button type="button" class="ghost-button" @click="fileInput?.click()">UPLOAD_LOGO</button>
        </div>
      </section>

      <aside class="summary-panel">
        <h2>Group Summary</h2>

        <div class="summary-box">
          <div class="summary-avatar" :style="logoPreview ? { backgroundImage: `url(${logoPreview})` } : ''">
            {{ !logoPreview ? (groupName || 'G').slice(0, 1).toUpperCase() : '' }}
          </div>

          <div class="summary-name">{{ groupName || 'Untitled group' }}</div>
          <div class="summary-meta">{{ category.toUpperCase() }} · {{ privacy }}</div>
        </div>

        <div class="quote-row">
          <span>Grounding quote</span>
          <strong>{{ groundingQuote.usd }} USD / {{ groundingQuote.io }} IO</strong>
        </div>

        <div class="quote-row">
          <span>Payer</span>
          <strong>{{ fundingMode === 'grounding' ? 'Grounding' : 'Invitee' }}</strong>
        </div>

        <button class="primary-button" @click="submitGroup">CREATE_GROUP</button>
      </aside>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue';
import { useRouter } from 'vue-router';
import { createGroupRecord, getGroundingFee, readMyGroups, writeMyGroups, type GroupFundingMode, type GroupPrivacy } from '@/utils/myGroups';

const router = useRouter();
const fileInput = ref<HTMLInputElement | null>(null);
const groupName = ref('');
const description = ref('');
const category = ref('community');
const privacy = ref<GroupPrivacy>('invite-only');
const memberCount = ref(12);
const fundingMode = ref<GroupFundingMode>('grounding');
const logoPreview = ref<string | null>(null);
const isDragging = ref(false);

const groundingQuote = computed(() => getGroundingFee(memberCount.value));

const readFile = (file: File | undefined) => {
  if (!file || !file.type.startsWith('image/')) {
    return;
  }

  const reader = new FileReader();
  reader.onload = () => {
    logoPreview.value = String(reader.result || '');
  };
  reader.readAsDataURL(file);
};

const handleFileSelect = (event: Event) => {
  const input = event.target as HTMLInputElement;
  readFile(input.files?.[0]);
};

const handleDrop = (event: DragEvent) => {
  isDragging.value = false;
  readFile(event.dataTransfer?.files?.[0]);
};

const submitGroup = () => {
  const trimmedName = groupName.value.trim();
  if (!trimmedName) {
    return;
  }

  const groups = readMyGroups();
  const nextGroup = createGroupRecord({
    name: trimmedName,
    description: description.value.trim(),
    category: category.value,
    privacy: privacy.value,
    fundingMode: fundingMode.value,
    members: Math.max(1, memberCount.value),
    status: 'active',
    logoData: logoPreview.value,
  });

  writeMyGroups([nextGroup, ...groups]);
  router.push('/manage-groups');
};
</script>

<style scoped>
.create-group-page {
  min-height: 100vh;
  background: radial-gradient(circle at center, rgba(10, 37, 48, 0.78), rgba(2, 6, 12, 1) 58%);
  color: #ecfeff;
  padding: 40px 24px 80px;
}

.page-header,
.content-grid {
  max-width: 1100px;
  margin: 0 auto;
}

.page-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  margin-bottom: 24px;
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

.content-grid {
  display: grid;
  grid-template-columns: minmax(0, 1.3fr) minmax(260px, 0.7fr);
  gap: 24px;
}

.form-panel,
.summary-panel {
  background: rgba(8, 15, 25, 0.85);
  border: 1px solid rgba(125, 211, 252, 0.18);
  border-radius: 24px;
  padding: 24px;
}

.field-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 16px;
  margin-bottom: 18px;
}

.field-grid.compact {
  grid-template-columns: repeat(2, minmax(0, 1fr));
}

label {
  display: flex;
  flex-direction: column;
  gap: 8px;
  color: #dbeafe;
}

label span,
.section-title {
  font-size: 0.72rem;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: #93c5fd;
}

input,
select,
textarea {
  width: 100%;
  border: 1px solid rgba(125, 211, 252, 0.2);
  background: rgba(15, 23, 42, 0.8);
  color: #ecfeff;
  border-radius: 14px;
  padding: 0.85rem 1rem;
}

textarea {
  resize: vertical;
  min-height: 110px;
}

.payment-block {
  margin: 20px 0;
}

.payment-options {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
  margin-top: 12px;
}

.payment-option {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 0.9rem 1rem;
  border-radius: 12px;
  border: 1px solid rgba(125, 211, 252, 0.2);
  background: rgba(15, 23, 42, 0.7);
  cursor: pointer;
}

.payment-option.active {
  border-color: rgba(34, 211, 238, 0.9);
  box-shadow: 0 0 18px rgba(34, 211, 238, 0.18);
}

.payment-option input {
  accent-color: #22d3ee;
}

.logo-dropzone {
  display: flex;
  flex-direction: column;
  gap: 14px;
  margin-top: 20px;
}

.dropzone-inner {
  min-height: 220px;
  display: grid;
  place-items: center;
  border: 1px dashed rgba(125, 211, 252, 0.35);
  border-radius: 24px;
  background: rgba(15, 23, 42, 0.7);
  padding: 20px;
  transition: 0.2s ease;
}

.dropzone-inner.active {
  border-color: rgba(34, 211, 238, 0.9);
  background: rgba(14, 116, 144, 0.12);
}

.placeholder-copy {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
  color: #cbd5e1;
}

.dropzone-inner img {
  width: 100%;
  max-width: 220px;
  max-height: 220px;
  object-fit: cover;
  border-radius: 18px;
  border: 1px solid rgba(125, 211, 252, 0.2);
}

.hidden-input {
  display: none;
}

.summary-panel h2 {
  margin-top: 0;
  font-size: 1rem;
  letter-spacing: 0.12em;
  text-transform: uppercase;
}

.summary-box {
  display: flex;
  align-items: center;
  flex-direction: column;
  gap: 10px;
  padding: 20px 0 18px;
  text-align: center;
}

.summary-avatar {
  width: 90px;
  height: 90px;
  border-radius: 50%;
  display: grid;
  place-items: center;
  background: linear-gradient(135deg, #22d3ee, #0ea5e9);
  color: #03161d;
  font-weight: 900;
  font-size: 2rem;
  background-size: cover;
  background-position: center;
}

.summary-name {
  font-weight: 900;
  font-size: 1.4rem;
}

.summary-meta {
  color: #cbd5e1;
}

.quote-row {
  display: flex;
  justify-content: space-between;
  gap: 12px;
  align-items: center;
  margin: 14px 0;
  padding: 0.9rem 1rem;
  border-radius: 12px;
  background: rgba(15, 23, 42, 0.7);
  border: 1px solid rgba(125, 211, 252, 0.1);
}

.primary-button,
.secondary-button,
.ghost-button {
  border-radius: 999px;
  border: 1px solid rgba(125, 211, 252, 0.35);
  background: rgba(15, 23, 42, 0.7);
  color: #f0f9ff;
  padding: 0.8rem 1.1rem;
  cursor: pointer;
  font-weight: 700;
}

.primary-button {
  width: 100%;
  margin-top: 12px;
  background: linear-gradient(135deg, #22d3ee, #38bdf8);
  color: #03161d;
  border-color: transparent;
}

@media (max-width: 768px) {
  .content-grid,
  .field-grid,
  .payment-options {
    grid-template-columns: 1fr;
  }

  .page-header {
    display: grid;
  }

  .primary-button,
  .secondary-button,
  .ghost-button {
    width: 100%;
  }
}
</style>
