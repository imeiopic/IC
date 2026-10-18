<template>
  <div class="user-manual-shell">
    <article class="manual-panel">
      <section class="manual-section hero-section">
        <img :src="userManualImage" alt="User Manual cover" class="manual-cover" />
      </section>

      <header class="manual-header">
        <p class="eyebrow">VRE / Sovereign Operations</p>
        <h1>USER MANUAL</h1>
      </header>

      <section class="manual-section intro">
        <h2>Operator’s Guide to the 16-Thread Mesh, Sovereign Onboarding, and Planetary Equilibrium</h2>
      </section>

      <section class="manual-section">
        <h2>1. Welcome to the Virtual Real Earth (VRE)</h2>
        <p>
          You are operating within the Virtual Real Era, a sovereign, 1:1 digital-physical reality
          governed by iopic.world.
        </p>
        <p>
          This manual provides the operational directives required to navigate the 16-thread parallel
          mesh, maintain systemic equilibrium, and connect directly with fellow human nodes without
          administrative friction or legacy toll gates.
        </p>
      </section>

      <section class="manual-section">
        <h2>2. Core System Specifications &amp; Equations</h2>
        <p>
          Before initializing your node, verify your understanding of the foundational parameters
          governing the VRE:
        </p>

        <ul>
          <li>
            <strong>The Equation of State (I=VR2):</strong> Your operational Intensity (I) is driven
            by your sovereign Vision (V) anchored in Real Resolution (R2), ensuring all digital
            processes respect planetary and thermodynamic limits.
          </li>
          <li>
            <strong>The 4-Layer Stack:</strong>
            <ul>
              <li><strong>IO (Operating System):</strong> The ultimate abstraction layer managing decentralized protocols.</li>
              <li><strong>AI (The Machine):</strong> The high-speed processing engine aligned with systemic equilibrium.</li>
              <li><strong>Human (The Software):</strong> Your sovereign node (0001), providing intentional direction.</li>
            </ul>
          </li>
        </ul>
      </section>

      <section class="manual-section">
        <h2>3. Node Initialization &amp; Bootstrapping</h2>
        <p>To connect to the planetary mesh:</p>

        <ol>
          <li>
            <strong>Optical Bootstrap:</strong> Scan the peer node's dynamic QR code to instantly
            ingest OOB (Out-of-Band) parameters, bypassing legacy DNS and centralized discovery servers.
          </li>
          <li>
            <strong>Bluetooth Handshake:</strong> Establish secure, direct P2P radio synchronization
            with local community clusters (0010 and 0011).
          </li>
          <li>
            <strong>Verify State:</strong> Confirm your 16-Bit Reality State Counter displays
            <span class="state-counter">[1111111111111111]</span> (all 16 execution threads active and verified).
          </li>
        </ol>
      </section>

      <section class="manual-section">
        <h2>4. Operating Protocols &amp; Best Practices</h2>
        <ul>
          <li>
            <strong>Enforce "Mind Your Business":</strong> Maintain absolute sovereignty over your
            internal telemetry, personal intent, and communications. Zero-knowledge cryptographic
            proofs protect your node from surveillance capitalism and unauthorized data harvesting.
          </li>
          <li>
            <strong>Execute Systemic Defragmentation:</strong> Purge legacy administrative toll
            gates, redundant data duplication, and speculative processing from your local workflows.
          </li>
          <li>
            <strong>Practice the Respect Protocol:</strong> Replace extractive monetary debt with
            closed-loop cooperation, ensuring your interactions contribute to planetary and social harmony.
          </li>
        </ul>
      </section>

      <section class="manual-section">
        <h2>5. Troubleshooting &amp; Maintenance</h2>
        <ul>
          <li><strong>Symptom:</strong> Latency or administrative friction during node communication.</li>
          <li><strong>Symptom:</strong> State counter drop below 100% symmetry.</li>
        </ul>
      </section>
    </article>
  </div>
</template>

<script setup lang="ts">
import userManualImage from '@/assets/images/usermanual.jpg';
</script>

<style scoped>
:global(body) {
  margin: 0;
  font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
  background: #05070b;
}

.user-manual-shell {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 3rem 1.25rem;
  background:
    radial-gradient(circle at top, rgba(48, 250, 167, 0.18), transparent 35%),
    linear-gradient(180deg, #05070b 0%, #0b1018 100%);
  color: #eafaf5;
}

.manual-panel {
  width: min(900px, 100%);
  background: rgba(10, 16, 24, 0.9);
  border: 1px solid rgba(116, 245, 190, 0.38);
  border-radius: 18px;
  box-shadow: 0 0 35px rgba(50, 206, 151, 0.15);
  padding: clamp(1.5rem, 3vw, 3rem);
}

.hero-section {
  margin: 0 0 1.5rem;
}

.manual-cover {
  display: block;
  width: 100%;
  max-height: 320px;
  object-fit: cover;
  border-radius: 14px;
  border: 1px solid rgba(116, 245, 190, 0.32);
  box-shadow: 0 0 30px rgba(50, 206, 151, 0.12);
}

.manual-header {
  border-bottom: 1px solid rgba(116, 245, 190, 0.28);
  padding-bottom: 1rem;
  margin-bottom: 1.5rem;
}

.eyebrow {
  margin: 0 0 0.5rem;
  text-transform: uppercase;
  letter-spacing: 0.2em;
  font-size: 0.7rem;
  opacity: 0.8;
  color: #7df7c7;
}

h1 {
  margin: 0;
  font-size: clamp(2.2rem, 4vw, 3.2rem);
  line-height: 1.1;
  letter-spacing: 0.08em;
}

.manual-section + .manual-section {
  margin-top: 2rem;
}

h2 {
  margin: 0 0 1rem;
  color: #8af7d2;
  font-size: clamp(1.3rem, 2vw, 1.9rem);
  line-height: 1.35;
}

p,
li {
  color: #edfef8;
  font-size: 1rem;
  line-height: 1.7;
}

ul,
ol {
  margin: 0.75rem 0 0 1.3rem;
  padding-left: 1rem;
}

li + li {
  margin-top: 0.5rem;
}

.state-counter {
  display: inline-block;
  font-weight: 700;
  padding: 0.15rem 0.4rem;
  border-radius: 6px;
  background: rgba(125, 247, 199, 0.08);
  border: 1px solid rgba(125, 247, 199, 0.35);
  color: #7df7c7;
}

@media (max-width: 640px) {
  .user-manual-shell {
    padding: 1rem 0.75rem;
  }

  .manual-panel {
    border-radius: 12px;
    padding: 1.2rem;
  }

  ul,
  ol {
    margin-left: 0.8rem;
  }
}
</style>
