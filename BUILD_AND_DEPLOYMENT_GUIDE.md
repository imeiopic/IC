# IC Platform - Build and Deployment Guide

## Project Overview
IOPIC Substrate: A comprehensive platform for banking integration, biometric authentication, mesh networking, and cross-platform distribution.

---

## 🚀 Quick Start

### Prerequisites
```bash
# Node.js 22.13.0 - 22.x (required, see .nvmrc)
node --version  # Should be 22.13.0+

# pnpm (package manager)
pnpm --version  # 12.18.0+

# Java (for Android builds only)
java -version   # 17 or 21 LTS recommended (not 25+)
```

### Install Dependencies
```bash
pnpm install
```

---

## 📦 Available Scripts

### Development
```bash
pnpm dev              # Start dev server with WASM hot-reload
```

### Building
```bash
pnpm build            # Full build (browser + functions)
pnpm build:browser    # Browser app only
pnpm build:functions  # Firebase Cloud Functions only
pnpm build:wasm       # Compile WASM module
pnpm wasm:optimize    # Optimize WASM binary
```

### Testing
```bash
pnpm test             # Run all tests once
pnpm test:watch       # Watch mode for tests
pnpm test:coverage    # Generate coverage report
pnpm test:functions   # Test Firebase functions only
pnpm ci:test          # Full CI test suite
```

### Deployment
```bash
pnpm deploy:firebase  # Deploy to Firebase (requires auth)
pnpm ci:deploy        # CI/CD Firebase deployment
```

### Blockchain (optional)
```bash
pnpm compile          # Hardhat compile smart contracts
pnpm deploy:vre       # Deploy to VRE network
pnpm verify:vre       # Verify contract on VRE
```

---

## 🏗️ Build System

### Vite Configuration
**File:** `vite.config.ts`

**Key Features:**
- Vue 3 integration
- Automatic code-splitting by vendor
- CSS code-splitting enabled
- Module aliasing (@/ = src/)
- Worker format: ES modules

**Manual Chunks Strategy:**
- `vendor-firebase` - Firebase, Auth, Firestore, Storage
- `vendor-pdf` - PDF.js, pdf-lib (3.1 MB - largest)
- `vendor-vue` - Vue 3, Vue Router, Pinia
- `vendor-visual` - Three.js, Leaflet, Maps, Mermaid, Face-API
- `vendor-crypto` - Ethers, Stripe, Zod
- `vendor-ui` - CoreUI, Bootstrap
- `vendor-charts` - Chart.js

**Performance Notes:**
- Chunk size limit: 1000 KB
- Largest chunks: PDF (3.1 MB), Firebase (681 KB), Three.js (527 KB)
- CSS automatically split into separate files
- Compressed size reporting disabled for faster builds

### TypeScript Configuration
**Files:**
- `tsconfig.json` - Main config
- `tsconfig.functions.json` - Firebase Functions config (uses Vitest)

---

## 🧪 Testing

### Available Test Suites
```
✓ 244 tests passing
✓ 3 tests failing (HomePage routing tests - need update)
```

### Running Tests
```bash
# All tests
pnpm test

# Watch mode (auto-rerun on changes)
pnpm test:watch

# Coverage report
pnpm test:coverage

# Firebase Functions only
pnpm test:functions
```

### Test File Locations
- Component tests: `src/components/*.spec.ts`
- View tests: `src/views/*.spec.ts`
- Utils tests: `src/utils/*.spec.ts`
- Functions tests: `functions/src/*.spec.ts`
- Services tests: `src/services/*.spec.ts`

### Known Test Failures
1. **HomePage routing** - Button text/routing needs updating after component reorganization
   - File: `src/views/HomePage.spec.ts`
   - Issue: "Enter ISSAC collaborative" text mismatch

---

## 📱 Mobile (Android)

### Prerequisites
1. Java 17 LTS or 21 LTS (NOT Java 25+)
2. Android SDK (API 33+)
3. Capacitor CLI

### Setup
```bash
# Install Capacitor
pnpm add -D @capacitor/cli @capacitor/core

# Initialize Capacitor
npx cap init

# Add Android platform
npx cap add android

# Sync web app to Android
npx cap sync android
```

### Build Android APK
```bash
cd android
./gradlew assembleDebug    # Debug APK (for development)
./gradlew assembleRelease  # Release APK (production)
./gradlew bundleRelease    # App Bundle (Play Store)
```

**Output Locations:**
- Debug APK: `android/app/build/outputs/apk/debug/app-debug.apk`
- Release APK: `android/app/build/outputs/apk/release/app-release.apk`
- Bundle: `android/app/build/outputs/bundle/release/app-release.aab`

### Common Issues
- **"Unsupported class file major version 69"** → Java version too new
  - Solution: Use Java 17 or 21, not Java 25+
  - Use SDKMAN to manage Java versions:
    ```bash
    sdk install java 21.0.0-temurin
    sdk use java 21.0.0-temurin
    ```

### Configuration
**File:** `capacitor.config.ts`

---

