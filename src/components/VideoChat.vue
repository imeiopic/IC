<template>
  <div class="video-chat-panel">
    <div class="video-chat-header">VIDEO_CHAT</div>
    <div class="video-chat-body">
      <div class="video-call">Peer stream ready</div>
    </div>
  </div>
</template>

<script setup lang="ts"></script>

<style scoped>
.video-chat-panel {
  background: rgba(16, 16, 24, 0.94);
  border: 1px solid rgba(255, 255, 255, 0.12);
  border-radius: 18px;
  overflow: hidden;
}
.video-chat-header {
  padding: 0.8rem 1rem;
  border-bottom: 1px solid rgba(255, 255, 255, 0.08);
  color: #7dd3fc;
  font-size: 0.7rem;
  letter-spacing: 0.14em;
  font-weight: 700;
}
.video-chat-body {
  padding: 1rem;
}
.video-call {
  min-height: 120px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 12px;
  background: linear-gradient(135deg, rgba(14, 116, 144, 0.25), rgba(17, 24, 39, 0.6));
  color: #e2e8f0;
  font-weight: 600;
}
</style>
