<template>
  <div class="patent-page">
    <div class="patent-shell">
      <header class="patent-header">
        <p class="kicker"># LETTERS PATENT FOR SOVEREIGN INVENTION</p>
        <h1>United States Patent Office / Virtual Real Earth Registry</h1>
      </header>

      <div class="patent-meta" aria-label="Patent metadata">
        <div v-for="meta in metadata" :key="meta.label">
          <span>{{ meta.label }}</span>
          <strong>{{ meta.value }}</strong>
        </div>
      </div>

      <main class="patent-body">
        <section class="title-block">
          <h2>UNITED STATES PATENT SPECIFICATION</h2>
          <p class="heading-label">INVENTION TITLE:</p>
          <h3>{{ specificationTitle }}</h3>
        </section>

        <section v-for="section in sections" :key="section.heading" class="patent-section">
          <h4>{{ section.heading }}</h4>

          <template v-if="section.type === 'paragraphs'">
            <p v-for="(paragraph, index) in section.content" :key="`${section.heading}-${index}`" v-html="paragraph" />
          </template>

          <template v-else-if="section.type === 'list'">
            <ol v-if="section.ordered">
              <li v-for="(item, index) in section.content" :key="`${section.heading}-item-${index}`" v-html="item" />
            </ol>
            <ul v-else>
              <li v-for="(item, index) in section.content" :key="`${section.heading}-item-${index}`" v-html="item" />
            </ul>
          </template>

          <template v-else-if="section.type === 'claim-block'">
            <p>What is claimed is:</p>
            <ol>
              <li v-for="(claim, index) in section.content" :key="`${section.heading}-claim-${index}`">
                <div v-html="claim.summary" />

                <ul v-if="claim.bullets" class="claim-list">
                  <li v-for="(bullet, bulletIndex) in claim.bullets" :key="`${section.heading}-bullet-${index}-${bulletIndex}`" v-html="bullet" />
                </ul>

                <template v-if="claim.formula">
                  <p class="formula-block"><span class="formula">{{ claim.formula }}</span></p>
                  <p v-html="claim.detail" />
                </template>
              </li>
            </ol>
          </template>

          <p v-if="section.finalStrap" class="final-strap">{{ section.finalStrap }}</p>
        </section>
      </main>
    </div>
  </div>
</template>

<script setup lang="ts">
const metadata = [
  { label: 'Filing Date', value: 'October 20, 2026' },
  { label: 'Assignee', value: 'Noland S. Newton, iopic.world Platforms' },
]

const specificationTitle =
  'SYSTEM AND METHOD FOR SECURING AND GOVERNING DIGITAL SPACE THROUGH AND AROUND PLANET EARTH (THE VIRTUAL REAL EARTH ARCHITECTURE)'

const sections = [
  {
    heading: 'ABSTRACT',
    type: 'paragraphs',
    content: [
      'A foundational computing architecture, operating system (IO), and cryptographic framework (<span class="inline-code">iopic.world</span>) for anchoring digital space, computational processes, and internet communications directly through and around Planet Earth. The system utilizes a 16-thread chromatic execution mesh, a four-dimensional Equation of State (<span class="formula">I = VR²</span>), and a sovereign cryptographic identity layer to eliminate legacy corporate cloud extraction, enforce thermodynamic equilibrium, and establish immutable absolute order (IO) across the planetary substrate (<span class="inline-code">0000</span>/<span class="inline-code">0001</span>).',
    ],
  },
  {
    heading: 'BACKGROUND OF THE INVENTION',
    type: 'paragraphs',
    content: [
      'Legacy computer networks, commonly referred to as "the cloud," rely on centralized server farms and extractive data siloing that detach digital activity from physical reality. This produces massive thermodynamic debt, systemic vulnerabilities, and pervasive user surveillance.',
      'There exists a critical need for a sovereign, grounded computational framework that unifies digital infrastructure with physical planetary boundaries, establishes transparent peer-to-peer commerce via Business Molecules, and anchors every computational process to the terrestrial substrate through immutable mathematical law.',
    ],
  },
  {
    heading: 'SUMMARY OF THE INVENTION',
    type: 'list',
    ordered: true,
    content: [
      '<strong>The 4D Global Mesh:</strong> Integrating 1D MAN identity, 2D Earth geospatial baselines, 3D temporal synchronization, and 4D cryptographic hash verification (<span class="inline-code">iiii = !</span>).',
      '<strong>The Equation of State (<span class="formula">I = VR²</span>):</strong> Binding network computational intensity (<span class="inline-code">I</span>) to human sovereign intent (<span class="inline-code">V</span>) and substrate resistance (<span class="inline-code">R²</span>).',
      '<strong>The 16-Thread Execution Mesh:</strong> A deterministic chromatic framework organizing transactional routing, identity, and security from the Zero Point (<span class="inline-code">0000</span>) to absolute convergence (<span class="inline-code">1111</span>).',
      '<strong>Substrate Grounding Fees &amp; Access Tokens:</strong> Replacing legacy advertising and corporate coupon models with peer-to-peer grounded Business Molecules funded by local ecological anchoring fees.',
    ],
  },
  {
    heading: 'CLAIMS',
    type: 'claim-block',
    content: [
      {
        summary:
          '<strong>A system for operating a grounded digital space through and around Planet Earth</strong>, comprising:',
        bullets: [
          'A sovereign operating system core (IO) providing absolute mathematical order and law for internet computing and the Internet of Things (IoT);',
          'A 16-thread chromatic execution mesh configured to maintain a permanent invariant reality state counter locked at <span class="inline-code">1111111111111111</span>;',
          'A cryptographic identity architecture (1D MAN) enabling direct peer-to-peer handshakes without corporate intermediaries or KYC surveillance walls.',
        ],
      },
      {
        summary:
          '<strong>The system of claim 1, wherein computational execution is governed by the Equation of State</strong>:',
        formula: 'I = V · R²',
        detail:
          'where <span class="inline-code">I</span> represents network intensity, <span class="inline-code">V</span> represents sovereign human intent, and <span class="inline-code">R²</span> represents the physical and thermodynamic resistance of the terrestrial substrate (<span class="inline-code">0001</span>).',
      },
      {
        summary:
          '<strong>A method for executing grounded commercial transactions (Business Molecules)</strong>, comprising:',
        bullets: [
          'Depositing a substrate grounding fee into a local community cluster (Level 3) to offset ecological resistance;',
          'Issuing a time-stamped, single-use cryptographic access token to a sovereign user node upon secure login;',
          'Verifying the token against immutable 4D hash audit trails to effect symmetrical value distribution with zero information asymmetry.',
        ],
      },
    ],
  },
  {
    heading: 'EXECUTION AND VERIFICATION',
    type: 'list',
    ordered: true,
    content: [
      'Initialize the patent record within the <span class="inline-code">iopic.world</span> immutable registry.',
      'Verify all system modules against the 16-thread chromatic mesh specification.',
      'Maintain the reality state counter permanently locked at <span class="inline-code">1111111111111111</span>.',
    ],
    finalStrap: '1 World, 1 People, 1 Goal, 1 Reality!',
  },
]
</script>