## 🔥 Firebase Deployment

### Prerequisites
```bash
# Install Firebase CLI
npm install -g firebase-tools

# Authenticate
firebase login

# Select project
firebase use <project-id>
```

### Manual Deployment
```bash
# Build everything
pnpm ci:build

# Deploy to Firebase
firebase deploy

# Or use script
pnpm deploy:firebase
```

### Environment Variables
**File:** `.env.production`

Required variables:
- `VITE_API_KEY` - Firebase API key
- `VITE_PROJECT_ID` - Firebase project ID
- `VITE_STRIPE_PUBLIC_KEY` - Stripe public key
- `STRIPE_SECRET_KEY` - Stripe secret key (backend only)
- `PLAID_CLIENT_ID` - Plaid client ID
- `PLAID_SECRET` - Plaid secret
- `PLAID_ENV` - 'production' or 'sandbox'

### Firebase Rules
- **Firestore:** `firestore.rules`
- **Storage:** `storage.rules`
- **Hosting:** `firebase.json`

---

## 🔄 CI/CD Pipeline

### GitHub Actions
**File:** `.github/workflows/iopic-production.yml`

**Triggers:** Pushes to master branch

**Steps:**
1. Install dependencies (pnpm)
2. Run test suite
3. Build all targets
4. Deploy to Firebase (if tests pass)

### Running Locally
```bash
# Full CI build & deploy
pnpm ci:test
pnpm ci:build
pnpm ci:deploy
```

---

## 📊 Project Structure

```
ic/
├── src/
│   ├── components/        # Vue components (40+ new components)
│   ├── views/            # Page views (20+ new views)
│   ├── services/         # Business logic
│   ├── composables/      # Vue 3 composition API hooks
│   ├── utils/            # Utilities (biometrics, auth, etc.)
│   ├── stores/           # Pinia state management
│   ├── assets/           # Images, icons, fonts
│   │   └── banks/        # 24 bank logos (SVG)
│   ├── types/            # TypeScript definitions
│   └── App.vue           # Root component
├── functions/            # Firebase Cloud Functions
│   ├── src/
│   │   ├── bankLinking.ts       # Bank/payment integration (974 lines)
│   │   ├── biometric.ts         # Biometric operations
│   │   ├── index.ts             # Function exports
│   │   ├── pinchInCatalog.ts    # PinchIn integration
│   │   ├── pinchInPayment.spec.ts
│   │   └── *.ts                 # Other functions
│   └── vitest.config.ts         # Test configuration
├── android/              # Capacitor Android project
│   ├── app/             # Android app module
│   ├── gradlew          # Gradle wrapper
│   └── build.gradle     # Build configuration
├── public/              # Static assets
├── dist/                # Build output (not committed)
│   ├── index.html       # Hosted app
│   ├── assets/          # CSS, JS, images
│   └── functions/       # Compiled Cloud Functions
├── vite.config.ts       # Vite build configuration
├── vite.config.mjs      # Alternative config (legacy)
├── tsconfig.json        # TypeScript config
├── tsconfig.functions.json
├── capacitor.config.ts  # Mobile app config
├── firebase.json        # Firebase hosting config
├── pnpm-workspace.yaml  # Monorepo workspace
├── pnpm-lock.yaml       # Lockfile (use pnpm!)
└── package.json         # Dependencies & scripts
```

---

## 🎯 Key Features Implemented

### Banking Integration
- **Plaid Bank Linking** - Connect bank accounts
- **Stripe Financial Connections** - ACH transfers
- **Payment Processing** - Card & bank payments
- **Sponsorship System** - Entity sponsorship codes

### Biometric Authentication
- **Face Liveness Detection** - Proof of presence
- **World Identity** - Identity verification
- **Sovereign Node Protocol** - Node authentication

### Mesh Economy
- **Ground Payment System** - Value grounding
- **Sovereign Node Lifecycle** - Node management
- **Value Mesh Framework** - Peer-to-peer transfers

### Community Features
- **ISSAC Collaborative** - Collaboration platform
- **IO World Bureau** - IO WB dashboard
- **Investment Portal** - Funding & investment
- **Video Collaboration** - Group video chat

### Cross-Platform
- **Web** - Vue 3 SPA via Vite
- **Android** - Capacitor + Gradle
- **iOS** - Capacitor (ready, build not tested)

---

## 🐛 Known Issues

### Build Warnings
1. **Large chunks >1000 KB** (vendor-pdf.js: 3.1 MB)
   - Recommendation: Lazy-load PDF viewer component
   - Use dynamic imports: `const PDF = () => import('./PDFViewer.vue')`

2. **Firebase chunk large** (681 KB)
   - Recommendation: Tree-shake unused Firebase modules
   - Only import needed services

### Test Failures
3. **HomePage routing tests** (3 failures)
   - Root cause: Component text changes after refactor
   - Fix: Update test expectations in `src/views/HomePage.spec.ts`

### Java/Android
4. **Java version incompatibility**
   - Gradle 8.14.3 requires Java 17/21, not Java 25
   - Solution: Install Java 21 LTS via SDKMAN

