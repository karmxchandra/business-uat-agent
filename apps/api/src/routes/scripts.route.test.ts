import assert from "node:assert/strict";
import { mkdtemp, mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { createServer, type Server } from "node:http";
import { tmpdir } from "node:os";
import path from "node:path";
import express from "express";
import { test } from "node:test";
import { createScriptsRouter } from "./scripts.route.js";
import { ExecutionQueue } from "../workers/executionQueue.js";

test("updates approved test data and matching steps in the sprint plan", async () => {
  const originalCwd = process.cwd();
  const temporaryDirectory = await mkdtemp(path.join(tmpdir(), "test-data-update-"));
  const outputDirectory = path.join(temporaryDirectory, "output");
  await mkdir(outputDirectory, { recursive: true });

  const planPath = path.join(outputDirectory, "sprint-plan.json");
  const originalPlan = {
    sprintId: 70,
    status: "in-review",
    stories: [{
      id: "AIT-1",
      storyId: "AIT-1",
      title: "Flight search",
      status: "approved",
      testCases: [{
        id: "AIT-1-TC-001",
        title: "Search with approved defaults",
        acceptanceCriteriaIds: [],
        type: "positive",
        priority: "high",
        objective: "Check search data.",
        reviewStatus: "approved",
        test_data: [
          { name: "originSearch", value: "Abu Dhabi" },
          { name: "originSuggestion", value: "Abu Dhabi" },
          { name: "adultCount", value: 1 },
        ],
        preconditions: [],
        steps: [
          "Enter Abu Dhabi in Origin field",
          "Select Abu Dhabi from airport suggestions",
          "Set adult count to 1",
          "Select Flight 1",
        ],
        expectedOutcome: "The updated test data is used.",
      }],
    }],
  };
  await writeFile(planPath, JSON.stringify(originalPlan, null, 2), "utf8");

  let server: Server | undefined;
  try {
    process.chdir(temporaryDirectory);
    const app = express();
    app.use(express.json());
    app.use("/api/scripts", createScriptsRouter(new ExecutionQueue()));
    server = createServer(app);
    await new Promise<void>((resolve, reject) => {
      server!.once("error", reject);
      server!.listen(0, "127.0.0.1", resolve);
    });
    const address = server.address();
    assert.ok(address && typeof address !== "string");
    const baseUrl = `http://127.0.0.1:${address.port}/api/scripts/stories/AIT-1/test-cases/AIT-1-TC-001/test-data`;

    const response = await fetch(baseUrl, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        testData: {
          originSearch: "London",
          originSuggestion: "London",
          adultCount: "2",
        },
      }),
    });
    assert.equal(response.status, 200);
    assert.deepEqual(await response.json(), {
      storyId: "AIT-1",
      testCaseId: "AIT-1-TC-001",
      testData: [
        { name: "originSearch", value: "London" },
        { name: "originSuggestion", value: "London" },
        { name: "adultCount", value: 2 },
      ],
      steps: [
        "Enter London in Origin field",
        "Select London from airport suggestions",
        "Set adult count to 2",
        "Select Flight 1",
      ],
    });

    const savedPlan = JSON.parse(await readFile(planPath, "utf8"));
    assert.equal(savedPlan.stories[0].status, "approved");
    assert.deepEqual(savedPlan.stories[0].testCases[0].steps, [
      "Enter London in Origin field",
      "Select London from airport suggestions",
      "Set adult count to 2",
      "Select Flight 1",
    ]);

    const ambiguousResponse = await fetch(baseUrl, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        testData: {
          originSearch: "Paris",
          originSuggestion: "London",
          adultCount: "2",
        },
      }),
    });
    assert.equal(ambiguousResponse.status, 400);
    assert.deepEqual(JSON.parse(await readFile(planPath, "utf8")), savedPlan);
  } finally {
    if (server?.listening) {
      await new Promise<void>((resolve, reject) => {
        server!.close(error => error ? reject(error) : resolve());
      });
    }
    process.chdir(originalCwd);
    await rm(temporaryDirectory, { recursive: true, force: true });
  }
});
