import {
  biometricEnroll,
  biometricLookup,
  biometricRegister,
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
import {
  createFinancialSession,
  verifyFinancialSession,
  createPlaidLinkToken,
  exchangePlaidPublicToken,
  handleOrderTakerTransferEvent,
  disconnectFinancialAccount,
  createGroundingBankPaymentIntent,
  createPinchInBankPaymentIntent,
  createPinchInCardCheckoutSession,
  issueEntitySponsorshipCode,
  redeemEntitySponsorshipCode,
} from './bankLinking';

exports.biometricEnroll = biometricEnroll;
exports.biometricLookup = biometricLookup;
exports.biometricRegister = biometricRegister;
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
exports.createFinancialSession = createFinancialSession;
exports.verifyFinancialSession = verifyFinancialSession;
exports.createPlaidLinkToken = createPlaidLinkToken;
exports.exchangePlaidPublicToken = exchangePlaidPublicToken;
exports.handleOrderTakerTransferEvent = handleOrderTakerTransferEvent;
exports.disconnectFinancialAccount = disconnectFinancialAccount;
exports.createGroundingBankPaymentIntent = createGroundingBankPaymentIntent;
exports.createPinchInBankPaymentIntent = createPinchInBankPaymentIntent;
exports.createPinchInCardCheckoutSession = createPinchInCardCheckoutSession;
exports.issueEntitySponsorshipCode = issueEntitySponsorshipCode;
exports.redeemEntitySponsorshipCode = redeemEntitySponsorshipCode;

exports.helloWorld = require("firebase-functions").https.onRequest((req, res) => {
  res.status(200).send('ok');
});