import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { mount } from "@vue/test-utils";
import EntityOnboarding from "./EntityOnboarding.vue";

vi.mock("../../services/ValueMesh", () => ({
  ValueMesh: {
    initializeSelf: vi.fn(() => ({
      success: true,
      log: "SELF_GROUNDED",
    })),
  },
}));

describe("EntityOnboarding.vue", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("starts the ignition sequence from the timeout gate", async () => {
    const wrapper = mount(EntityOnboarding);

    expect(wrapper.text()).toContain("$10.00 USD");
    await wrapper.find("button").trigger("click");

    expect(wrapper.text()).toContain("00:00:01_IGNITION");
    expect(wrapper.text()).toContain("PULLING_INITIALIZATION_STAKE_VECTOR...");
  });

  it("completes grounding and exposes the sovereign entry action", async () => {
    const wrapper = mount(EntityOnboarding);

    await wrapper.find("button").trigger("click");
    await vi.advanceTimersByTimeAsync(1800);
    await wrapper.vm.$nextTick();

    expect(wrapper.text()).toContain("SUCCESS // SELF_OCCUPIED // THREADS_IGNITED");
    expect(wrapper.text()).toContain("ENTER_SOVEREIGN_MESH");
  });
});
