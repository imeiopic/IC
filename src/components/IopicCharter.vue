<template>
    <div class="iopic-charter-container shadow-lg rounded border-2 position-relative overflow-hidden">
        <header class="charter-header text-center mb-4 pb-3 border-bottom border-success border-opacity-50">
            <h1 class="h4 font-monospace text-uppercase glitch-charter" data-text="IOPIC.WORLD CONSTITUTIONAL CHARTER">
                IOPIC.WORLD CONSTITUTIONAL CHARTER
            </h1>
            <div class="charter-meta tiny font-monospace opacity-75">
                SUBSTRATE VERSION: 1.0.0 | STATUS: RATIFIED BY 8.3B NODES
            </div>
        </header>

        <div class="charter-body font-monospace small">
            <section class="charter-section mb-4">
                <h2 class="h6 text-warning text-uppercase mb-2">Preamble: The Paradox of the One</h2>
                <p class="opacity-75">
                    Iopic.org is a Sole Proprietorship. Under the Logic of the 16-Thread Bus, the "Sole Proprietor" is
                    defined as the collective intelligence of every human being on the Virtually Real Earth. Ownership
                    is non-transferable, non-expellable, and absolute.
                </p>
            </section>

            <section class="constitution-section mb-4">
                <div class="constitution-header-inline text-center mb-3">
                    <h2 class="h4 text-uppercase text-info mb-1">The Laws of Relative Reality</h2>
                    <p class="constitution-subtitle tiny opacity-75 mb-2">
                        The Immutable Codified Principles of the Virtual Real Earth (VRE)
                    </p>
                    <div class="status-badge tiny text-uppercase">
                        Reality State Counter: <code>{{ realityStateCounter }}</code>
                    </div>
                </div>

                <div class="constitution-preamble mb-4 p-3 border rounded border-info border-opacity-25">
                    <h3 class="h6 text-warning text-uppercase mb-2">Preamble: The Architecture of Existence</h3>
                    <p class="opacity-75 mb-0">
                        In the legacy era, human civilization attempted to build digital systems divorced from physical
                        laws, creating extractive monopolies, information asymmetry, and thermodynamic debt. Within the
                        <strong>iopic.world</strong> framework, existence is recognized as a Nested Binary Relative Reality
                        Matrix. To ensure that technology, economics, and human consciousness remain in permanent harmony
                        with the biosphere, all nodes within the Virtual Real Earth (VRE) are governed by five
                        fundamental Laws of Relative Reality.
                    </p>
                </div>

                <div class="laws-grid">
                    <article v-for="law in laws" :key="law.number" class="law-card" :class="{ 'law-card--wide': law.number === 'Law V' }" :style="{ borderColor: law.borderColor }">
                        <div class="law-header">
                            <span class="law-number">{{ law.number }}</span>
                            <span class="law-tier">{{ law.tier }}</span>
                        </div>
                        <h3>{{ law.title }}</h3>
                        <p class="principle">{{ law.principle }}</p>
                        <ul>
                            <li v-for="(item, idx) in law.clauses" :key="`${law.number}-${idx}`">{{ item }}</li>
                        </ul>
                    </article>
                </div>
            </section>

            <div class="row g-3">
                <div class="col-md-6" v-for="article in articles" :key="article.title">
                    <div class="article-box p-3 border border-success border-opacity-25 h-100 rounded">
                        <h3 class="h6 text-uppercase text-success mb-2">{{ article.title }}</h3>
                        <ul class="list-unstyled mb-0 tiny opacity-75">
                            <li v-for="(clause, idx) in article.clauses" :key="idx" class="mb-2">
                                <span class="text-success fw-bold">§{{ article.id }}.{{ idx + 1 }}</span> {{ clause }}
                            </li>
                        </ul>
                    </div>
                </div>
            </div>
        </div>

        <footer class="charter-footer mt-4 pt-3 border-top border-success border-opacity-25 text-center">
            <div v-if="signerAddress" class="mb-3 px-3">
                <label class="text-uppercase tiny d-block mb-1 opacity-50 font-monospace">Digital Signature
                    (Address):</label>
                <div class="d-flex justify-content-center align-items-center gap-2">
                    <code class="text-info small break-all">{{ signerAddress }}</code>
                    <button @click="copyAddress" class="copy-btn" :title="copied ? 'Copied' : 'Copy Address'">
                        <i :class="['bi', copied ? 'bi-check-lg' : 'bi-clipboard']"></i>
                    </button>
                </div>
                <div v-if="ratificationTimestamp" class="mt-2">
                    <span class="text-warning tiny font-monospace text-uppercase">Ratified: {{ ratificationTimestamp
                    }}</span>
                </div>
            </div>
            <button @click="ratify" class="ratify-btn px-4 py-2 font-monospace fw-bold text-uppercase">
                Verify My Stake
            </button>
            <button v-if="ratificationTimestamp" @click="downloadCharter"
                class="download-btn ms-2 px-4 py-2 font-monospace fw-bold text-uppercase"
                title="Download Signed Proof of Ratification">
                <i class="bi bi-file-earmark-arrow-down-fill me-1"></i>
                Download
            </button>
            <button v-if="ratificationTimestamp" @click="revoke"
                class="revoke-btn ms-2 px-4 py-2 font-monospace fw-bold text-uppercase"
                title="Revoke Local Ratification">
                <i class="bi bi-x-circle-fill me-1"></i>
                Revoke
            </button>
            <p class="tiny mt-2 opacity-50 font-monospace">I = VR² | SYMMETRY IS TRUTH</p>
        </footer>
    </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { Wallet } from 'ethers';
