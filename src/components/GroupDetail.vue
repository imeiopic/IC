<template>
  <div class="group-detail-page">
    <header class="page-header">
      <div>
        <p class="eyebrow">My World / Group details</p>
        <h1>{{ draft?.name || 'GROUP_DETAIL' }}</h1>
      </div>

      <div class="header-actions">
        <button class="secondary-button" @click="router.push('/manage-groups')">MANAGE_GROUPS</button>
        <button class="primary-button" @click="saveGroup">SAVE_CHANGES</button>
      </div>
    </header>

    <section v-if="draft" class="content-grid">
      <div class="main-panel">
        <div class="logo-dropzone" @dragover.prevent @dragenter.prevent="isDragging = true" @dragleave.prevent="isDragging = false" @drop.prevent="handleDrop($event)">
          <div class="dropzone-inner" :class="{ active: isDragging }">
            <img v-if="draft.logoData" :src="draft.logoData" alt="Group logo" />
            <div v-else class="placeholder-copy">
              <strong>Drag group logo here</strong>
              <span>or click to upload</span>
            </div>
          </div>
          <input ref="logoInput" type="file" accept="image/*" class="hidden-input" @change="handleLogoUpload" />
          <button class="ghost-button" type="button" @click="logoInput?.click()">UPLOAD_LOGO</button>
        </div>

        <div class="field-grid">
          <label class="field">
            <span>Group name</span>
            <input v-model="draft.name" type="text" placeholder="Enter a name" />
          </label>

          <label class="field">
            <span>Category</span>
            <select v-model="draft.category">
              <option value="community">Community</option>
              <option value="security">Security</option>
              <option value="family">Family</option>
              <option value="business">Business</option>
              <option value="creative">Creative</option>
            </select>
          </label>

          <label class="field">
            <span>Privacy</span>
            <select v-model="draft.privacy">
              <option value="private">Private</option>
              <option value="invite-only">Invite-only</option>
              <option value="public">Public</option>
            </select>
          </label>

          <label class="field">
            <span>Funding mode</span>
            <select v-model="draft.fundingMode">
              <option value="grounding">Grounding pays</option>
              <option value="invitee">Invitee pays</option>
            </select>
          </label>

          <label class="field">
            <span>Members</span>
            <input v-model.number="draft.members" type="number" min="1" />
          </label>

          <label class="field">
            <span>Status</span>
            <select v-model="draft.status">
              <option value="draft">Draft</option>
              <option value="active">Active</option>
              <option value="funding">Funding</option>
            </select>
          </label>

          <label class="field field-wide">
            <span>Description</span>
            <textarea v-model="draft.description" rows="4" placeholder="Describe this group"></textarea>
          </label>
        </div>
      </div>

      <aside class="side-panel">
        <div class="summary-box">
          <div class="summary-title">Grounding quote</div>
          <div class="summary-value">{{ groundingQuote.usd }} USD / {{ groundingQuote.io }} IO</div>
        </div>

        <div class="summary-box muted">
          <div class="summary-title">Current membership</div>
          <div class="summary-value">{{ draft.members }} people</div>
        </div>

        <div class="action-stack">
          <button class="primary-button" :disabled="isPaying" @click="markGroundingPaid">
            {{ isPaying ? 'PROCESSING...' : 'PAY_GROUNDING' }}
          </button>
          <button class="secondary-button" @click="sendInvite">SEND_INVITE</button>
          <button class="danger-button" @click="removeGroup">REMOVE_GROUP</button>
        </div>
      </aside>
    </section>
  </div>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { getGroundingFee, initiateGroupEntryCheckout, readMyGroups, writeMyGroups, type MyGroup } from '@/utils/myGroups';

const route = useRoute();
const router = useRouter();

const groups = ref<MyGroup[]>(readMyGroups());
const draft = ref<MyGroup | null>(null);
const logoInput = ref<HTMLInputElement | null>(null);
const isDragging = ref(false);
const isPaying = ref(false);

const groundingQuote = computed(() => getGroundingFee(draft.value?.members ?? 1));

const syncDraft = () => {
  const targetId = String(route.params.groupId || '');
  const existing = groups.value.find((group) => group.id === targetId);

  if (!existing) {
    router.replace('/manage-groups');
    return;
  }

  draft.value = { ...existing };
};

watch(
  () => route.params.groupId,
  () => {
    syncDraft();
  },
  { immediate: true },
);

const saveGroup = () => {
  if (!draft.value) {
    return;
  }

  const nextGroups = groups.value.map((group) => (group.id === draft.value!.id ? { ...group, ...draft.value! } : group));
  groups.value = nextGroups;
  writeMyGroups(nextGroups);
  router.push('/manage-groups');
};

const updateLogo = (dataUrl: string) => {
  if (!draft.value) {
    return;
  }

  draft.value = {
    ...draft.value,
    logoData: dataUrl,
  };
};

const handleFile = (file: File | undefined) => {
  if (!file || !file.type.startsWith('image/')) {
    return;
  }

  const reader = new FileReader();
  reader.onload = () => {
    updateLogo(String(reader.result || ''));
  };
  reader.readAsDataURL(file);
};

const handleLogoUpload = (event: Event) => {
  const input = event.target as HTMLInputElement;
  handleFile(input.files?.[0]);
  input.value = '';
};

