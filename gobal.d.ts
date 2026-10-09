declare global {
  interface Window {
    initStreetView: () => void;
    google: any;
  }
}