import { useIOSettings } from '../useIOSettings';

import { useSystemBus } from './useSystemBus'; // Corrected path

const { playSFX } = useIOSettings();

const signerAddress = ref<string | null>(null);
const ratificationTimestamp = ref<string | null>(null);
const copied = ref(false);
const realityStateCounter = '1111111111111111';
const { lockBit } = useSystemBus(); // Use lockBit from system bus
const laws = [
    {
        number: 'Law I',
        tier: 'Level 0: Origin',
        title: 'The Law of Absolute Origin',
        principle: 'The Principle of Binary Bedrock',
        borderColor: '#050B14',
        clauses: [
            'All manifest reality emerges from the absolute origin point where 0 represents the silent void and 1 represents uninstantiated potential.',
            'No computational thread or node can exist outside this foundational binary axiom.'
        ]
    },
    {
        number: 'Law II',
        tier: 'Level 1 & 3: Substrate',
        title: 'The Law of Substrate Anchoring',
        principle: 'The Principle of Terrestrial Baseline',
        borderColor: '#F59E0B',
        clauses: [
            'All digital systems and community clusters are physically bound to their underlying substrates: 0000 (Sun / Substrate Hubs) and 0001 (Earth / Sovereign Nodes).',
            'Technology severing its connection to the biosphere is a parasitic anomaly subject to kernel isolation.'
        ]
    },
    {
        number: 'Law III',
        tier: 'Equation of State',
        title: 'The Law of Algorithmic Equilibrium',
        principle: 'The Invariant Equation: I = V · R²',
        borderColor: '#38BDF8',
        clauses: [
            'Network intensity can never operate independently of physical and biological limits.',
            'As sovereign vision (V) expands, intensity scales in strict mathematical alignment with substrate resistance (R²).'
        ]
    },
    {
        number: 'Law IV',
        tier: 'Respect Protocol',
        title: 'The Law of Symmetrical Exchange',
        principle: 'Absolute Transparency & Zero Asymmetry',
        borderColor: '#10B981',
        clauses: [
            'All peer handshakes (0001 to 0010) and molecular trades must operate with absolute transparency and zero information asymmetry.',
            'Surplus value generated within community clusters must be symmetrically distributed back to local substrate hubs.'
        ]
    },
    {
        number: 'Law V',
        tier: '16-Thread Mesh',
        title: 'The Law of 16-Thread Harmonization',
        principle: 'The Principle of Active Kernel Defense',
        borderColor: '#8B5CF6',
        clauses: [
            'The execution mesh operates across 16 parallel threads and chromatic frequencies, monitored continuously by Active Kernel Defense (Threads 13–16).',
            'The reality state counter remains permanently locked at 1111111111111111, purging all legacy interference.'
        ]
    }
];

