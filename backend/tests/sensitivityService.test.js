import test from "node:test";
import assert from "node:assert/strict";

import { classifyVideoSensitivity } from "../src/services/sensitivityService.js";

test("flags keyword-based sensitive filenames", () => {
  const result = classifyVideoSensitivity({
    originalName: "team-violence-cut.mp4",
    sizeBytes: 2048,
    durationSeconds: 42
  });

  assert.equal(result.status, "flagged");
  assert.ok(result.score > 0.8);
});

test("marks neutral filenames safe when heuristic score stays low", () => {
  const result = classifyVideoSensitivity({
    originalName: "product-demo.mp4",
    sizeBytes: 9700,
    durationSeconds: 18
  });

  assert.equal(result.status, "safe");
});
