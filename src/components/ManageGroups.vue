<template>
  <div class="manage-groups-page">
    <header class="page-header">
      <div>
        <p class="eyebrow">My World / Group management</p>
        <h1>MANAGE_GROUPS</h1>
      </div>
      <div class="header-actions">
        <button class="secondary-button" @click="router.push('/create-group')">CREATE_GROUP</button>
        <button class="primary-button" @click="router.push('/mygroups')">BACK_TO_GROUPS</button>
      </div>
    </header>

    <section class="toolbar">
      <div class="summary-box">
        <span class="metric">{{ groups.length }}</span>
        <span class="metric-label">groups</span>
      </div>
      <div class="summary-box">
        <span class="metric">{{ fundingSummary }}</span>
        <span class="metric-label">grounding payer</span>
      </div>
      <div class="summary-box">
        <span class="metric">{{ totalMembers }}</span>
        <span class="metric-label">members</span>
      </div>
    </section>

    <section class="content-grid">
      <div class="group-list">
        <article v-for="group in groups" :key="group.id" class="group-card" :class="{ active: selectedGroupId === group.id }" @click="selectedGroupId = group.id">
          <div class="group-hero" :style="group.logoData ? { backgroundImage: `url(${group.logoData})` } : ''">
            {{ !group.logoData ? group.name.slice(0, 1).toUpperCase() : '' }}
          </div>

          <div class="group-copy">
            <div class="group-row">
              <h2>{{ group.name }}</h2>
              <span class="status-pill" :class="group.status">{{ group.status }}</span>
            </div>
            <p>{{ group.description || 'No description yet.' }}</p>
            <div class="meta-row">
              <span>{{ group.category }}</span>
              <span>{{ group.members }} members</span>
            </div>
            <button class="tiny-action" type="button" @click.stop="openGroupDetail(group.id)">VIEW_DETAILS</button>
          </div>
        </article>
      </div>

      <aside v-if="selectedGroup" class="detail-panel">
        <div class="detail-header">
          <div class="detail-avatar" :style="selectedGroup.logoData ? { backgroundImage: `url(${selectedGroup.logoData})` } : ''">
            {{ !selectedGroup.logoData ? selectedGroup.name.slice(0, 1).toUpperCase() : '' }}
          </div>
          <div>
            <div class="detail-name">{{ selectedGroup.name }}</div>
            <div class="detail-meta">{{ selectedGroup.privacy }} · {{ selectedGroup.category }}</div>
          </div>
        </div>

        <div class="settings-block">
          <div class="field-row">
            <span>Grounding payment</span>
            <select :value="selectedGroup.fundingMode" @change="updateFundingMode(selectedGroup.id, ($event.target as HTMLSelectElement).value as 'grounding' | 'invitee')">
              <option value="grounding">Grounding pays</option>
              <option value="invitee">Invitee pays</option>
            </select>
          </div>

          <div class="field-row">
            <span>Members</span>
            <input :value="selectedGroup.members" type="number" min="1" @change="updateMemberCount(selectedGroup.id, Number(($event.target as HTMLInputElement).value || 1))" />
          </div>
        </div>

        <div class="logo-dropzone" @dragover.prevent @dragenter.prevent="isDragging = true" @dragleave.prevent="isDragging = false" @drop.prevent="handleDrop($event, selectedGroup.id)">
          <div class="dropzone-inner" :class="{ active: isDragging }">
            <div v-if="!selectedGroup.logoData" class="placeholder-copy">
              <strong>Drag my group logo here</strong>
              <span>or drop a new one in</span>
            </div>
            <img v-else :src="selectedGroup.logoData" alt="Current group logo" />
          </div>
          <input ref="logoInput" type="file" accept="image/*" class="hidden-input" @change="handleLogoUpload($event, selectedGroup.id)" />
          <button class="ghost-button" type="button" @click="logoInput?.click()">UPLOAD_LOGO</button>
        </div>

        <div class="quote-box">
          <div class="quote-label">Grounding quote</div>
          <div class="quote-value">{{ groundingQuote.usd }} USD / {{ groundingQuote.io }} IO</div>
        </div>

        <div v-if="selectedGroup" class="economics-box">
          <div class="economics-row">
            <span>Entry fee</span>
            <strong>${{ selectedGroup.entryFee || 0 }}</strong>
          </div>
          <div class="economics-row">
            <span>Platform model</span>
            <strong>{{ selectedGroup.platformModel }}</strong>
          </div>
          <div class="economics-row">
            <span>Net/member</span>
            <strong>${{ calculateEntryEconomics(selectedGroup).netRevenuePerMember.toFixed(2) }}</strong>
          </div>
        </div>

        <div class="action-row">
          <button class="primary-button" :disabled="isPayingGroup" @click="markGroupPaid(selectedGroup.id)">
            {{ isPayingGroup ? 'PROCESSING...' : 'PAY_GROUNDING' }}
          </button>
          <button class="secondary-button" @click="sendInvite(selectedGroup.id)">SEND_INVITE</button>
        </div>

        <button class="danger-button" @click="removeGroup(selectedGroup.id)">REMOVE_GROUP</button>
      </aside>
    </section>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue';
