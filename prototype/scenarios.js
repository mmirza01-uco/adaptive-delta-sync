// Named network scenario presets (design doc Section 4). Each is a
// connectivity-trace config plus latency/jitter, fed to network-sim.buildTrace.
'use strict';

const SCENARIOS = {
  stable: {
    label: 'Stable broadband (control)',
    meanUpMs: 4 * 60 * 60 * 1000, // effectively always up for a 1h exam
    meanDownMs: 1000,
    bandwidthBytesPerSec: 2_000_000,
    baseLatencyMs: 80,
    jitterMs: 20,
  },
  throttled_only: {
    label: 'Throttled but steady (bandwidth effect isolated)',
    meanUpMs: 4 * 60 * 60 * 1000,
    meanDownMs: 1000,
    bandwidthBytesPerSec: 20_000, // ~160 kbps
    baseLatencyMs: 150,
    jitterMs: 50,
  },
  intermittent_frequent: {
    label: 'Frequent short drops (flaky wifi/hotspot)',
    meanUpMs: 90 * 1000,
    meanDownMs: 15 * 1000,
    bandwidthBytesPerSec: 100_000,
    baseLatencyMs: 150,
    jitterMs: 80,
  },
  intermittent_long: {
    label: 'Long drops (rural cellular backhaul)',
    meanUpMs: 5 * 60 * 1000,
    meanDownMs: 3 * 60 * 1000,
    bandwidthBytesPerSec: 50_000,
    baseLatencyMs: 200,
    jitterMs: 100,
  },
  degrading: {
    label: 'Degrading over the exam (classroom contention)',
    meanUpMs: 90 * 1000,
    meanDownMs: 15 * 1000,
    meanUpMsEnd: 45 * 1000,
    meanDownMsEnd: 240 * 1000,
    bandwidthBytesPerSec: 100_000,
    bandwidthBytesPerSecEnd: 15_000,
    baseLatencyMs: 150,
    jitterMs: 80,
  },
  degrading_severe: {
    // Harsher degradation: connectivity collapses harder toward the deadline,
    // so end-of-session submissions fail in a larger fraction of trials. This
    // populates the failure regime that `degrading` only reaches in ~2/30
    // seeds, letting the resilience contrast be estimated with tighter CIs
    // rather than resting on a couple of trials.
    label: 'Severely degrading over the exam (heavy contention collapse)',
    meanUpMs: 75 * 1000,
    meanDownMs: 20 * 1000,
    meanUpMsEnd: 20 * 1000,
    meanDownMsEnd: 360 * 1000,
    bandwidthBytesPerSec: 80_000,
    bandwidthBytesPerSecEnd: 8_000,
    baseLatencyMs: 200,
    jitterMs: 120,
  },
};

module.exports = { SCENARIOS };
