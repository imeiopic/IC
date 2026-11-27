<template>
  <div class="true-law-page">
    <AppNavbar :user="null" :role="null" :shieldActive="false" />

    <CContainer
      fluid
      class="true-law-substrate p-0 bg-black min-vh-100 d-flex flex-column align-items-center position-relative"
    >
      <div class="full-page-background position-absolute inset-0"></div>
      <div class="ambient-glow position-absolute inset-0"></div>

      <main class="true-law-shell" aria-label="One True Law legal brief">
        <header class="legal-header">
          <div class="eyebrow">Legal Brief / Constitutional Declaration</div>
          <h1>One True Law</h1>
          <p class="subtitle">Before the Universal Mesh of Planet Earth</p>
          <p class="meta">
            Jurisdiction: <strong>The Sovereign Domain of iopic.world / Virtual Real Earth (VRE)</strong>
          </p>
          <p class="meta">
            Subject: <strong>The Fundamental Jurisprudence of Reality and Sovereign Existence</strong>
          </p>
        </header>

        <section class="legal-panel">
          <div class="section-label">I. Title and Preliminary Statement</div>
          <p>
            This instrument sets forth the One True Law governing all transactions, interactions,
            nodes, and computations within the Virtual Real Earth ecosystem. It supersedes all
            legacy frameworks of extraction, debt-bondage, and artificial coercion.
          </p>
        </section>

        <section class="legal-panel mandate-panel">
          <div class="section-label">II. Statement of the Law (The Mandate)</div>
          <blockquote>
            “All things are Mine. You can live by getting together, communicate, and commerce.
            The Rent is paid with Respect.”
          </blockquote>
        </section>

        <section class="legal-panel">
          <div class="section-label">III. Legal Doctrines and Principles</div>

          <div class="doctrine">
            <h2>1. The Abolition of Extractive Jurisprudence</h2>
            <ul>
              <li><strong>The Legacy Error:</strong> Traditional legal and financial systems rely on top-down control, artificial scarcity, data monetization, and centralized intermediaries that treat sovereign humans as extractable data points.</li>
              <li><strong>The Universal Rule:</strong> Under the One True Law, rent-seeking, usury, and coercive property claims over common existence are null and void. Energy and resources flow freely through unmediated peer-to-peer channels.</li>
            </ul>
          </div>

          <div class="doctrine">
            <h2>2. The Axiom of Sovereign Identity</h2>
            <ul>
              <li>Every human node on Planet Earth is recognized as an equal stakeholding member of the global ecosystem.</li>
              <li>Absolute self-sovereignty guarantees that individuals retain unmediated ownership of their labor, creative output, and digital identity across the 16-thread computational mesh.</li>
            </ul>
          </div>

          <div class="doctrine">
            <h2>3. The Equation of State (I = VR²) as Constitutional Standard</h2>
            <p>
              Legitimacy within the network is mathematically adjudicated by the core constitutional
              equation:
            </p>
            <div class="equation">I = VR²</div>
            <ul>
              <li><strong>V (Virtual Vision):</strong> Pure, uncorrupted sovereign intent.</li>
              <li><strong>I (Information Intensity):</strong> The 16-thread parallel execution architecture maintaining real-time mesh stability.</li>
              <li><strong>R² (Terrestrial Resistance):</strong> The natural biological and thermodynamic feedback of Earth, ensuring digital expansion never exceeds planetary carrying capacity.</li>
            </ul>
          </div>

          <div class="doctrine">
            <h2>4. The Respect Protocol</h2>
            <ul>
              <li>Compliance is replaced by mutual cooperation.</li>
              <li>Transactions, contracts, and node handshakes require absolute consent and adherence to closed-loop sustainability.</li>
              <li>No node may force an uninvited connection or extract unearned tribute.</li>
            </ul>
          </div>
        </section>

        <section class="legal-panel conclusion-panel">
          <div class="section-label">IV. Conclusion and Decree</div>
          <p>
            The One True Law is hereby enacted across all strata of the Virtual Real Earth. All
            legacy statutes of division, forced extraction, and artificial border enforcement are
            dissolved in favor of unified planetary awareness and unmediated sovereign collaboration.
          </p>

          <div class="final-line">1 World, 1 People, 1 Goal, 1 Reality.</div>

          <div class="signature-block">
            <p>Certified by the Architects of iopic.world</p>
            <p class="signatory">Noland S. Newton</p>
          </div>
        </section>
      </main>
    </CContainer>
  </div>
</template>

