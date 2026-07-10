// Byte-size model for the simulated wire protocol.
//
// We only model request/response BODY bytes (not TCP/TLS/HTTP header
// overhead), and we use the same constants across every algorithm under
// test, so relative comparisons stay fair even though absolute byte counts
// are estimates rather than a real captured payload.
'use strict';

const ENVELOPE_BYTES = 60;        // sessionToken + level + seed + JSON punctuation
const PER_DELTA_BYTES = 28;       // {qid, value, seq} entry inside a delta payload
const PER_FULL_ANSWER_BYTES = 22; // {qid, value} entry inside a full-snapshot payload
const FINAL_METADATA_BYTES = 90;  // nama + kelas + "grade me now" flag, sent once
const ACK_BYTES = 20;             // small ack body (delta ack or full-sync ack)
const CERT_BYTES = 220;           // signed certificate payload on a passing grade call

// --- Energy model (illustrative, activation-dominated) ---------------------
// A pure bytes-transferred metric misses that each sync attempt is a radio /
// network activation with its own energy cost, largely independent of payload
// size (ramp-up + tail energy on cellular/wifi). These constants are ORDER-OF-
// MAGNITUDE illustrative, not measured on hardware; they exist so the paper can
// report a relative energy-proxy axis alongside bytes, not an absolute Joule
// prediction. Because activation cost >> per-byte cost, this proxy is dominated
// by attempt COUNT — which is exactly the axis a bytes-only metric hides.
const ENERGY_PER_ACTIVATION_J = 5.0;    // radio ramp + tail per transmission attempt
const ENERGY_PER_BYTE_J = 1e-5;         // marginal transfer energy per body byte

function energyProxyJoules(attempts, totalBytes) {
  return attempts * ENERGY_PER_ACTIVATION_J + totalBytes * ENERGY_PER_BYTE_J;
}

function deltaPayloadBytes(numChanges) {
  return ENVELOPE_BYTES + numChanges * PER_DELTA_BYTES;
}

function fullSnapshotBytes(numAnswered) {
  return ENVELOPE_BYTES + numAnswered * PER_FULL_ANSWER_BYTES;
}

module.exports = {
  ENVELOPE_BYTES,
  PER_DELTA_BYTES,
  PER_FULL_ANSWER_BYTES,
  FINAL_METADATA_BYTES,
  ACK_BYTES,
  CERT_BYTES,
  ENERGY_PER_ACTIVATION_J,
  ENERGY_PER_BYTE_J,
  deltaPayloadBytes,
  fullSnapshotBytes,
  energyProxyJoules,
};
