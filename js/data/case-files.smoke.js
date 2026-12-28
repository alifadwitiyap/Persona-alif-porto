import assert from "node:assert/strict";
import { dossierHash, dossierIdFromHash, validateCaseFileStages } from "./case-files.js";

assert.equal(dossierHash("WA-Bulk"), "#case-files/wa-bulk");
assert.equal(dossierIdFromHash("#case-files/wa-bulk"), "wa-bulk");
assert.equal(validateCaseFileStages({ proof: [] }), true);
const stages = (await import("./case-files.js")).caseFileStages({ proof: [] }, {
  caseLabels: { problem: "P", role: "R", approach: "A", proof: "F", outcome: "O" },
  caseStatus: { unavailable: "U" },
});
assert.deepEqual(stages.map((stage) => stage.label), ["P", "R", "A", "F", "O"]);
assert.equal(stages[4].status, "U");
assert.equal((await import("./case-files.js")).caseFileStages({ proof: [] }).every((stage) => !stage.label && !stage.status), true);
console.log("case-files smoke: ok");