const handleDrop = (event: DragEvent) => {
  isDragging.value = false;
  handleFile(event.dataTransfer?.files?.[0]);
};

const markGroundingPaid = async () => {
  if (!draft.value) {
    return;
  }

  const nextDraft = {
    ...draft.value,
    fundingMode: 'grounding',
    status: 'active',
  };

  draft.value = nextDraft;
  groups.value = groups.value.map((group) => (group.id === nextDraft.id ? nextDraft : group));
  writeMyGroups(groups.value);

  isPaying.value = true;
  try {
    await initiateGroupEntryCheckout(nextDraft);
  } catch (error) {
    console.error('[GroupDetail] Entry checkout failed:', error);
    draft.value = { ...nextDraft, status: 'draft', fundingMode: 'invitee' };
    groups.value = groups.value.map((group) => (group.id === nextDraft.id ? draft.value! : group));
    writeMyGroups(groups.value);
    alert(error instanceof Error ? error.message : 'Group checkout failed.');
  } finally {
    isPaying.value = false;
  }
};

const sendInvite = () => {
  if (!draft.value) {
    return;
  }

  draft.value = {
    ...draft.value,
    status: 'funding',
  };
  saveGroup();
};

const removeGroup = () => {
  if (!draft.value) {
    return;
  }

  const nextGroups = groups.value.filter((group) => group.id !== draft.value!.id);
  groups.value = nextGroups;
  writeMyGroups(nextGroups);
  router.push('/manage-groups');
};
</script>

<style scoped>
.group-detail-page {
  min-height: 100vh;
  background: radial-gradient(circle at top, rgba(10, 37, 48, 0.7), rgba(2, 6, 12, 1) 55%);
  color: #ecfeff;
  padding: 40px 24px 80px;
}

.page-header,
.content-grid {
  max-width: 1180px;
  margin: 0 auto;
}

.page-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  margin-bottom: 32px;
}

.eyebrow {
  margin: 0 0 8px;
  color: #7dd3fc;
  text-transform: uppercase;
  letter-spacing: 0.16em;
  font-size: 0.72rem;
}

h1 {
  margin: 0;
  font-size: clamp(2rem, 3vw, 3rem);
  letter-spacing: 0.08em;
}

.header-actions,
.action-stack {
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
  padding: 0.78rem 1.2rem;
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
  background: rgba(15, 23, 42, 0.8);
  color: #f0f9ff;
}

.danger-button {
  background: rgba(92, 0, 0, 0.85);
  border-color: rgba(248, 113, 113, 0.5);
  color: #fff;
}

.content-grid {
  display: grid;
  grid-template-columns: minmax(0, 1.6fr) minmax(260px, 0.7fr);
  gap: 24px;
}

.main-panel,
.side-panel {
  background: rgba(8, 15, 25, 0.85);
  border: 1px solid rgba(125, 211, 252, 0.18);
  border-radius: 24px;
  padding: 24px;
}

.logo-dropzone {
  margin-bottom: 24px;
}

.dropzone-inner {
  min-height: 220px;
  border-radius: 18px;
  border: 1px dashed rgba(125, 211, 252, 0.4);
  background: rgba(15, 23, 42, 0.8);
  display: grid;
  place-items: center;
  overflow: hidden;
  transition: border-color 0.2s ease, transform 0.2s ease;
}

.dropzone-inner.active {
  border-color: rgba(34, 211, 238, 1);
  transform: translateY(-1px);
}

.dropzone-inner img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

.placeholder-copy {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  color: #a5f3fc;
  text-transform: uppercase;
  letter-spacing: 0.08em;
}

.hidden-input {
  display: none;
}

.field-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 18px;
}

.field {
  display: flex;
  flex-direction: column;
  gap: 8px;
  color: #cbd5e1;
  font-size: 0.76rem;
  text-transform: uppercase;
  letter-spacing: 0.08em;
}

.field-wide {
  grid-column: 1 / -1;
}

.field input,
.field select,
.field textarea {
  width: 100%;
  background: rgba(15, 23, 42, 0.7);
  border: 1px solid rgba(125, 211, 252, 0.15);
  border-radius: 12px;
  color: #f0f9ff;
  padding: 0.9rem 1rem;
  font-size: 0.96rem;
  resize: vertical;
}

.side-panel {
  display: flex;
  flex-direction: column;
  gap: 18px;
}

.summary-box {
  background: rgba(15, 23, 42, 0.8);
  border: 1px solid rgba(125, 211, 252, 0.12);
  border-radius: 18px;
  padding: 18px;
}

.summary-box.muted {
  background: rgba(2, 6, 12, 0.8);
}

.summary-title {
  color: #93c5fd;
  font-size: 0.7rem;
  text-transform: uppercase;
  letter-spacing: 0.14em;
}

.summary-value {
  margin-top: 8px;
  font-size: 1.6rem;
  font-weight: 900;
  color: white;
}

.action-stack {
  flex-direction: column;
}

@media (max-width: 820px) {
  .page-header {
    flex-direction: column;
    align-items: flex-start;
  }

  .content-grid,
  .field-grid {
    grid-template-columns: 1fr;
  }
}
</style>