import { useRouter } from 'vue-router';
import {
  calculateGroupEconomics,
  getGroundingFee,
  initiateGroupEntryCheckout,
  readMyGroups,
  writeMyGroups,
  type GroupFundingMode,
  type MyGroup,
} from '@/utils/myGroups';

const router = useRouter();
const logoInput = ref<HTMLInputElement | null>(null);
const isDragging = ref(false);
const groups = ref<MyGroup[]>(readMyGroups());
const selectedGroupId = ref<string>(groups.value[0]?.id || '');
const isPayingGroup = ref(false);

const selectedGroup = computed(() => groups.value.find((group) => group.id === selectedGroupId.value) || null);
const groundingQuote = computed(() => getGroundingFee(selectedGroup.value?.members || 1));
const totalMembers = computed(() => groups.value.reduce((total, group) => total + group.members, 0));
const fundingSummary = computed(() => groups.value.filter((group) => group.fundingMode === 'grounding').length);
const calculateEntryEconomics = (group: MyGroup) =>
  calculateGroupEconomics({
    entryFee: group.entryFee,
    members: group.members,
    entryModel: group.entryModel,
    platformModel: group.platformModel,
    platformFeeMonthly: group.platformFeeMonthly,
    platformFeePerMember: group.platformFeePerMember,
    platformTakePercent: group.platformTakePercent,
  });

const syncGroups = (nextGroups: MyGroup[]) => {
  groups.value = nextGroups;
  writeMyGroups(nextGroups);
  if (!groups.value.some((group) => group.id === selectedGroupId.value)) {
    selectedGroupId.value = groups.value[0]?.id || '';
  }
};

const readFile = (file: File | undefined) => {
  if (!file || !file.type.startsWith('image/')) {
    return;
  }

  const reader = new FileReader();
  reader.onload = () => {
    const nextValue = String(reader.result || '');
    const target = groups.value.find((group) => group.id === selectedGroupId.value);
    if (!target) {
      return;
    }

    const updated = groups.value.map((group) =>
      group.id === target.id ? { ...group, logoData: nextValue } : group,
    );
    syncGroups(updated);
  };
  reader.readAsDataURL(file);
};

const handleLogoUpload = (event: Event, groupId: string) => {
  const input = event.target as HTMLInputElement;
  if (!input.files?.[0]) {
    return;
  }

  const next = groups.value.map((group) =>
    group.id === groupId ? { ...group, logoData: '' } : group,
  );
  syncGroups(next);

  selectedGroupId.value = groupId;
  const file = input.files[0];
  const reader = new FileReader();
  reader.onload = () => {
    const updated = groups.value.map((group) =>
      group.id === groupId ? { ...group, logoData: String(reader.result || '') } : group,
    );
    syncGroups(updated);
  };
  reader.readAsDataURL(file);
};

const handleDrop = (event: DragEvent, groupId: string) => {
  isDragging.value = false;
  const file = event.dataTransfer?.files?.[0];
  if (!file) {
    return;
  }

  const reader = new FileReader();
  reader.onload = () => {
    syncGroups(groups.value.map((group) => group.id === groupId ? { ...group, logoData: String(reader.result || '') } : group));
  };
  reader.readAsDataURL(file);
};

