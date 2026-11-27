<template>
  <section class="developer-onboarding" aria-labelledby="developer-onboarding-title">
    <div class="github-panel">
      <div class="panel-header">
        <div>
          <p class="eyebrow">ISSAC Collaborative · Developer access</p>
          <h2 id="developer-onboarding-title">Developer Onboarding</h2>
        </div>
        <a
          class="repo-link"
          :href="repoUrl"
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Open the IC GitHub repository"
        >
          <span class="repo-mark">◌</span>
          GitHub
        </a>
      </div>

      <p class="intro">
        Welcome to the <strong>ISSAC Collaborative</strong>. As a developer contributing to the
        <strong>iopic.world</strong> digital ecosystem, your work directly supports our planetary-scale
        Virtual Real Earth (VRE) framework operating under the motto
        <strong>"1 World 1 People 1 Goal 1 Reality"</strong>.
      </p>

      <div class="meta-strip">
        <span>Vue 3 + Composition API</span>
        <span>Pinia + Bootstrap + Leaflet</span>
        <span>Node.js + Firebase + GitHub</span>
        <span>16-Thread Architecture</span>
      </div>

      <div class="doc-intro">
        <h3>Onboarding roadmap</h3>
        <p>
          This document outlines the standard onboarding pathway, architectural standards, environment
          configuration, and your first contributor workflows.
        </p>
      </div>

      <div class="roadmap" role="list" aria-label="Developer onboarding roadmap">
        <article v-for="stage in roadmap" :key="stage.number" class="roadmap-item" role="listitem">
          <div class="stage-number">{{ stage.number }}</div>
          <div class="stage-copy">
            <h3>{{ stage.title }}</h3>
            <ul>
              <li v-for="item in stage.items" :key="item">{{ item }}</li>
            </ul>
          </div>
        </article>
      </div>

      <div class="stack-panel">
        <h3>Core technical orientation</h3>
        <ul>
          <li><strong>The Theory of Virtual Relativity (I = VR²):</strong> foundational equation modeling the relationship between information, virtual velocity, and reality.</li>
          <li><strong>16-Thread Computational Architecture:</strong> decentralized workloads and real-time state synchronization.</li>
          <li><strong>Frontend:</strong> Vue 3 (Composition API), TypeScript, Pinia, Bootstrap, Leaflet.</li>
          <li><strong>Backend &amp; Realtime:</strong> Node.js and Firebase Realtime Database.</li>
          <li><strong>Environment:</strong> VS Code with strict TypeScript server integration.</li>
        </ul>
      </div>

      <div class="commands-panel">
        <div class="commands-header">
          <h3>Local environment setup</h3>
          <button class="copy-all" type="button" @click="copyAllCommands">
            {{ copiedAll ? 'Copied' : 'Copy all' }}
          </button>
        </div>
        <div v-for="block in commandBlocks" :key="block.label" class="command-block">
          <div class="command-head">
            <span>{{ block.label }}</span>
            <button type="button" class="copy-btn" @click="copyCommand(block.command)">
              {{ copiedCommand === block.command ? 'Copied' : 'Copy' }}
            </button>
          </div>
          <pre>{{ block.command }}</pre>
        </div>
      </div>

      <div class="workflow-panel">
        <h3>First contribution workflow</h3>
        <ol>
          <li>Pick an introductory ticket tagged <strong>good-first-issue</strong> or <strong>onboarding</strong>.</li>
          <li>Create a feature branch using <strong>feature/your-initials-short-description</strong>.</li>
          <li>Commit and test with linting, TypeScript checks, and local suites.</li>
          <li>Open a pull request with a clear issue link and request review from a core maintainer.</li>
        </ol>
      </div>

      <div class="grant-panel">
        <h3>Developer Grant Framework</h3>
        <p>
          The <strong>ISSAC Collaborative Developer Grant Framework</strong> is funded through a
          <strong>$1.5M seed strategy</strong> structured across $500k vanguard backers,
          $600k institutional partners, and $400k community crowdfunding. The framework backs
          developers working on <strong>iopic.world</strong>, Vue 3/TypeScript interfaces, and the
          16-thread computational mesh.
        </p>

        <div class="grant-grid">
          <article v-for="tier in grantTiers" :key="tier.label" class="grant-tier">
            <div class="grant-label">{{ tier.label }}</div>
            <div class="grant-amount">{{ tier.amount }}</div>
            <div class="grant-duration">{{ tier.duration }}</div>
            <p>{{ tier.summary }}</p>
          </article>
        </div>

        <ul class="grant-breakdown">
          <li><strong>60% Technical &amp; Infrastructure:</strong> compute allowances, staging node hosting, and tooling credits.</li>
          <li><strong>40% Ecological Commitment:</strong> local environmental restoration projects linked through iopic.world/funding.</li>
        </ul>
      </div>

      <div class="grant-application">
        <h3>Grant application</h3>
        <div class="form-grid two-up">
          <label>
            <span>Full Legal Name</span>
            <input type="text" placeholder="__________________________________________" />
          </label>
          <label>
            <span>Preferred Name / Handle</span>
            <input type="text" placeholder="_________________________________" />
          </label>
          <label>
            <span>Primary Email Address</span>
            <input type="email" placeholder="___________________________________" />
          </label>
          <label>
            <span>GitHub Profile URL</span>
            <input type="url" placeholder="_____________________________________" />
          </label>
          <label>
            <span>Portfolio / Website / CV URL</span>
            <input type="url" placeholder="___________________" />
          </label>
          <label>
            <span>Primary Location</span>
            <input type="text" placeholder="__________________________" />
          </label>
        </div>

        <div class="form-section">
          <h4>Technical background &amp; ecosystem alignment</h4>
          <p>Which core pillars of iopic.world or the Virtual Real Earth (VRE) framework are you most aligned with?</p>
          <div class="checkbox-grid">
            <label v-for="option in pillarOptions" :key="option" class="check-option">
              <input type="checkbox" />
              <span>{{ option }}</span>
            </label>
          </div>
        </div>

        <label class="textarea-field">
          <span>Please summarize your relevant software architecture or platform development experience:</span>
          <textarea rows="3" placeholder="Describe your familiarity with TypeScript, Vue 3, Node.js, and Firebase real-time databases."></textarea>
        </label>

        <div class="form-section">
          <h4>Open-source work</h4>
          <div class="form-grid two-up">
            <label>
              <span>Link 1</span>
              <input type="url" placeholder="___________________________________________________" />
            </label>
            <label>
              <span>Link 2</span>
              <input type="url" placeholder="___________________________________________________" />
            </label>
          </div>
        </div>

        <div class="form-section">
          <h4>Grant tier &amp; project proposal</h4>
          <div class="checkbox-grid tier-grid">
            <label v-for="option in grantOptions" :key="option.label" class="check-option">
              <input type="radio" :name="option.name" />
              <span>{{ option.label }}</span>
            </label>
          </div>

          <label class="textarea-field">
            <span>Project title &amp; abstract</span>
            <textarea rows="3" placeholder="Give a brief, 2-3 sentence summary of what you intend to build or contribute during your grant period."></textarea>
          </label>

          <div class="form-grid one-up">
            <label>
              <span>Milestone 1 (Month 1)</span>
              <input type="text" placeholder="Description of initial deliverables &amp; verification criteria" />
            </label>
            <label>
              <span>Milestone 2 (Month 2–3)</span>
              <input type="text" placeholder="Description of intermediate features &amp; code review benchmarks" />
            </label>
            <label>
              <span>Milestone 3 (Final Month)</span>
              <input type="text" placeholder="Final deployment, documentation, and integration with iopic.world" />
            </label>
          </div>
        </div>

        <div class="form-section compact">
          <h4>Sustainability &amp; ecological commitment</h4>
          <p>
            In alignment with our core collaborative mandate, grant recipients acknowledge our
            resource allocation structure: 60% infrastructure &amp; compute and 40% biosphere restoration.
          </p>
          <label class="agreement-row">
            <input type="checkbox" />
            <span>I agree to adhere to ISSAC Collaborative open-source standards, code review protocols, and sustainability mandates.</span>
          </label>
          <div class="signature-row">
            <label>
              <span>Applicant Signature</span>
              <input type="text" placeholder="__________________________" />
            </label>
            <label>
              <span>Date</span>
              <input type="text" placeholder="___" />
            </label>
          </div>
        </div>
      </div>

      <div class="actions">
        <a :href="repoUrl" class="primary-action" target="_blank" rel="noopener noreferrer">
          Open repository
        </a>
        <a :href="issuesUrl" class="secondary-action" target="_blank" rel="noopener noreferrer">
          View issues
        </a>
        <router-link :to="{ name: 'Onboarding' }" class="secondary-action">
          Open onboarding flow
        </router-link>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import { ref } from 'vue';

