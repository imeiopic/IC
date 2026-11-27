import { describe, it, expect } from 'vitest';
import router from './index';

describe('entity onboarding routing', () => {
  it('exposes an album route for the published document', () => {
    const resolved = router.resolve({ path: '/album' });

    expect(resolved.name).toBe('album');
    expect(resolved.matched.some((record) => record.path === '/album')).toBe(true);
  });

  it('exposes a books route for the published document', () => {
    const resolved = router.resolve({ path: '/books' });

    expect(resolved.name).toBe('books');
    expect(resolved.matched.some((record) => record.path === '/books')).toBe(true);
  });

  it('exposes a pitch route for the published presentation', () => {
    const resolved = router.resolve({ path: '/pitch' });

    expect(resolved.name).toBe('pitch');
    expect(resolved.matched.some((record) => record.path === '/pitch')).toBe(true);
  });

  it('exposes an entity route for completed onboarding', () => {
    const resolved = router.resolve({ path: '/entity' });

    expect(resolved.name).toBe('Entity');
    expect(resolved.matched.some((record) => record.path === '/entity')).toBe(true);
  });

  it('exposes create-my-world, grounding, and onboarding routes for the join flow', () => {
    const createWorldResolved = router.resolve({ path: '/create-my-world' });
    const groundingResolved = router.resolve({ path: '/grounding' });
    const onboardingResolved = router.resolve({ path: '/onboarding' });
    const faceLoginResolved = router.resolve({ path: '/facelogin' });

    expect(createWorldResolved.name).toBe('CreateMyWorld');
    expect(groundingResolved.name).toBe('Grounding');
    expect(onboardingResolved.name).toBe('Onboarding');
    expect(faceLoginResolved.name).toBe('FaceEntry');
  });

  it('exposes the sovereign decree route for the global eminent domain page', () => {
    const resolved = router.resolve({ path: '/global-eminent-domain' });

    expect(resolved.name).toBe('GlobalEminentDomain');
    expect(resolved.matched.some((record) => record.path === '/global-eminent-domain')).toBe(true);
  });

  it('exposes a My World route for post-login navigation', () => {
    const resolved = router.resolve({ path: '/myworld' });

    expect(resolved.name).toBe('MyWorld');
    expect(resolved.matched.some((record) => record.path === '/myworld')).toBe(true);
  });

  it('exposes a My Devices route for trusted-device management', () => {
    const resolved = router.resolve({ path: '/mydevices' });

    expect(resolved.name).toBe('MyDevices');
    expect(resolved.matched.some((record) => record.path === '/mydevices')).toBe(true);
  });

  it('exposes an economy route for the navbar destination', () => {
    const resolved = router.resolve({ path: '/economy' });

    expect(resolved.name).toBe('Economy');
    expect(resolved.matched.some((record) => record.path === '/economy')).toBe(true);
  });

  it('accepts a face-login alias route for the home-page action', () => {
    const resolved = router.resolve({ path: '/face-login' });

    expect(resolved.name).toBe('FaceEntryAlias');
    expect(resolved.matched.some((record) => record.path === '/face-login')).toBe(true);
  });

  it('exposes a device-access route for blocked devices', () => {
    const resolved = router.resolve({ path: '/device-access' });

    expect(resolved.name).toBe('DeviceAccess');
    expect(resolved.matched.some((record) => record.path === '/device-access')).toBe(true);
  });

  it('exposes a My Contacts route for personal contact import and management', () => {
    const resolved = router.resolve({ path: '/mycontacts' });

    expect(resolved.name).toBe('MyContacts');
    expect(resolved.matched.some((record) => record.path === '/mycontacts')).toBe(true);
  });

  it('exposes a contact detail route for editing a saved contact', () => {
    const resolved = router.resolve({ path: '/mycontact/sample-id' });

    expect(resolved.name).toBe('ContactDetail');
    expect(resolved.matched.some((record) => record.path === '/mycontact/:contactId')).toBe(true);
  });

  it('exposes a My Groups route for group invitations and Wi‑Fi sharing', () => {
    const resolved = router.resolve({ path: '/mygroups' });

    expect(resolved.name).toBe('MyGroups');
    expect(resolved.matched.some((record) => record.path === '/mygroups')).toBe(true);
  });

  it('exposes a My Wi‑Fi route for the shared QR and credentials view', () => {
    const resolved = router.resolve({ path: '/mywifi' });

    expect(resolved.name).toBe('MyWifi');
    expect(resolved.matched.some((record) => record.path === '/mywifi')).toBe(true);
  });

  it('exposes a create-group route for building a group and setting grounding payments', () => {
    const resolved = router.resolve({ path: '/create-group' });

    expect(resolved.name).toBe('CreateGroup');
    expect(resolved.matched.some((record) => record.path === '/create-group')).toBe(true);
  });

  it('exposes a manage-groups route for the group control board', () => {
    const resolved = router.resolve({ path: '/manage-groups' });

    expect(resolved.name).toBe('ManageGroups');
    expect(resolved.matched.some((record) => record.path === '/manage-groups')).toBe(true);
  });

  it('exposes a group detail route for editing a specific group', () => {
    const resolved = router.resolve({ path: '/group/default-io-labs' });

    expect(resolved.name).toBe('GroupDetail');
    expect(resolved.matched.some((record) => record.path === '/group/:groupId')).toBe(true);
  });

  it('exposes a usb-connect route for direct physical handshake flows', () => {
    const resolved = router.resolve({ path: '/usb-connect' });

    expect(resolved.name).toBe('UsbConnect');
    expect(resolved.matched.some((record) => record.path === '/usb-connect')).toBe(true);
  });
});