const updateFundingMode = (groupId: string, value: GroupFundingMode) => {
  syncGroups(groups.value.map((group) => group.id === groupId ? { ...group, fundingMode: value } : group));
};

const updateMemberCount = (groupId: string, value: number) => {
  syncGroups(groups.value.map((group) => group.id === groupId ? { ...group, members: Math.max(1, value) } : group));
};

const markGroupPaid = async (groupId: string) => {
  const targetGroup = groups.value.find((group) => group.id === groupId);
  if (!targetGroup) {
    return;
  }

  const nextGroup = { ...targetGroup, status: 'active', fundingMode: 'grounding' };
  syncGroups(groups.value.map((group) => (group.id === groupId ? nextGroup : group)));

  isPayingGroup.value = true;
  try {
    await initiateGroupEntryCheckout(nextGroup);
  } catch (error) {
    console.error('[ManageGroups] Entry checkout failed:', error);
    const reverted = groups.value.map((group) => (group.id === groupId ? { ...group, status: 'draft', fundingMode: 'invitee' } : group));
    syncGroups(reverted);
    alert(error instanceof Error ? error.message : 'Group checkout failed.');
  } finally {
    isPayingGroup.value = false;
  }
};

const sendInvite = (groupId: string) => {
  syncGroups(groups.value.map((group) => group.id === groupId ? { ...group, status: 'funding' } : group));
};

const openGroupDetail = (groupId: string) => {
  router.push({ name: 'GroupDetail', params: { groupId } });
};

const removeGroup = (groupId: string) => {
  const filtered = groups.value.filter((group) => group.id !== groupId);
  syncGroups(filtered);
};
</script>

<style scoped>
.manage-groups-page {
  min-height: 100vh;
  background: radial-gradient(circle at center, rgba(10, 37, 48, 0.78), rgba(2, 6, 12, 1) 58%);
  color: #ecfeff;
  padding: 40px 24px 80px;
}