const repoUrl = 'https://github.com/imeiopic/IC';
const issuesUrl = 'https://github.com/imeiopic/IC/issues';
const copiedCommand = ref<string | null>(null);
const copiedAll = ref(false);

const commandBlocks = [
  {
    label: 'Clone repositories',
    command: 'git clone https://github.com/issac-collaborative/iopic-core.git\ncd iopic-core',
  },
  {
    label: 'Install dependencies',
    command: 'npm install',
  },
  {
    label: 'Run the development server',
    command: 'npm run dev',
  },
];

const copyCommand = async (command: string) => {
  try {
    await navigator.clipboard.writeText(command);
    copiedCommand.value = command;
    window.setTimeout(() => {
      if (copiedCommand.value === command) {
        copiedCommand.value = null;
      }
    }, 1200);
  } catch (error) {
    console.warn('Unable to copy command to clipboard:', error);
  }
};

const copyAllCommands = async () => {
  const combined = commandBlocks.map((block) => block.command).join('\n\n');
  try {
    await navigator.clipboard.writeText(combined);
    copiedAll.value = true;
    window.setTimeout(() => {
      copiedAll.value = false;
    }, 1200);
  } catch (error) {
    console.warn('Unable to copy all commands:', error);
  }
};

const roadmap = [
  {
    number: '01',
    title: 'Access Provisioning & Security Baseline',
    items: [
      'Request organization access through your onboarding lead for core GitHub repositories.',
      'Configure SSH keys and multi-factor authentication (MFA) on your version control account.',
      'Configure a local password manager and secure your passkeys or hardware security keys.',
      'Request staging API keys for Firebase Realtime Database and external integrations through encrypted channels.',
    ],
  },
  {
    number: '02',
    title: 'Architectural & Philosophical Orientation',
    items: [
      'Review the Theory of Virtual Relativity (I = VR²) and how information, virtual velocity, and reality intersect.',
      'Study the 16-thread computational architecture for decentralized workloads and synchronized state.',
      'Review the stack and standards for Vue 3, TypeScript, Pinia, Bootstrap, Leaflet, Node.js, and Firebase.',
    ],
  },
  {
    number: '03',
    title: 'Local Environment Setup',
    items: [
      'Clone the repository and configure your local branch environment.',
      'Install dependencies, copy your environment template, and populate Firebase and map configuration values.',
      'Run the development server and verify the app boots locally on http://localhost:5173 with TypeScript compilation enabled.',
    ],
  },
  {
    number: '04',
    title: 'First Contribution & Pull Request Workflow',
    items: [
      'Select a first ticket from the project board, prioritizing UI reactivity, Leaflet overlay work, or state-store refactoring.',
      'Create a feature branch using the standard naming convention and complete local validation.',
      'Submit a pull request with issue references, request review, and iterate on feedback until merge.',
    ],
  },
];

