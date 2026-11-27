<template>
  <aside class="member-panel">
    <div class="member-panel__header">
      <span>People</span>
      <span class="member-count">{{ participants.length }}</span>
    </div>

    <ul class="member-list">
      <li v-for="member in participants" :key="member.id" class="member-item" :class="{ moderator: member.role === 'Moderator' }">
        <div class="member-avatar" :class="member.online ? 'online' : 'offline'">
          {{ member.name.charAt(0) }}
        </div>

        <div class="member-copy">
          <strong>{{ member.name }}</strong>
          <small>{{ member.role }}</small>
        </div>

        <span class="presence-badge" :class="member.online ? 'online' : 'offline'">
          {{ member.online ? 'Live' : 'Away' }}
        </span>
      </li>
    </ul>
  </aside>
</template>

<script setup lang="ts">
export type Member = {
  id: string;
  name: string;
  role: string;
  online: boolean;
};

withDefaults(
  defineProps<{
    participants?: Member[];
  }>(),
  {
    participants: () => [],
  },
);
</script>

<style scoped>
.member-panel {
  display: flex;
  flex-direction: column;
  width: min(100%, 260px);
  border: 1px solid rgba(103, 232, 249, 0.18);
  border-radius: 18px;
  background: rgba(2, 6, 23, 0.7);
  overflow: hidden;
}

.member-panel__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
  padding: 0.8rem 0.9rem;
  border-bottom: 1px solid rgba(103, 232, 249, 0.12);
  color: #dff8ff;
  font-size: 0.68rem;
  letter-spacing: 0.12em;
  text-transform: uppercase;
}

.member-count {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 1.8rem;
  height: 1.8rem;
  border-radius: 999px;
  background: rgba(34, 211, 238, 0.12);
  border: 1px solid rgba(103, 232, 249, 0.24);
  color: #67e8f9;
}

.member-list {
  list-style: none;
  margin: 0;
  padding: 0.75rem;
  display: grid;
  gap: 0.6rem;
}

.member-item {
  display: flex;
  align-items: center;
  gap: 0.7rem;
  padding: 0.6rem 0.55rem;
  border-radius: 12px;
  background: rgba(15, 23, 42, 0.6);
  border: 1px solid rgba(103, 232, 249, 0.08);
}

.member-item.moderator {
  border-color: rgba(250, 204, 21, 0.28);
  background: rgba(250, 204, 21, 0.08);
}

.member-avatar {
  display: grid;
  place-items: center;
  width: 2.1rem;
  height: 2.1rem;
  border-radius: 50%;
  font-weight: 800;
  color: #ecfeff;
  background: linear-gradient(135deg, rgba(10, 120, 145, 0.72), rgba(15, 118, 110, 0.5));
}

.member-avatar.online {
  box-shadow: 0 0 12px rgba(110, 231, 183, 0.5);
}

.member-avatar.offline {
  opacity: 0.8;
  background: linear-gradient(135deg, rgba(51, 65, 85, 0.9), rgba(17, 24, 39, 0.7));
}

.member-copy {
  display: flex;
  flex: 1;
  flex-direction: column;
  min-width: 0;
}

.member-copy strong {
  color: #ecfeff;
  font-size: 0.82rem;
}

.member-copy small {
  color: #94a3b8;
  font-size: 0.62rem;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.presence-badge {
  border-radius: 999px;
  padding: 0.25rem 0.5rem;
  font-size: 0.58rem;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  border: 1px solid transparent;
}

.presence-badge.online {
  background: rgba(16, 185, 129, 0.12);
  border-color: rgba(16, 185, 129, 0.3);
  color: #a7f3d0;
}

.presence-badge.offline {
  background: rgba(148, 163, 184, 0.08);
  border-color: rgba(148, 163, 184, 0.18);
  color: #cbd5e1;
}
</style>