.page-header,
.toolbar,
.content-grid {
  max-width: 1180px;
  margin: 0 auto;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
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

.header-actions {
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
}

.toolbar {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 16px;
  margin-bottom: 24px;
}

.summary-box {
  background: rgba(8, 15, 25, 0.85);
  border: 1px solid rgba(125, 211, 252, 0.18);
  border-radius: 18px;
  padding: 18px;
  display: flex;
  flex-direction: column;
  justify-content: center;
  min-height: 110px;
}

.metric {
  font-size: 2rem;
  font-weight: 900;
}

.metric-label {
  color: #cbd5e1;
  text-transform: uppercase;
  letter-spacing: 0.12em;
  font-size: 0.7rem;
}

.content-grid {
  display: grid;
  grid-template-columns: minmax(0, 1.1fr) minmax(320px, 0.9fr);
  gap: 24px;
}

.group-list {
  display: grid;
  gap: 16px;
}

.group-card {
  display: flex;
  align-items: center;
  gap: 16px;
  background: rgba(8, 15, 25, 0.85);
  border: 1px solid rgba(125, 211, 252, 0.18);
  border-radius: 22px;
  padding: 18px;
  cursor: pointer;
}

.group-card.active {
  border-color: rgba(34, 211, 238, 0.8);
  box-shadow: 0 0 18px rgba(34, 211, 238, 0.18);
}

.group-hero,
.detail-avatar {
  width: 82px;
  height: 82px;
  border-radius: 20px;
  background: linear-gradient(135deg, #22d3ee, #0ea5e9);
  color: #03161d;
  display: grid;
  place-items: center;
  font-weight: 900;
  font-size: 1.8rem;
  background-size: cover;
  background-position: center;
}

.group-copy {
  flex: 1;
}

.group-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
}

.group-row h2 {
  margin: 0;
  font-size: 1.2rem;
}

.status-pill {
  border-radius: 999px;
  padding: 0.35rem 0.75rem;
  font-size: 0.62rem;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  border: 1px solid rgba(125, 211, 252, 0.22);
}

.status-pill.active {
  background: rgba(34, 197, 94, 0.12);
  color: #86efac;
}

.status-pill.funding {
  background: rgba(251, 191, 36, 0.12);
  color: #fcd34d;
}

.status-pill.draft {
  background: rgba(148, 163, 184, 0.12);
  color: #cbd5e1;
}

.group-copy p {
  margin: 10px 0;
  color: #cbd5e1;
}

.tiny-action {
  margin-top: 12px;
  border: 1px solid rgba(125, 211, 252, 0.38);
  background: rgba(15, 23, 42, 0.8);
  color: #dbeafe;
  border-radius: 999px;
  padding: 0.45rem 0.8rem;
  font-size: 0.62rem;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  cursor: pointer;
}

.meta-row {
  display: flex;
  justify-content: space-between;
  gap: 12px;
  color: #93c5fd;
  text-transform: capitalize;
}

.detail-panel {
  background: rgba(8, 15, 25, 0.85);
  border: 1px solid rgba(125, 211, 252, 0.18);
  border-radius: 24px;
  padding: 24px;
}

.detail-header {
  display: flex;
  align-items: center;
  gap: 14px;
  padding-bottom: 18px;
  border-bottom: 1px solid rgba(125, 211, 252, 0.14);
}

.detail-name {
  font-size: 1.5rem;
  font-weight: 900;
}

.detail-meta {
  color: #cbd5e1;
  text-transform: capitalize;
}

.settings-block {
  margin-top: 18px;
  display: grid;
  gap: 14px;
}

.field-row {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.field-row span {
  color: #93c5fd;
  font-size: 0.72rem;
  letter-spacing: 0.12em;
  text-transform: uppercase;
}

input,
select {
  width: 100%;
  border: 1px solid rgba(125, 211, 252, 0.2);
  background: rgba(15, 23, 42, 0.8);
  color: #ecfeff;
  border-radius: 14px;
  padding: 0.85rem 1rem;
}

.logo-dropzone {
  margin-top: 18px;
}

.dropzone-inner {
  min-height: 180px;
  display: grid;
  place-items: center;
  border: 1px dashed rgba(125, 211, 252, 0.35);
  border-radius: 22px;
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
  text-align: center;
}

.dropzone-inner img {
  width: 100%;
  max-height: 180px;
  object-fit: cover;
  border-radius: 16px;
}

.hidden-input {
  display: none;
}

.quote-box {
  margin-top: 18px;
  background: rgba(15, 23, 42, 0.7);
  border: 1px solid rgba(125, 211, 252, 0.14);
  border-radius: 14px;
  padding: 1rem;
}

.economics-box {
  margin-top: 14px;
  display: grid;
  gap: 10px;
  padding: 14px;
  border-radius: 14px;
  border: 1px solid rgba(125, 211, 252, 0.12);
  background: rgba(8, 15, 25, 0.8);
}

.economics-row {
  display: flex;
  justify-content: space-between;
  gap: 10px;
  font-size: 0.8rem;
  color: #dbeafe;
}

.economics-row strong {
  color: #ecfeff;
}

.quote-label {
  color: #93c5fd;
  font-size: 0.72rem;
  letter-spacing: 0.12em;
  text-transform: uppercase;
}

.quote-value {
  margin-top: 8px;
  font-size: 1.2rem;
  font-weight: 900;
}

.action-row {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
  margin-top: 18px;
}

.primary-button,
.secondary-button,
.ghost-button,
.danger-button {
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

.danger-button {
  width: 100%;
  margin-top: 14px;
  border-color: rgba(248, 113, 113, 0.4);
  color: #fecaca;
}

@media (max-width: 768px) {
  .page-header,
  .content-grid,
  .toolbar,
  .action-row {
    grid-template-columns: 1fr;
    display: grid;
  }

  .page-header {
    justify-items: stretch;
  }

  .header-actions,
  .action-row {
    width: 100%;
  }

  .primary-button,
  .secondary-button,
  .ghost-button,
  .danger-button {
    width: 100%;
  }
}
</style>
