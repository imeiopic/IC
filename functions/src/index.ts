import {
  biometricEnroll,
  biometricLookup,
  biometricVerify,
} from './biometric';
import {
  listUserDevices,
  registerUserDevice,
  updateUserDeviceStatus,
} from './deviceManagement';
import { transferIOBankFunds } from './ioBankTransfer';
import {
  authNodeHandshake,
  handleKernelDefense,
  ingestTelemetry,
  ingestTelemetryLogs,
  verifyNodeToken,
} from './iopicTelemetry';

exports.biometricEnroll = biometricEnroll;
exports.biometricLookup = biometricLookup;
exports.biometricVerify = biometricVerify;
exports.registerUserDevice = registerUserDevice;
exports.listUserDevices = listUserDevices;
exports.updateUserDeviceStatus = updateUserDeviceStatus;
exports.transferIOBankFunds = transferIOBankFunds;
exports.authNodeHandshake = authNodeHandshake;
exports.handleKernelDefense = handleKernelDefense;
exports.ingestTelemetry = ingestTelemetry;
exports.ingestTelemetryLogs = ingestTelemetryLogs;
exports.verifyNodeToken = verifyNodeToken;

exports.helloWorld = require("firebase-functions").https.onRequest((req, res) => {
  res.status(200).send('ok');
});