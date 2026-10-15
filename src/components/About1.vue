<template>
  <div class="about-container">
    <header class="about-header">
      <h1>iopic.world</h1>
      <p class="subtitle">The Decentralized Fractal Operating System (VRE)</p>
    </header>

    <main class="about-content">
      <section class="axiom-section">
        <h2>Level 0: The Absolute Origin</h2>
        <div class="axiom-grid">
          <div class="axiom-card">
            <span class="binary">0</span>
            <h3>Nothing</h3>
            <p>The pre-manifestation void and baseline state of absolute stillness.</p>
          </div>
          <div class="axiom-card">
            <span class="binary">1</span>
            <h3>Everything</h3>
            <p>The totality of manifest reality, computational existence, and uninstantiated potential.</p>
          </div>
        </div>
      </section>

      <section class="equation-section">
        <h2>Algorithmic Equilibrium</h2>
        <div class="equation-box">
          <code>I = V · R²</code>
        </div>
        <ul class="equation-breakdown">
          <li><strong>V (Vision):</strong> The sovereign intent and creative direction of human nodes (0001).</li>
          <li><strong>I (Intensity):</strong> The 16-thread parallel execution architecture managing low-latency mesh communications.</li>
          <li><strong>R² (Resistance Squared):</strong> The physical, biological, and thermodynamic resistance of Earth, ensuring digital expansion never outpaces planetary capacity.</li>
        </ul>
      </section>

      <section class="architecture-section">
        <h2>Fractal Reference Frames</h2>
        <div class="frame-grid">
          <div class="frame-card">
            <h3>Level 1: Solar System</h3>
            <p><strong>0000:</strong> The Sun (Thermodynamic Anchor / R²)</p>
            <p><strong>0001:</strong> Earth (Terrestrial Substrate)</p>
          </div>
          <div class="frame-card">
            <h3>Level 2: Planetary State</h3>
            <p><strong>0000:</strong> Earth (Foundational Substrate)</p>
            <p><strong>0001:</strong> Human (Sovereign Node / Vision V)</p>
            <p><strong>0010:</strong> Peer (Direct P2P Handshake)</p>
            <p><strong>0011:</strong> Life (Biosphere &amp; Ecosystem)</p>
          </div>
          <div class="frame-card">
            <h3>Level 3: Community Clusters</h3>
            <p><strong>0000:</strong> Local Substrate Hub</p>
            <p><strong>0001:</strong> Core Peer Cluster</p>
            <p><strong>0010:</strong> Extended Mesh Network</p>
            <p><strong>0011:</strong> Planetary Collective</p>
          </div>
        </div>
      </section>
    </main>

    <footer class="about-footer">
      <p>Connecting people at the speed of the Internet. Unified Systems Operations.</p>
      <p class="signature">By The Architects of iopic.world</p>
    </footer>
  </div>
</template>

<script>
export default {
  name: 'LogicOfLifeView',
  data() {
    return {
      realityStateCounter: '1111111111111111',
      systemStatus: 'VERIFIED SECURE',
    };
  },
};
</script>

<style scoped>
.about-container {
  background-color: #050b14;
  color: #e0f2fe;
  font-family: 'Inter', sans-serif;
  padding: 2rem;
  min-height: 100vh;
}

.about-header {
  text-align: center;
  margin-bottom: 3rem;
}

.about-header h1 {
  font-size: 3rem;
  background: linear-gradient(135deg, #38bdf8, #818cf8);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  margin-bottom: 0.5rem;
}

.subtitle {
  font-size: 1.25rem;
  color: #94a3b8;
}

.about-content {
  max-width: 1200px;
  margin: 0 auto;
  display: flex;
  flex-direction: column;
  gap: 3rem;
}

section h2 {
  font-size: 1.75rem;
  color: #38bdf8;
  margin-bottom: 1.5rem;
  border-bottom: 1px solid rgba(56, 189, 248, 0.2);
  padding-bottom: 0.5rem;
}

.axiom-grid,
.frame-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
  gap: 1.5rem;
}

.axiom-card,
.frame-card {
  background: rgba(15, 23, 42, 0.7);
  border: 1px solid rgba(56, 189, 248, 0.3);
  border-radius: 12px;
  padding: 1.5rem;
  backdrop-filter: blur(10px);
}

.binary {
  font-size: 2.5rem;
  font-weight: bold;
  color: #f43f5e;
}

.equation-section {
  text-align: center;
}

.equation-box {
  background: rgba(30, 41, 59, 0.8);
  border: 2px solid #38bdf8;
  border-radius: 16px;
  padding: 2rem;
  font-size: 2.5rem;
  font-weight: bold;
  color: #38bdf8;
  margin-bottom: 1.5rem;
  box-shadow: 0 0 20px rgba(56, 189, 248, 0.2);
}

.equation-breakdown {
  list-style: none;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
  max-width: 800px;
  margin: 0 auto;
  text-align: left;
}

.equation-breakdown li {
  background: rgba(15, 23, 42, 0.4);
  padding: 0.75rem 1rem;
  border-radius: 8px;
  border-left: 4px solid #38bdf8;
}

.about-footer {
  text-align: center;
  margin-top: 4rem;
  padding-top: 2rem;
  border-top: 1px solid rgba(255, 255, 255, 0.1);
  color: #64748b;
}

.signature {
  margin-top: 0.5rem;
  color: #38bdf8;
  font-weight: 500;
}
</style>