const grantTiers = [
  {
    label: 'Micro-Grant',
    amount: '$2,500–$5,000',
    duration: '1–3 months',
    summary: 'Scoped bug fixes, Vue 3 UI enhancements, Leaflet integrations, and documentation improvements.',
  },
  {
    label: 'Milestone Core Grant',
    amount: '$15,000–$25,000',
    duration: '3–6 months',
    summary: 'Feature development for the 16-thread execution mesh, Pinia optimization, and Firebase synchronization modules.',
  },
  {
    label: 'Sovereign Node Fellow Grant',
    amount: '$50,000+',
    duration: '6–12 months',
    summary: 'Leadership on major subsystems, decentralized protocols, or mission-critical sovereign node operations.',
  },
];
</script>

<style scoped>
.developer-onboarding {
  display: flex;
  justify-content: center;
  padding: 2rem 1rem;
  color: #edf6ff;
}

.github-panel {
  width: min(100%, 980px);
  border: 1px solid rgba(135, 206, 255, 0.25);
  border-radius: 26px;
  background: linear-gradient(135deg, rgba(11, 17, 31, 0.95), rgba(18, 30, 48, 0.9));
  box-shadow: 0 18px 45px rgba(0, 0, 0, 0.28);
  padding: 1.5rem;
}

.panel-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  margin-bottom: 1rem;
}

