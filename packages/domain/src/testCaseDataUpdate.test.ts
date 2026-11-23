import assert from "node:assert/strict";
import { test } from "node:test";
import {
  TestCaseDataUpdateError,
  updateTestCaseDataAndSteps,
} from "./testCaseDataUpdate.js";

test("updates default test data and matching steps without changing unrelated steps", () => {
  const result = updateTestCaseDataAndSteps({
    test_data: [
      { name: "originSearchValue", value: "Abu Dhabi" },
      { name: "adultCount", value: 1 },
    ],
    steps: [
      "Enter Abu Dhabi in the Origin field",
      "Set the adult count to 1",
      "Select Flight 1 from the results",
      "Open Guests and Cabin",
    ],
  }, {
    originSearchValue: "London",
    adultCount: "2",
  });

  assert.deepEqual(result.test_data, [
    { name: "originSearchValue", value: "London" },
    { name: "adultCount", value: 2 },
  ]);
  assert.deepEqual(result.steps, [
    "Enter London in the Origin field",
    "Set the adult count to 2",
    "Select Flight 1 from the results",
    "Open Guests and Cabin",
  ]);
});

test("rejects ambiguous updates when duplicate data values would change differently", () => {
  assert.throws(
    () => updateTestCaseDataAndSteps({
      test_data: [
        { name: "originSearch", value: "Abu Dhabi" },
        { name: "originSuggestion", value: "Abu Dhabi" },
      ],
      steps: ["Enter Abu Dhabi in Origin", "Select Abu Dhabi from suggestions"],
    }, {
      originSearch: "London",
      originSuggestion: "Abu Dhabi",
    }),
    (error: unknown) => error instanceof TestCaseDataUpdateError && /unambiguously/.test(error.message),
  );
});

test("rejects missing and undeclared data fields", () => {
  const testCase = {
    test_data: [{ name: "origin", value: "Abu Dhabi" }],
    steps: ["Enter Abu Dhabi in Origin"],
  };

  assert.throws(
    () => updateTestCaseDataAndSteps(testCase, { origin: "London", destination: "Mumbai" }),
    /Unknown test-data field: destination/,
  );
  assert.throws(
    () => updateTestCaseDataAndSteps(testCase, {}),
    /Missing test-data field: origin/,
  );
});

test("rejects clearing a value used by a test step", () => {
  assert.throws(
    () => updateTestCaseDataAndSteps({
      test_data: [{ name: "origin", value: "Abu Dhabi" }],
      steps: ["Enter Abu Dhabi in Origin"],
    }, { origin: "" }),
    /cannot be empty because its current value appears in a test step/,
  );
});
