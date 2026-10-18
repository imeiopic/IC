// Reactive system bus composable for Vue 3
import { ref, reactive } from 'vue';

type Callback = (...args: any[]) => void;

type SystemLog = {
  message: string;
  type: string;
  bit: number;
};

class SystemBus {
  public isIOsticAcknowledged = ref(false);
  public logs = ref<SystemLog[]>([]);
  public lockedBits = ref<number[]>([]);

  private listeners: Record<string, Callback[]> = {};

  on = (event: string, callback: Callback) => {
    if (!this.listeners[event]) this.listeners[event] = [];
    this.listeners[event].push(callback);
  };

  off = (event: string, callback: Callback) => {
    if (!this.listeners[event]) return;
    this.listeners[event] = this.listeners[event].filter((cb) => cb !== callback);
  };

  emit = (event: string, ...args: any[]) => {
    if (!this.listeners[event]) return;
    this.listeners[event].forEach((cb) => cb(...args));
  };

  addLog = (message: string, type: string = 'info', bit: number = -1) => {
    this.logs.value = [...this.logs.value, { message, type, bit }];
    this.emit('log', { message, type, bit });
  };

  lockBit = (bit: number | number[]) => {
    const bits = Array.isArray(bit) ? bit : [bit];
    bits.forEach((value) => {
      if (value >= 0 && value < 16 && !this.lockedBits.value.includes(value)) {
        this.lockedBits.value = [...this.lockedBits.value, value];
      }
    });

    if (Array.isArray(bit)) {
      bit.forEach((value) => this.emit('lockBit', value));
      return;
    }

    this.emit('lockBit', bit);
  };
}

const bus = new SystemBus();

export function useSystemBus() {
  return bus;
}
