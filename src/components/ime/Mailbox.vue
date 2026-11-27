<template>
  <div class="mailbox-shell">
    <div class="mailbox-header">
      <div>
        <p class="eyebrow">Sovereign communications</p>
        <h3>IME MAILBOX</h3>
      </div>
      <span class="domain-badge">iopic.world / mesh relay</span>
    </div>

    <div class="mailbox-grid">
      <aside class="mailbox-sidebar">
        <div class="summary-card">
          <span class="summary-label">Current relay</span>
          <strong>{{ selectedMailboxConfig.address }}</strong>
          <small>{{ selectedMailboxConfig.description }}</small>
        </div>

        <div class="mailbox-list">
          <MailAliasCard
            v-for="mailbox in mailboxes"
            :key="mailbox.address"
            :account="mailbox"
            :is-active="mailbox.address === selectedMailbox"
            @select="selectMailbox"
          />
        </div>
      </aside>

      <section class="mailbox-content">
        <div class="message-list">
          <button
            v-for="message in activeInbox"
            :key="message.id"
            type="button"
            class="message-item"
            :class="{ unread: message.unread, active: activeMessage?.id === message.id }"
            @click="openMessage(message.id)"
          >
            <div class="message-row">
              <span class="sender">{{ message.from }}</span>
              <span class="time">{{ message.time }}</span>
            </div>
            <strong>{{ message.subject }}</strong>
            <small>{{ message.preview }}</small>
          </button>
        </div>

        <article v-if="activeMessage" class="message-detail">
          <div class="message-detail-header">
            <div>
              <p class="eyebrow">{{ selectedMailbox }}</p>
              <h4>{{ activeMessage.subject }}</h4>
            </div>
            <button type="button" class="inline-button" @click="openMailClient(activeMessage)">Open mail client</button>
          </div>

          <div class="message-meta">
            <span>From: {{ activeMessage.from }}</span>
            <span>To: {{ activeMessage.to }}</span>
            <span>{{ activeMessage.time }}</span>
          </div>

          <div class="message-body" v-html="formatBody(activeMessage.body)"></div>
        </article>
      </section>
    </div>

    <div class="compose-panel">
      <div class="compose-toolbar">
        <div>
          <p class="eyebrow">Compose</p>
          <h4>Route a message</h4>
        </div>
        <span class="domain-badge">{{ selectedMailbox }}</span>
      </div>

      <form class="compose-form" @submit.prevent="sendMail">
        <label>
          <span>To</span>
          <input v-model="compose.to" type="email" placeholder="ime@iopic.world" />
        </label>

        <label>
          <span>Subject</span>
          <input v-model="compose.subject" type="text" placeholder="Sovereign update" />
        </label>

        <label>
          <span>Message</span>
          <textarea v-model="compose.body" rows="5" placeholder="Tell the other side what needs routing..."></textarea>
        </label>

        <div class="compose-actions">
          <button type="submit" class="primary-action">Send via IOPIC relay</button>
          <button type="button" class="secondary-action" @click="launchMailClient">Open default mail app</button>
        </div>
      </form>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue';
import MailAliasCard from './MailAliasCard.vue';

type MailMessage = {
  id: string;
  from: string;
  to: string;
  subject: string;
  preview: string;
  body: string;
  time: string;
  unread: boolean;
};

type MailAccount = {
  name: string;
  address: string;
  alias: string;
  status: string;
  unread: number;
  description: string;
  accent: string;
};

const mailboxes = ref<MailAccount[]>([
  {
    name: 'Ime Core',
    address: 'ime@iopic.world',
    alias: 'ime@iopic.world',
    status: 'live',
    unread: 2,
    description: 'Primary sovereign mailbox for direct IOPIC communications.',
    accent: '#67e8f9',
  },
  {
    name: 'Treasury',
    address: 'treasury@iopic.world',
    alias: 'treasury@iopic.world',
    status: 'priority',
    unread: 1,
    description: 'Alias route for treasury, funding, and governance updates.',
    accent: '#a78bfa',
  },
]);

