<template>
  <div class="grounding-page">
    <div class="grounding-shell">
      <header class="grounding-header">
        <p class="eyebrow">NODE_GROUNDING</p>
        <h1>PROCESSING_DISABLED</h1>
      </header>

      <section class="card-grid">
        <div class="card main-card">
          <div class="quote-box">
            <div class="quote-label">Status</div>
            <div class="quote-value">Stripe checkout is disabled for this build.</div>
          </div>

          <div class="note">
            Grounding proceeds through the local bank or sponsor flow without external card processing.
          </div>
        </div>

        <aside class="card side-card">
          <button class="primary-button" @click="router.push('/onboarding')">CONTINUE_TO_IDENTITY</button>
        </aside>
      </section>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useRouter } from 'vue-router';

const router = useRouter();
</script>

<style scoped>
.grounding-page { min-height: 100vh; display: flex; align-items: center; justify-content: center; background: radial-gradient(circle at top, rgba(34, 211, 238, 0.18), transparent 35%), linear-gradient(180deg, #020817, #01060d 65%); color: #e2f7ff; padding: 32px 16px; }
.grounding-shell { width: min(820px, 100%); }
.eyebrow { margin: 0 0 8px; font-size: 0.72rem; letter-spacing: 0.2em; color: #7dd3fc; text-transform: uppercase; }
h1 { margin: 0 0 16px; font-size: clamp(2rem, 3vw, 3rem); font-weight: 900; }
.card-grid { display: grid; grid-template-columns: 1.5fr 0.9fr; gap: 20px; }
.card { background: rgba(8, 15, 25, 0.96); border: 1px solid rgba(125, 211, 252, 0.2); border-radius: 1.2rem; padding: 1.2rem; }
.main-card, .side-card { display: grid; gap: 12px; }
.quote-box { border: 1px solid rgba(103, 232, 249, 0.25); background: rgba(14, 165, 233, 0.06); border-radius: 12px; padding: 0.9rem; }
.quote-label { color: #7dd3fc; font-size: 0.7rem; text-transform: uppercase; letter-spacing: 0.12em; }
.quote-value { margin-top: 0.25rem; color: #ecfeff; font-weight: 900; }
.note { color: #dbeafe; line-height: 1.6; }
.primary-button { width: 100%; border-radius: 12px; padding: 0.85rem 1rem; font-weight: 900; letter-spacing: 0.12em; text-transform: uppercase; border: 1px solid rgba(103, 232, 249, 0.4); background: linear-gradient(135deg, rgba(103, 232, 249, 0.22), rgba(56, 189, 248, 0.12)); color: #ecfeff; }
@media (max-width: 768px) { .card-grid { grid-template-columns: 1fr; } }
</style>
