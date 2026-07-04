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
  deltaPayloadBytes,
  fullSnapshotBytes,
};