const messageBank = ref<Record<string, MailMessage[]>>({
  'ime@iopic.world': [
    {
      id: 'ime-001',
      from: 'team@iopic.world',
      to: 'ime@iopic.world',
      subject: 'Sovereign mesh heartbeat confirmed',
      preview: 'The latest mesh relay is clean and synchronized with the global fabric.',
      body: 'The sovereign mesh heartbeat has been confirmed. All core relay threads remain synchronized and the IOPIC world substrate is stable. Please review the latest governance updates and confirm the next funding cycle.',
      time: '08:12',
      unread: true,
    },
    {
      id: 'ime-002',
      from: 'funding@iopic.world',
      to: 'ime@iopic.world',
      subject: 'Treasury briefing attached',
      preview: 'A funding summary was published for the next sovereign node maintenance rotation.',
      body: 'Please review the treasury briefing for the next sovereign maintenance cycle. The funding stream remains aligned with the ecosystem restoration budget and node health requirements.',
      time: 'Yesterday',
      unread: false,
    },
  ],
  'treasury@iopic.world': [
    {
      id: 'treasury-001',
      from: 'global-council@iopic.world',
      to: 'treasury@iopic.world',
      subject: 'Capital relay request approved',
      preview: 'The treasury alias has been approved for the next funding choreography window.',
      body: 'The Treasury alias is active and capital relay approvals are now routed through the funding lane. Please confirm the distribution and provisioning plan before the next governance cycle.',
      time: '09:04',
      unread: true,
    },
    {
      id: 'treasury-002',
      from: 'node-ops@iopic.world',
      to: 'treasury@iopic.world',
      subject: 'Infrastructure reserve status',
      preview: 'Node maintenance reserve remains healthy and within the sovereign threshold.',
      body: 'Infrastructure reserve status remains healthy and within the favorable operating band. Please review the reserve report and confirm any additional maintenance cost authorization needed for the next mesh cycle.',
      time: 'Mon',
      unread: false,
    },
  ],
});

const selectedMailbox = ref('ime@iopic.world');
const compose = ref({
  to: 'ime@iopic.world',
  subject: '',
  body: '',
});
const activeMessageId = ref<string | null>(null);

const selectedMailboxConfig = computed(() =>
  mailboxes.value.find((mailbox) => mailbox.address === selectedMailbox.value) ?? mailboxes.value[0]
);

const activeInbox = computed(() => messageBank.value[selectedMailbox.value] ?? []);

const activeMessage = computed(() => {
  if (!activeMessageId.value) {
    return activeInbox.value[0] ?? null;
  }

  return activeInbox.value.find((message) => message.id === activeMessageId.value) ?? activeInbox.value[0] ?? null;
});

const selectMailbox = (address: string) => {
  selectedMailbox.value = address;
  compose.value.to = address;

  const inbox = messageBank.value[address] ?? [];
  activeMessageId.value = inbox[0]?.id ?? null;
};

const openMessage = (messageId: string) => {
  activeMessageId.value = messageId;

  const inbox = messageBank.value[selectedMailbox.value] ?? [];
  const message = inbox.find((item) => item.id === messageId);
  if (message) {
    message.unread = false;
  }
};

const formatBody = (body: string) => body.replace(/\n/g, '<br />');

const openMailClient = (message?: MailMessage) => {
  if (typeof window === 'undefined') return;

  const target = message?.to ?? compose.value.to ?? selectedMailbox.value;
  const subject = encodeURIComponent(message?.subject ?? compose.value.subject ?? 'Sovereign update');
  const body = encodeURIComponent(message?.body ?? compose.value.body ?? '');

  window.location.href = `mailto:${target}?subject=${subject}&body=${body}`;
};

const launchMailClient = () => {
  openMailClient();
};

