<template>
  <CContainer fluid class="-master-substrate p-4 bg-black min-vh-100 font-mono text-white">
    <div class="master-interface animate-in">
      <ImeMasterHeader
        :user-id="userId"
        :display-name="user?.displayName"
        :photo-url="user?.photoURL"
      />

      <CNav variant="tabs" class="border-zinc-800 mb-4">
        <CNavItem>
          <CNavLink
            href="javascript:void(0)"
            :active="activeTab === 'dashboard'"
            @click="setActiveTab('dashboard')"
          >
            <i class="bi bi-speedometer2 me-2"></i>GLOBAL_DASH
          </CNavLink>
        </CNavItem>
        <CNavItem>
          <CNavLink
            href="javascript:void(0)"
            :active="activeTab === 'clusters'"
            @click="setActiveTab('clusters')"
          >
            <i class="bi bi-globe me-2"></i>MESH_CLUSTERS
          </CNavLink>
        </CNavItem>
        <CNavItem>
          <CNavLink
            href="javascript:void(0)"
            :active="activeTab === 'fix-usa'"
            @click="setActiveTab('fix-usa')"
          >
            <i class="bi bi-flag me-2"></i>FIX_USA
          </CNavLink>
        </CNavItem>
        <CNavItem>
          <CNavLink
            href="javascript:void(0)"
            :active="activeTab === 'stripe'"
            @click="setActiveTab('stripe')"
          >
            <i class="bi bi-credit-card-2-front me-2"></i>STRIPE_MGMT
          </CNavLink>
        </CNavItem>
        <CNavItem>
          <CNavLink
            href="javascript:void(0)"
            :active="activeTab === 'audit-log'"
            @click="setActiveTab('audit-log')"
          >
            <i class="bi bi-journal-text me-2"></i>AUDIT_LOG
          </CNavLink>
        </CNavItem>
        <CNavItem class="ms-auto">
          <CButton color="link" class="text-danger text-xs text-decoration-none" @click="lockNode">
            LOCK_INSTANCE
          </CButton>
        </CNavItem>
      </CNav>

      <CTabContent>
        <CTabPane role="tabpanel" :visible="activeTab === 'dashboard'">
          <ErrorBoundary>
            <ImeDashboard
              :user="user"
              :user-photo="userPhoto"
              @update:globalError="setError"
            />
          </ErrorBoundary>
        </CTabPane>

        <CTabPane role="tabpanel" :visible="activeTab === 'clusters'">
          <ErrorBoundary>
            <ImeClusters :user="user" @update:globalError="setError" />
          </ErrorBoundary>
        </CTabPane>

        <CTabPane role="tabpanel" :visible="activeTab === 'fix-usa'">
          <ErrorBoundary>
            <ImeFixUSA :user="user" @update:globalError="setError" />
          </ErrorBoundary>
        </CTabPane>

        <CTabPane role="tabpanel" :visible="activeTab === 'stripe'">
          <ErrorBoundary>
            <ImeStripeManager />
          </ErrorBoundary>
        </CTabPane>

        <CTabPane role="tabpanel" :visible="activeTab === 'audit-log'">
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <ErrorBoundary>
              <History />
            </ErrorBoundary>
            <ErrorBoundary>
              <DicClient />
            </ErrorBoundary>
          </div>
        </CTabPane>
      </CTabContent>
    </div>

    <ImeFooter />
  </CContainer>
</template>
<script setup lang="ts">
import { CButton, CContainer, CNav, CNavItem, CNavLink, CTabContent, CTabPane } from '@coreui/vue';
import { computed, ref, watch } from 'vue';
import { useRouter } from 'vue-router';
import { auth } from '../firebase';
import { useAuth } from '../useAuth';
import DicClient from './DicClient.vue';
import History from './History.vue';
import ImeFooter from './ime/Footer.vue';
import ImeClusters from './ime/Clusters.vue';
import ImeDashboard from './ime/Dashboard.vue';
import ImeFixUSA from './ime/FixUSA.vue';
import ImeMasterHeader from './ime/MasterHeader.vue';
import ImeStripeManager from './ime/StripeManager.vue';
import { useGlobalError } from './useGlobalError';
import ErrorBoundary from './common/ErrorBoundary.vue';

const { user } = useAuth();
const { errors, setError, clearError, removeError } = useGlobalError();
const router = useRouter(); // Keep router for lockNode

// Reactive State
const isVerified = ref(true);
const userPhoto = ref(null as string | null); // This would ideally come from user data or a sighting
const activeTab = ref('dashboard');

const setActiveTab = (tab: string) => {
  activeTab.value = tab;
};

// Computed Properties
const userId = computed(() => user.value?.uid?.substring(0, 8) || 'UNKNOWN');

watch(
  user,
  (newUser: any | null) => {
    if (newUser) {
      userPhoto.value = newUser.photoURL || null;
    } else {
      userPhoto.value = null;
    }
  },
  { immediate: true }
);

const playWelcomeMessage = () => {
  console.log('Welcome, Master Node. Global Sighting Confirmed.');
};

playWelcomeMessage();

// Lock Instance (Logout)
const lockNode = async () => {
  try {
    clearError();
    await auth.signOut();
    isVerified.value = true;
    router.push('/'); // Redirect to home page
  } catch (error) {
    setError('LOGOUT_FAILURE: SYSTEM_ERROR');
    console.error('Logout error:', error);
  }
};
</script>

<style scoped></style>