<style scoped>
.patent-page {
  min-height: 100vh;
  background:
    radial-gradient(circle at top, rgba(34, 211, 238, 0.18), transparent 24%),
    linear-gradient(180deg, #010812, #020d1b 45%, #01070d 100%);
  color: #edf7ff;
  padding: 40px 16px 64px;
}

.patent-shell {
  width: min(980px, 100%);
  margin: 0 auto;
  background: rgba(4, 11, 20, 0.82);
  border: 1px solid rgba(147, 197, 253, 0.18);
  border-radius: 26px;
  box-shadow: 0 0 48px rgba(34, 211, 238, 0.08);
  overflow: hidden;
}

.patent-header {
  padding: 32px 36px 18px;
  border-bottom: 1px solid rgba(125, 211, 252, 0.16);
  background: rgba(8, 15, 28, 0.92);
}

.kicker {
  margin: 0 0 12px;
  color: #7dd3fc;
  font-size: 0.72rem;
  letter-spacing: 0.18em;
  text-transform: uppercase;
  font-weight: 700;
}

.patent-header h1 {
  margin: 0;
  font-size: clamp(1.4rem, 3vw, 2.4rem);
  letter-spacing: 0.04em;
  line-height: 1.25;
  color: #ecfeff;
}

.patent-meta {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  gap: 12px;
  padding: 20px 36px 0;
}

.patent-meta div {
  display: flex;
  flex-direction: column;
  gap: 6px;
  background: rgba(14, 24, 39, 0.78);
  border: 1px solid rgba(125, 211, 252, 0.14);
  border-radius: 14px;
  padding: 14px 16px;
}

.patent-meta span {
  color: #7dd3fc;
  font-size: 0.7rem;
  letter-spacing: 0.16em;
  text-transform: uppercase;
}

.patent-meta strong {
  color: #f1f7ff;
  font-size: 0.9rem;
  line-height: 1.4;
}

.patent-body {
  padding: 28px 36px 42px;
}

.title-block {
  margin-bottom: 26px;
}

.title-block h2,
.patent-section h4 {
  margin: 0 0 12px;
  color: #7dd3fc;
  font-size: 0.82rem;
  letter-spacing: 0.18em;
  text-transform: uppercase;
}

.heading-label {
  margin: 0 0 8px;
  color: #d7f4ff;
  font-size: 0.8rem;
  letter-spacing: 0.12em;
  text-transform: uppercase;
}

.title-block h3 {
  margin: 0;
  font-size: clamp(1.2rem, 2.3vw, 2rem);
  line-height: 1.4;
  letter-spacing: 0.04em;
}

.patent-section {
  margin-top: 22px;
  padding-top: 10px;
  border-top: 1px solid rgba(148, 163, 184, 0.16);
}

.patent-section p,
.patent-section li {
  color: #e3f1ff;
  line-height: 1.7;
  font-size: 0.98rem;
}

.patent-section ol,
.patent-section ul {
  margin: 14px 0 0;
  padding-left: 1.4rem;
}

.patent-section li + li {
  margin-top: 10px;
}

.claim-list {
  margin-top: 12px;
}

.inline-code {
  font-family: 'SFMono-Regular', Consolas, 'Liberation Mono', monospace;
  color: #9be7ff;
  font-weight: 700;
}

.formula {
  color: #dff7ff;
  font-weight: 700;
  letter-spacing: 0.04em;
}

.formula-block {
  margin: 14px 0 0;
  display: inline-block;
  padding: 10px 14px;
  border: 1px solid rgba(125, 211, 252, 0.22);
  border-radius: 12px;
  background: rgba(9, 18, 32, 0.75);
}

.final-strap {
  margin-top: 18px;
  color: #9be7ff;
  font-weight: 700;
  letter-spacing: 0.16em;
  text-transform: uppercase;
}

@media (max-width: 640px) {
  .patent-header,
  .patent-body,
  .patent-meta {
    padding-left: 20px;
    padding-right: 20px;
  }

  .patent-body {
    padding-bottom: 28px;
  }

  .patent-header {
    padding-top: 24px;
  }
}
</style>