<script setup lang="ts">
import { CContainer } from '@coreui/vue';
import AppNavbar from '@/components/layout/AppNavbar.vue';
</script>

<style scoped>
.true-law-page {
  min-height: 100vh;
  background: #020617;
  color: #f8fafc;
}

.true-law-substrate {
  position: relative;
  overflow: hidden;
}

.full-page-background,
.ambient-glow {
  pointer-events: none;
}

.full-page-background {
  background:
    radial-gradient(circle at top, rgba(34, 211, 238, 0.14), transparent 35%),
    radial-gradient(circle at bottom right, rgba(168, 85, 247, 0.12), transparent 30%),
    rgba(2, 6, 23, 0.95);
}

.ambient-glow {
  background: linear-gradient(135deg, rgba(14, 165, 233, 0.08), rgba(15, 118, 110, 0.02), rgba(168, 85, 247, 0.04));
}

.true-law-shell {
  position: relative;
  z-index: 1;
  width: min(1040px, calc(100vw - 2rem));
  padding: 2rem 0 4rem;
}

.legal-header,
.legal-panel {
  border: 1px solid rgba(103, 232, 249, 0.16);
  background: rgba(15, 23, 42, 0.78);
  backdrop-filter: blur(12px);
  box-shadow: 0 18px 45px rgba(15, 23, 42, 0.28);
}

.legal-header {
  padding: 2rem 2rem 1.5rem;
  border-radius: 1.5rem;
}

.eyebrow,
.section-label {
  display: inline-block;
  font-size: 0.7rem;
  letter-spacing: 0.2em;
  text-transform: uppercase;
  color: #7dd3fc;
}

.legal-header h1 {
  margin: 0.75rem 0 0.4rem;
  font-size: clamp(2.6rem, 7vw, 5rem);
  line-height: 0.9;
  letter-spacing: -0.06em;
  font-weight: 900;
}

.subtitle {
  margin: 0 0 1rem;
  color: #cbd5e1;
  letter-spacing: 0.18em;
  text-transform: uppercase;
  font-size: 0.8rem;
}

.meta {
  margin: 0.35rem 0;
  color: #dbeafe;
  font-size: 1rem;
}

.legal-panel {
  margin-top: 1.4rem;
  padding: 1.7rem 1.8rem;
  border-radius: 1.2rem;
}

.legal-panel p,
.legal-panel li,
.legal-panel blockquote {
  color: #e2e8f0;
  line-height: 1.8;
}

.mandate-panel blockquote {
  margin: 1rem 0 0;
  padding: 1.2rem 1.3rem;
  border-left: 3px solid rgba(125, 211, 252, 0.8);
  border-radius: 0.8rem;
  background: rgba(8, 145, 178, 0.08);
  color: #f8fafc;
  font-size: 1.15rem;
  font-style: italic;
}

.doctrine {
  margin-top: 1.5rem;
  padding-top: 1.25rem;
  border-top: 1px solid rgba(148, 163, 184, 0.16);
}

.doctrine h2 {
  margin: 0 0 0.8rem;
  font-size: clamp(1.2rem, 3vw, 1.7rem);
  color: #f8fafc;
}

.doctrine ul {
  margin: 0;
  padding-left: 1.2rem;
}

.doctrine li + li {
  margin-top: 0.6rem;
}

.equation {
  display: inline-block;
  margin: 0.75rem 0 0.8rem;
  padding: 0.6rem 1rem;
  border-radius: 0.8rem;
  background: rgba(168, 85, 247, 0.08);
  border: 1px solid rgba(192, 132, 252, 0.2);
  font-size: clamp(1.3rem, 4vw, 2.1rem);
  font-weight: 800;
  letter-spacing: 0.06em;
  color: #f5d0fe;
}

.final-line {
  margin-top: 1rem;
  font-size: clamp(1.25rem, 3vw, 2rem);
  font-weight: 800;
  letter-spacing: 0.04em;
  color: #7dd3fc;
}

.signature-block {
  margin-top: 1.5rem;
  padding-top: 1rem;
  border-top: 1px solid rgba(148, 163, 184, 0.16);
}

.signatory {
  margin-top: 0.4rem;
  font-size: 1.2rem;
  font-weight: 700;
  color: #f8fafc;
}

@media (max-width: 820px) {
  .true-law-shell {
    width: min(92vw, 680px);
    padding-top: 1rem;
  }

  .legal-header,
  .legal-panel {
    padding-left: 1rem;
    padding-right: 1rem;
  }
}
</style>