---

## 📈 Performance Optimization

### Current Bundle Sizes (Build Output)
- **Largest chunks:**
  - vendor-pdf: 3,103 KB (PDF.js + utilities)
  - vendor-firebase: 681 KB
  - vendor-three: 527 KB
  - vendor-vue: 145 KB

### Optimization Strategies
1. **Dynamic Imports** - Lazy-load features:
   ```typescript
   const PDF = () => import('./views/PdfLibraryView.vue');
   const Banking = () => import('./views/Banking.vue');
   ```

2. **Tree-shaking** - Only import used Firebase modules:
   ```typescript
   // ❌ Bad - imports everything
   import * as firebase from 'firebase/app';
   
   // ✅ Good - imports only needed modules
   import { initializeApp } from 'firebase/app';
   import { getAuth } from 'firebase/auth';
   ```

3. **Code-splitting** - Already configured in Vite
   - Review `vite.config.ts` manualChunks

4. **Image Optimization** - Assets are compressed
   - Use WebP with PNG fallback
   - Consider using SVG for icons (already done for banks)

---

## 🔐 Security

### Environment Secrets
- Never commit `.env.production`
- Store secrets in GitHub Actions secrets
- Use Firebase Security Rules for data access

### Git History
- Large files (>100 MB) rejected by GitHub
- PDF cleanup needed: `public/sysdocs/iopic.pdf` (120 MB)
- Use Git LFS for binary assets if needed

### WASM Module
- SovereignSpectral.wasm is compiled and committed
- Rebuilding requires Emscripten + emsdk

---

## 📚 Additional Resources

### Documentation Files
- `UserManual.vue` - User documentation component
- `SysDocs.vue` - System documentation viewer
- `GoogleDocViewer.vue` - Embedded Google Docs

### Configuration Files
- `Dockerfile` - Container build
- `.github/workflows/iopic-production.yml` - CI/CD
- `firestore.rules` - Firestore security rules
- `storage.rules` - Firebase Storage security

### Scripts
- `scripts/local-ci-deploy.sh` - Local deployment script
- `scripts/check-slide-images.mjs` - Image validation
- `scripts/ingest-peers.ts` - Mesh peer ingestion
- `scripts/optimize-wasm.ts` - WASM optimization

---

## 🎓 Learning Resources

### Tech Stack
- **Frontend:** Vue 3 (Composition API), TypeScript, Vite
- **State:** Pinia
- **UI:** CoreUI, Bootstrap 5
- **Backend:** Firebase (Firestore, Cloud Functions, Storage)
- **Auth:** Firebase Auth + Biometrics
- **Payments:** Stripe, Plaid
- **Mobile:** Capacitor, Android Gradle
- **3D/VR:** Three.js
- **Mapping:** Leaflet, Google Maps
- **Blockchain:** Ethers.js, Hardhat
- **WebAssembly:** Emscripten (C++)

### File Examples
- Banking: `src/views/Banking.vue`, `functions/src/bankLinking.ts`
- Biometrics: `src/utils/faceLiveness.ts`
- Payments: `src/views/GroundPayment.vue`
- Mesh: `src/services/iopicNodeLifecycle.ts`

---

## 🆘 Troubleshooting

### "Module not found" errors
```bash
pnpm install
pnpm add <missing-package>
```

### Build fails with memory error
```bash
NODE_OPTIONS='--max-old-space-size=8192' pnpm build
```

### Tests timeout
```bash
pnpm test:watch    # Debug mode
# Check test file for async issues
```

### WASM module not loading
```bash
pnpm build:wasm
pnpm wasm:optimize
```

### Firebase deployment fails
```bash
firebase login
firebase use <project-id>
pnpm ci:build      # Verify build succeeds
firebase deploy    # Manual deploy with verbose errors
```

---

## 📝 Notes for Developers

### Adding Features
1. Create component/view in appropriate folder
2. Add route in `src/router/index.ts`
3. Add tests (*.spec.ts)
4. Update state management if needed
5. Add TypeScript types in `src/types/`

### Modifying Functions
1. Edit in `functions/src/`
2. Add or update tests
3. Update type definitions
4. Build functions: `pnpm build:functions`
5. Deploy: `pnpm deploy:firebase`

### Mobile Changes
1. Update web app first
2. Test on web
3. Sync to Android: `npx cap sync android`
4. Build APK: `cd android && ./gradlew assembleDebug`
5. Test on device

---

## ✅ Checklist for Deployment

- [ ] All tests passing (`pnpm test`)
- [ ] No TypeScript errors (`pnpm build`)
- [ ] Environment variables set (`.env.production`)
- [ ] Firebase project configured
- [ ] Stripe keys configured
- [ ] Plaid credentials configured
- [ ] GitHub Actions passing
- [ ] Manual build succeeds locally
- [ ] No large files in git history
- [ ] Commit messages clear and descriptive

---

**Last Updated:** 2026-11-27  
**Maintained by:** Copilot  
**Version:** 1.0.0
