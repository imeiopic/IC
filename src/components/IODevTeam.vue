<template>
  <section class="iodevteam-shell">
    <header class="hero">
      <div class="hero-copy">
        <p class="eyebrow">IODevTeam</p>
        <h2>Build the sovereign digital substrate of iopic.world</h2>
        <p class="lede">
          The IODevTeam brings together engineers, designers, protocol minds, and operators who want to help extend the
          iopic.world framework into a more resilient, transparent, and globally grounded digital civilization.
        </p>
      </div>
      <div class="hero-badge">Open collaboration</div>
    </header>

    <div class="team-grid">
      <article class="info-card">
        <p class="card-label">What we build</p>
        <ul>
          <li>Interface systems and sovereign dashboards</li>
          <li>Infrastructure for mesh communications and trust</li>
          <li>Research in spatial computing, identity, and governance</li>
          <li>Operational tooling for a living, distributed platform</li>
        </ul>
      </article>

      <article class="info-card">
        <p class="card-label">Who we’re looking for</p>
        <ul>
          <li>Frontend and systems engineers</li>
          <li>Designers and visual architects</li>
          <li>Back-end and cloud operators</li>
          <li>Researchers and protocol thinkers</li>
        </ul>
      </article>
    </div>

    <Contriduter />
  </section>
</template>

<script setup lang="ts">
import Contriduter from './Contriduter.vue';
</script>

<style scoped>
.iodevteam-shell {
  display: grid;
  gap: 1.5rem;
  padding: 1.5rem;
  border-radius: 18px;
  border: 1px solid rgba(103, 232, 249, 0.18);
  background: rgba(2, 6, 23, 0.9);
  color: #e2f4ff;
}

.hero {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 1rem;
  flex-wrap: wrap;
}

.hero-copy {
  max-width: 760px;
}

.eyebrow {
  margin: 0 0 0.5rem;
  font-size: 0.72rem;
  letter-spacing: 0.18em;
  text-transform: uppercase;
  color: #67e8f9;
}

h2 {
  margin: 0;
  font-size: clamp(1.8rem, 3vw, 2.8rem);
  line-height: 1.1;
  color: #f8fdff;
}

.lede {
  margin: 0.9rem 0 0;
  color: rgba(224, 242, 254, 0.8);
  line-height: 1.7;
  max-width: 62ch;
}

.hero-badge {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 0.65rem 1rem;
  border-radius: 999px;
  background: rgba(34, 211, 238, 0.12);
  border: 1px solid rgba(103, 232, 249, 0.3);
  color: #a5f3fc;
  font-size: 0.72rem;
  letter-spacing: 0.12em;
  text-transform: uppercase;
}

.team-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
  gap: 1rem;
}

.info-card {
  border: 1px solid rgba(103, 232, 249, 0.18);
  border-radius: 14px;
  background: rgba(10, 15, 23, 0.88);
  padding: 1.2rem 1.1rem;
}

.card-label {
  margin: 0 0 0.8rem;
  color: #67e8f9;
  font-size: 0.72rem;
  letter-spacing: 0.14em;
  text-transform: uppercase;
}

ul {
  margin: 0;
  padding-left: 1.1rem;
  color: rgba(224, 242, 254, 0.9);
  display: grid;
  gap: 0.75rem;
  line-height: 1.5;
}
</style>