const sendMail = () => {
  const target = (compose.value.to || selectedMailbox.value).trim();
  const subject = compose.value.subject.trim() || 'Sovereign relay message';
  const body = compose.value.body.trim() || 'No message body provided.';

  if (!target) return;

  const incomingMessage: MailMessage = {
    id: `draft-${Date.now()}`,
    from: 'ime@iopic.world',
    to: target,
    subject,
    preview: body.slice(0, 80),
    body,
    time: 'now',
    unread: false,
  };

  const inbox = messageBank.value[target] ?? [];
  messageBank.value[target] = [incomingMessage, ...inbox];
  compose.value = { to: target, subject: '', body: '' };
  selectedMailbox.value = target;
  activeMessageId.value = incomingMessage.id;

  if (typeof window !== 'undefined') {
    window.location.href = `mailto:${target}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  }
};

selectMailbox(selectedMailbox.value);
</script>

<style scoped>
.mailbox-shell {
  display: grid;
  gap: 1.25rem;
  padding: 1.25rem;
  border-radius: 22px;
  background: rgba(2, 6, 23, 0.86);
  border: 1px solid rgba(103, 232, 249, 0.15);
  box-shadow: 0 20px 42px rgba(2, 6, 23, 0.25);
}

.mailbox-header,
.compose-toolbar,
.message-detail-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
}

.eyebrow {
  margin: 0 0 0.3rem;
  color: #67e8f9;
  font-size: 0.68rem;
  letter-spacing: 0.16em;
  text-transform: uppercase;
}

.mailbox-header h3,
.compose-toolbar h4,
.message-detail-header h4 {
  margin: 0;
  color: #f8fdff;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.domain-badge {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 0.4rem 0.7rem;
  border-radius: 999px;
  background: rgba(103, 232, 249, 0.09);
  border: 1px solid rgba(103, 232, 249, 0.2);
  color: #dff8ff;
  font-size: 0.68rem;
  letter-spacing: 0.1em;
  text-transform: uppercase;
}

.mailbox-grid {
  display: grid;
  grid-template-columns: minmax(260px, 0.88fr) minmax(0, 1.8fr);
  gap: 1rem;
}

.mailbox-sidebar,
.mailbox-content,
.compose-panel {
  border-radius: 18px;
  background: rgba(8, 15, 25, 0.76);
  border: 1px solid rgba(103, 232, 249, 0.16);
}

.mailbox-sidebar {
  display: grid;
  gap: 1rem;
  padding: 1rem;
}

.summary-card {
  display: grid;
  gap: 0.42rem;
  padding: 1rem;
  border-radius: 16px;
  background: linear-gradient(135deg, rgba(9, 20, 34, 0.94), rgba(14, 88, 100, 0.66));
  border: 1px solid rgba(34, 211, 238, 0.28);
}

.summary-label {
  font-size: 0.66rem;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: #67e8f9;
}

.summary-card strong {
  font-size: 1.1rem;
  color: #f8fdff;
}

.summary-card small {
  color: rgba(226, 247, 255, 0.72);
}

.mailbox-list {
  display: grid;
  gap: 0.8rem;
}

.mailbox-content {
  display: grid;
  grid-template-columns: minmax(220px, 0.8fr) minmax(0, 1.4fr);
  gap: 1rem;
  padding: 1rem;
}

.message-list {
  display: grid;
  gap: 0.7rem;
}

.message-item {
  width: 100%;
  display: grid;
  gap: 0.45rem;
  padding: 0.8rem 0.9rem;
  border-radius: 14px;
  background: rgba(15, 23, 42, 0.82);
  border: 1px solid rgba(103, 232, 249, 0.12);
  color: rgba(226, 247, 255, 0.8);
  text-align: left;
  cursor: pointer;
  transition: transform 0.15s ease, border-color 0.15s ease;
}

.message-item:hover,
.message-item.active {
  transform: translateY(-1px);
  border-color: rgba(103, 232, 249, 0.3);
}

.message-item.unread {
  background: rgba(15, 31, 48, 0.92);
}

.message-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.8rem;
}

.sender,
.time,
.message-meta {
  font-size: 0.72rem;
  letter-spacing: 0.06em;
  text-transform: uppercase;
}

.sender {
  color: #dff8ff;
  font-weight: 700;
}

.time {
  color: #a5f3fc;
}

.message-item strong {
  font-size: 0.92rem;
  line-height: 1.4;
  color: #f8fdff;
}

.message-item small {
  color: rgba(226, 247, 255, 0.7);
  line-height: 1.5;
}

.message-detail {
  display: grid;
  gap: 1rem;
  padding: 1rem;
  border-radius: 16px;
  background: rgba(15, 23, 42, 0.78);
  border: 1px solid rgba(103, 232, 249, 0.12);
}

.inline-button,
.primary-action,
.secondary-action {
  border: 1px solid rgba(103, 232, 249, 0.22);
  border-radius: 12px;
  background: rgba(103, 232, 249, 0.08);
  padding: 0.6rem 0.8rem;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: #dff8ff;
  cursor: pointer;
}

.primary-action {
  background: rgba(56, 189, 248, 0.09);
  border-color: rgba(103, 232, 249, 0.3);
}

.secondary-action {
  background: rgba(167, 139, 250, 0.08);
  border-color: rgba(167, 139, 250, 0.3);
}

.message-meta {
  display: flex;
  flex-wrap: wrap;
  gap: 0.7rem;
  color: rgba(226, 247, 255, 0.7);
}

.message-body {
  line-height: 1.7;
  color: rgba(226, 247, 255, 0.83);
  white-space: pre-wrap;
}

.compose-panel {
  padding: 1rem;
}

.compose-form {
  display: grid;
  gap: 1rem;
  margin-top: 1rem;
}

.compose-form label {
  display: grid;
  gap: 0.5rem;
  color: rgba(226, 247, 255, 0.84);
  font-weight: 600;
}

.compose-form input,
.compose-form textarea {
  width: 100%;
  border-radius: 12px;
  border: 1px solid rgba(103, 232, 249, 0.18);
  background: rgba(2, 6, 23, 0.75);
  color: #f8fdff;
  padding: 0.8rem 0.9rem;
  font: inherit;
}

.compose-form input::placeholder,
.compose-form textarea::placeholder {
  color: rgba(226, 247, 255, 0.42);
}

.compose-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 0.75rem;
}

@media (max-width: 980px) {
  .mailbox-grid,
  .mailbox-content {
    grid-template-columns: 1fr;
  }
}
</style>
