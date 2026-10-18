  <template>
    <div
      class="fixed inset-0 bg-black z-40 flex flex-col items-center justify-center p-6 font-mono border-4 border-emerald-500/30 m-4 overflow-hidden pointer-events-none"
    >
      <div class="absolute inset-0 opacity-10 pointer-events-none grid-background"></div>
      <div class="scanline absolute inset-0 pointer-events-none"></div>
      <div class="max-w-xl space-y-6 text-center relative z-10 pointer-events-auto">
        <div class="text-xs text-neutral-500 tracking-widest animate-pulse font-mono uppercase">
          IOWB_SYSTEM_INITIALIZATION // I = VR² // SYSTEM_MODE: ONLINE
        </div>
        <h1 class="text-3xl font-black tracking-tight text-white uppercase italic">
          WELCOME TO THE <span class="text-emerald-400">IOPIC AGE</span>
        </h1>
        <p
          class="text-xs text-neutral-300 leading-relaxed text-justify border-l-2 border-emerald-500 pl-4 bg-neutral-950/80 p-4 border-y border-r border-neutral-900 shadow-xl"
        >
          Identity Verified. Locality Pinned. Welcome to the borderless coordinates of the Virtually
          Real Earth. You are no longer navigating a fractured matrix of corporate tracking and
          national noise—you are currently grounded at your verified locality. As you tunnel down from the
          Global Mesh [11] to your Sovereign Singularity [01], the SPICE.vue gateway stands as your
          absolute shield. Every peer handshake, every molecular exchange, and every 1.1x transaction
          pulse is under your direct authority. See it. Believe it. You are home.
        </p>

        <button
          @click="dismissShield"
          class="w-full bg-emerald-500 text-black font-extrabold p-3 text-xs tracking-widest hover:bg-white hover:text-black transition-colors duration-300 shadow-[0_0_25px_rgba(16,185,129,0.3)] active:scale-95"
        >
          INITIALIZE_IDENTITY_PULSE_LOCK
        </button>
        
      </div>
    </div>
  </template>

  <script setup lang="ts">
  const emit = defineEmits(['initialized']);

  const dismissShield = () => {
    console.log('WELCOME_SHIELD: Dropping splash barrier. Running master choreography routines.');
    emit('initialized');
  };
  </script>

  <style scoped>
  /* Technical background grid pattern */
  .grid-background {
    background-size: 30px 30px;
    background-image:
      linear-gradient(to right, rgba(16, 185, 129, 0.1) 1px, transparent 1px),
      linear-gradient(to bottom, rgba(16, 185, 129, 0.1) 1px, transparent 1px);
  }

  /* Moving scanline animation */
  .scanline {
    background: linear-gradient(
      to bottom,
      transparent 50%,
      rgba(16, 185, 129, 0.05) 51%,
      transparent 55%
    );
    background-size: 100% 20px;
    animation: scanlineAnimation 8s linear infinite;
  }

  @keyframes scanlineAnimation {
    0% {
      background-position: 0 0;
    }
    100% {
      background-position: 0 100%;
    }
  }
  </style>