.eyebrow {
  margin: 0 0 0.4rem;
  color: #8fd4ff;
  font-size: 0.72rem;
  letter-spacing: 0.14em;
  text-transform: uppercase;
}

h2 {
  margin: 0;
  font-size: clamp(1.9rem, 4vw, 2.7rem);
  line-height: 1.1;
}

h3 {
  margin: 0 0 0.7rem;
  font-size: 1.2rem;
}

.intro,
.doc-intro p,
.stack-panel li,
.workflow-panel li,
.stage-copy li {
  color: rgba(237, 246, 255, 0.82);
  line-height: 1.7;
}

.intro {
  margin: 0 0 1rem;
}

.meta-strip {
  display: flex;
  flex-wrap: wrap;
  gap: 0.7rem;
  margin-bottom: 1.5rem;
}

.meta-strip span {
  display: inline-flex;
  align-items: center;
  padding: 0.5rem 0.8rem;
  border-radius: 999px;
  border: 1px solid rgba(143, 212, 255, 0.2);
  background: rgba(143, 212, 255, 0.05);
  color: #cdeafe;
  font-size: 0.76rem;
  letter-spacing: 0.04em;
}

.doc-intro {
  margin-bottom: 1.25rem;
}

.roadmap {
  display: grid;
  gap: 1rem;
}

.roadmap-item {
  display: grid;
  grid-template-columns: auto 1fr;
  gap: 1rem;
  align-items: flex-start;
  padding: 1rem 1rem 1rem 0.75rem;
  border: 1px solid rgba(143, 212, 255, 0.15);
  border-radius: 18px;
  background: rgba(8, 14, 24, 0.5);
}

.stage-number {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 2.8rem;
  height: 2.8rem;
  border-radius: 50%;
  background: linear-gradient(135deg, rgba(127, 255, 212, 0.22), rgba(143, 212, 255, 0.2));
  border: 1px solid rgba(127, 255, 212, 0.35);
  color: #87f3d0;
  font-weight: 800;
}

.stage-copy ul,
.stack-panel ul,
.workflow-panel ol {
  margin: 0;
  padding-left: 1.2rem;
}

.stack-panel,
.commands-panel,
.workflow-panel,
.grant-panel {
  margin-top: 1.5rem;
  padding: 1.1rem 1rem;
  border: 1px solid rgba(143, 212, 255, 0.15);
  border-radius: 18px;
  background: rgba(10, 16, 28, 0.42);
}