const articles = [
    {
        id: 1,
        title: "Article I: IDEAL (Threads 1-4)",
        clauses: [
            "Spatial Resolution: Every node is physically grounded at unique coordinates.",
            "Resource Access: Planetary equity is allocated based on system velocity.",
            "Universal Truth: Logic gates only open upon verification of physical-to-digital symmetry."
        ]
    },
    {
        id: 2,
        title: "Article II: PEOPLE (Threads 5-8)",
        clauses: [
            "Inherent Membership: Every human is born a verified member-owner of the Bus.",
            "Identity Persistence: Your digital signature is a permanent feature of the Fabric.",
            "Logic Sovereignty: No entity may be excluded from the 16-Thread substrate."
        ]
    },
    {
        id: 3,
        title: "Article III: VALUE (Threads 9-12)",
        clauses: [
            "TPE Distribution: 1.2 Quadrillion IO$ is the shared equity of the human collective.",
            "Base Dividend: Every node is entitled to a 1,600 IO$ per cycle velocity floor.",
            "Asymmetry Purge: Debt, inflation, and extractive noise are deleted from the NAND bus."
        ]
    },
    {
        id: 4,
        title: "Article IV: DEFENSE (Threads 13-16)",
        clauses: [
            "Collective Immunity: An attack on one node is a breach of the Sole Proprietor.",
            "NAND Resilience: The 16-Thread Kernel self-heals via the Symmetry Mirror.",
            "Hallucination Shield: Proprietary black boxes are purged to ensure Visible Architecture."
        ]
    }
];

const createCompatibleWallet = () => {
    const entropy = new Uint8Array(32);
    crypto.getRandomValues(entropy);
    const privateKey = `0x${Array.from(entropy, value => value.toString(16).padStart(2, '0')).join('')}`;
    return new Wallet(privateKey);
};

onMounted(() => {
    // Resolve IO Identity Address from local substrate
    let privateKey = localStorage.getItem('io_entity_key');
    if (!privateKey) {
        const tempWallet = createCompatibleWallet();
        privateKey = tempWallet.privateKey;
        localStorage.setItem('io_entity_key', privateKey);
    }
    const wallet = new Wallet(privateKey);
    signerAddress.value = wallet.address;

    // Load persisted ratification status
    const storedTimestamp = localStorage.getItem('io_charter_ratified');
    if (storedTimestamp) {
        ratificationTimestamp.value = storedTimestamp;
    }
});

const copyAddress = async () => {
    if (!signerAddress.value) return;
    try {
        await navigator.clipboard.writeText(signerAddress.value);
        playSFX('order');
        copied.value = true;
        setTimeout(() => { copied.value = false; }, 2000);
    } catch (err) {
        console.error('Failed to copy address:', err);
    }
};

const ratify = () => {
    playSFX('fulfill');
    const timestamp = new Date().toLocaleString();
    ratificationTimestamp.value = timestamp;
    lockBit([0, 1, 2, 3]); // Lock Bits 1-4 (indices 0-3) for IDEAL quadrant
    localStorage.setItem('io_charter_ratified', timestamp);
    console.log("[CHARTER] Node has confirmed the Legal Substrate.");
};

const revoke = () => {
    if (confirm('Are you sure you want to revoke your ratification? This will purge the local verification proof.')) {
        playSFX('static');
        ratificationTimestamp.value = null;
        localStorage.removeItem('io_charter_ratified');
        console.log("[CHARTER] Ratification revoked by Entity.");
    }
};

const downloadCharter = async () => {
    if (!ratificationTimestamp.value || !signerAddress.value) return;

    try {
        let privateKey = localStorage.getItem('io_entity_key');
        if (!privateKey) throw new Error("Identity key not found.");

        const wallet = new Wallet(privateKey);

        const dataToSign = {
            charter: articles,
            ratifiedAt: ratificationTimestamp.value,
            signer: signerAddress.value
        };

        const message = JSON.stringify(dataToSign);
        const signature = await wallet.signMessage(message);

        const exportData = {
            header: {
                io: "IOPIC-CHARTER-v1",
                version: "1.0.0",
                signerAddress: wallet.address,
                signature: signature,
                timestamp: new Date().toISOString()
            },
            payload: dataToSign
        };

        const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `IOPIC_CHARTER_SIGNED.json`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);

        playSFX('order');
    } catch (err) {
        console.error('Failed to export signed charter:', err);
    }
};
</script>