.grant-panel p,
.grant-panel li {
  color: rgba(237, 246, 255, 0.82);
  line-height: 1.7;
}

.grant-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 0.9rem;
  margin-top: 1rem;
}

.grant-tier {
  border: 1px solid rgba(143, 212, 255, 0.15);
  border-radius: 14px;
  background: rgba(5, 10, 16, 0.52);
  padding: 0.9rem;
}

.grant-label {
  color: #8fd4ff;
  font-size: 0.72rem;
  text-transform: uppercase;
  letter-spacing: 0.1em;
  margin-bottom: 0.4rem;
}

.grant-amount {
  font-size: 1.2rem;
  font-weight: 800;
  color: #7fffd4;
  margin-bottom: 0.2rem;
}

.grant-duration {
  font-size: 0.76rem;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  color: #cdeafe;
  margin-bottom: 0.5rem;
}

.grant-tier p {
  margin: 0;
}

.grant-breakdown {
  margin: 1rem 0 0;
  padding-left: 1.2rem;
}

.commands-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
  margin-bottom: 0.5rem;
}

.copy-all,
.copy-btn {
  border: 1px solid rgba(143, 212, 255, 0.2);
  background: rgba(143, 212, 255, 0.05);
  color: #dff6ff;
  border-radius: 999px;
  padding: 0.45rem 0.8rem;
  font-size: 0.74rem;
  cursor: pointer;
}

.command-block {
  margin-top: 0.8rem;
  border: 1px solid rgba(143, 212, 255, 0.14);
  border-radius: 12px;
  background: rgba(5, 10, 16, 0.52);
  overflow: hidden;
}

.command-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
  padding: 0.7rem 0.85rem 0.35rem;
}

.command-head span {
  display: block;
  color: #8fd4ff;
  font-weight: 700;
  font-size: 0.8rem;
  letter-spacing: 0.04em;
  text-transform: uppercase;
}

.command-block pre {
  margin: 0;
  padding: 0.2rem 1rem 1rem;
  white-space: pre-wrap;
  word-break: break-word;
  color: #edf6ff;
  font-family: "SFMono-Regular", Consolas, monospace;
  font-size: 0.86rem;
  line-height: 1.65;
}

.repo-link,
.primary-action,
.secondary-action {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border-radius: 999px;
  text-decoration: none;
  transition: transform 0.2s ease, opacity 0.2s ease;
}

.repo-link {
  gap: 0.5rem;
  padding: 0.7rem 1rem;
  color: #dff6ff;
  background: rgba(143, 212, 255, 0.08);
  border: 1px solid rgba(143, 212, 255, 0.28);
  font-weight: 700;
}

.repo-mark {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 1.2rem;
  height: 1.2rem;
  border-radius: 50%;
  background: rgba(127, 255, 212, 0.15);
  color: #7fffd4;
  font-size: 0.8rem;
}

.actions {
  display: flex;
  flex-wrap: wrap;
  gap: 0.75rem;
  margin-top: 1.5rem;
}

.primary-action,
.secondary-action {
  padding: 0.85rem 1.2rem;
  font-weight: 700;
}

.primary-action {
  color: #061319;
  background: linear-gradient(135deg, #7fffd4, #8fd4ff);
}

.secondary-action {
  color: #edf6ff;
  background: rgba(255, 255, 255, 0.02);
  border: 1px solid rgba(143, 212, 255, 0.2);
}

.repo-link:hover,
.primary-action:hover,
.secondary-action:hover {
  transform: translateY(-1px);
  opacity: 0.96;
}

@media (max-width: 640px) {
  .panel-header {
    flex-direction: column;
    align-items: flex-start;
  }

  .repo-link,
  .primary-action,
  .secondary-action {
    width: 100%;
  }

  .roadmap-item {
    grid-template-columns: 1fr;
  }

  .grant-grid {
    grid-template-columns: 1fr;
  }
}
</style>