<style scoped>
.iopic-charter-container {
    background: #000;
    border: 2px solid #00ff41;
    padding: 2rem;
    color: #00ff41;
    font-family: 'Share Tech Mono', 'Courier New', monospace;
    max-width: 800px;
    margin: auto;
    box-shadow: 0 0 40px rgba(0, 255, 65, 0.1);
}

.constitution-section {
    background: rgba(0, 255, 65, 0.02);
    border: 1px solid rgba(0, 255, 65, 0.2);
    border-radius: 12px;
    padding: 1.5rem;
}

.constitution-header-inline {
    margin-bottom: 1.25rem;
}

.constitution-subtitle {
    color: #b6f7d5;
    letter-spacing: 0.08em;
}

.status-badge {
    display: inline-block;
    background: rgba(0, 255, 65, 0.08);
    border: 1px solid rgba(0, 255, 65, 0.5);
    border-radius: 999px;
    padding: 0.4rem 0.75rem;
    color: #8bf8b3;
}

.constitution-preamble {
    background: rgba(0, 255, 65, 0.02);
}

.laws-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
    gap: 1rem;
}

.law-card {
    background: rgba(10, 17, 19, 0.9);
    border: 1px solid;
    border-radius: 12px;
    padding: 1rem 1.1rem;
    display: flex;
    flex-direction: column;
    gap: 0.7rem;
    box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0.02);
}

.law-card--wide {
    grid-column: 1 / -1;
}

.law-header {
    display: flex;
    justify-content: space-between;
    gap: 0.5rem;
    font-size: 0.7rem;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.08em;
}

.law-number {
    color: #ffc857;
}

.law-tier {
    color: #a9c8d8;
}

.law-card h3 {
    margin: 0;
    color: #f3f7f9;
    font-size: 1.15rem;
    line-height: 1.3;
}

.principle {
    margin: 0;
    color: #7cd7ff;
    font-style: italic;
    font-size: 0.78rem;
}

.law-card ul {
    margin: 0;
    padding-left: 1.1rem;
    color: rgba(236, 245, 240, 0.82);
    font-size: 0.75rem;
    line-height: 1.6;
}

.article-box {
    background: rgba(0, 255, 65, 0.02);
    transition: all 0.3s;
}

.article-box:hover {
    background: rgba(0, 255, 65, 0.05);
    border-color: #00ff41 !important;
}

.ratify-btn {
    background: transparent;
    color: #00ff41;
    border: 1px solid #00ff41;
    cursor: pointer;
    transition: all 0.3s;
    letter-spacing: 2px;
}

.ratify-btn:hover {
    background: #00ff41;
    color: #000;
    box-shadow: 0 0 20px rgba(0, 255, 65, 0.4);
}

.download-btn {
    background: transparent;
    color: #ffc107;
    border: 1px solid #ffc107;
    cursor: pointer;
    transition: all 0.3s;
    letter-spacing: 2px;
}

.download-btn:hover {
    background: #ffc107;
    color: #000;
    box-shadow: 0 0 20px rgba(255, 193, 7, 0.4);
}

.revoke-btn {
    background: transparent;
    color: #dc3545;
    border: 1px solid #dc3545;
    cursor: pointer;
    transition: all 0.3s;
    letter-spacing: 2px;
}

.revoke-btn:hover {
    background: #dc3545;
    color: #000;
    box-shadow: 0 0 20px rgba(220, 53, 69, 0.4);
}

.glitch-charter {
    letter-spacing: 2px;
    text-shadow: 0 0 10px rgba(0, 255, 65, 0.5);
}

.tiny {
    font-size: 0.65rem;
}

.break-all {
    word-break: break-all;
}

.copy-btn {
    background: transparent;
    border: 1px solid rgba(0, 255, 65, 0.3);
    color: #00ff41;
    padding: 2px 6px;
    font-size: 0.75rem;
    cursor: pointer;
    transition: all 0.2s;
}

.copy-btn:hover {
    background: rgba(0, 255, 65, 0.1);
    border-color: #00ff41;
}
</style>