import assert from "node:assert/strict";
import { test } from "node:test";
import { TestCaseSchema } from "../../domain/schemas/test-plan.schema.js";
import {
  buildDeterministicActionSteps,
  buildTypedActionPlan,
  mergeTypedActionPlanSteps,
  validatePlanActionIntents,
} from "./typedActionPlan.js";

test("maps explicit selection and text verification steps to assertion actions", () => {
  const testCase = TestCaseSchema.parse({
    id: "TC-VERIFY",
    title: "Verify selected cabin",
    type: "positive",
    priority: "medium",
    objective: "Verify the selected cabin state.",
    expectedOutcome: "The plan completes.",
    steps: [
      "Open application",
      "Verify Business is selected",
      "Verify Economy is not selected",
      "Verify Search results contains text Flights",
    ],
  });

  const plan = buildTypedActionPlan(testCase);
  assert.deepEqual(plan.steps.map(step => step.action), [
    "navigate",
    "assertSelected",
    "assertUnselected",
    "assertText",
  ]);
  assert.equal(plan.steps[3].target, "Search results");
  assert.equal(plan.steps[3].expected, "Flights");
});

test("does not copy an unrelated assertion to stand in for an unknown expected outcome", () => {
  const testCase = TestCaseSchema.parse({
    id: "TC-NO-FABRICATED-ASSERTION",
    title: "Preserve verification intent",
    type: "positive",
    priority: "medium",
    objective: "Keep only explicitly supported verification.",
    expectedOutcome: "The booking summary reflects the selected journey.",
    steps: [
      "Open application",
      "Verify Round Trip is visible",
    ],
  });

  const plan = buildTypedActionPlan(testCase);
  assert.equal(plan.steps.length, 2);
  assert.equal(plan.steps[1].sourceStep, "Verify Round Trip is visible");
});

test("rejects an AI action type that conflicts with the approved verification wording", () => {
  const testCase = TestCaseSchema.parse({
    id: "TC-VERIFY-INTENT",
    title: "Verify selected cabin",
    type: "positive",
    priority: "medium",
    objective: "Verify the selected cabin state.",
    expectedOutcome: "Business is selected.",
    steps: ["Verify Business is selected"],
  });

  assert.throws(
    () => validatePlanActionIntents({
      steps: [{ sourceStep: "Verify Business is selected", action: "click" }],
    }, testCase),
    /expected assertSelected, received click/,
  );
});

test("compiles catalog-backed airport, calendar, passenger, and search business steps", () => {
  const testCase = TestCaseSchema.parse({
    id: "AIT-10-TC-008",
    title: "Search with a selected one-way itinerary",
    type: "positive",
    priority: "high",
    objective: "Search with the selected route and travel date.",
    expectedOutcome: "Available flight options are displayed.",
    test_data: [
      { name: "originAirportQuery", value: "Abu Dhabi" },
      { name: "departureDate", value: "21" },
    ],
    steps: [
      "Open the Etihad application",
      "Select One way as the trip type",
      "Open the Origin airport search field",
      "Enter Abu Dhabi in Origin field",
      "Select Abu Dhabi, AUH from the airport suggestions",
      "Select and confirm Economy as the cabin class",
      "Apply the selected passenger counts and cabin class",
      "Open the travel date calendar",
      "Select 21 from the travel date calendar",
      "Search for flights using the selected trip details",
      "Wait for flight search results or an availability status",
      "Verify that flight search results are available",
    ],
  });

  const plan = buildTypedActionPlan(testCase);
  assert.deepEqual(plan.steps.slice(0, testCase.steps.length).map(step => step.action), [
    "navigate",
    "click",
    "click",
    "fill",
    "click",
    "click",
    "click",
    "click",
    "click",
    "click",
    "waitForText",
    "assertVisible",
  ]);
  assert.equal(plan.steps[8].valueRef, "departureDate");
  assert.equal(plan.steps[9].target, "Search button");
});

test("preserves deterministic approved steps when AI plans only the unsupported step", () => {
  const testCase = TestCaseSchema.parse({
    id: "TC-HYBRID",
    title: "Keep deterministic actions",
    type: "positive",
    priority: "medium",
    objective: "Do not lose supported approved actions when planning an unsupported step.",
    expectedOutcome: "The requested action is performed.",
    test_data: [{ name: "destination", value: "Abu Dhabi" }],
    steps: [
      "Open application",
      "Enter Abu Dhabi in Destination field",
      "Perform the catalog-backed custom action",
    ],
  });
  const deterministic = buildDeterministicActionSteps(testCase);
  assert.deepEqual(deterministic.unmapped.map(item => item.index), [2]);

  const merged = mergeTypedActionPlanSteps(testCase, deterministic.steps, [{
    id: "S1",
    sourceStep: "Perform the catalog-backed custom action",
    action: "click",
    target: "Custom action",
  }]);

  assert.deepEqual(merged.map(step => step.sourceStep), testCase.steps);
  assert.deepEqual(merged.map(step => step.action), ["navigate", "fill", "click"]);
  assert.equal(merged[1].valueRef, "destination");
  assert.throws(
    () => mergeTypedActionPlanSteps(testCase, deterministic.steps, []),
    /Action plan omitted approved step: Perform the catalog-backed custom action/,
  );
});

test("derives the approved multi-city destination restriction and adult minimum assertions", () => {
  const multiCity = TestCaseSchema.parse({
    id: "AIT-10-TC-009",
    title: "Keep the second destination unavailable until its origin is selected",
    type: "negative",
    priority: "high",
    objective: "Verify the multi-city segment ordering rule.",
    expectedOutcome: "Flight 2 Destination cannot be selected until Flight 2 Origin is selected.",
    steps: ["Open the Etihad application", "Select Multi-city as the trip type"],
  });
  const multiCityPlan = buildTypedActionPlan(multiCity);
  assert.ok(multiCityPlan.steps.some(step =>
    step.action === "assertDisabled" && step.target === "Flight 2 Destination",
  ));

  const adultMinimum = TestCaseSchema.parse({
    id: "AIT-10-TC-005",
    title: "Enforce minimum one adult",
    type: "boundary",
    priority: "high",
    objective: "Verify one adult remains selected.",
    expectedOutcome: "Adults cannot be reduced below 1.",
    steps: ["Verify the summary shows 1 guests in Economy cabin"],
  });
  const adultPlan = buildTypedActionPlan(adultMinimum);
  assert.ok(adultPlan.steps.some(step =>
    step.action === "assertDisabled" && step.target === "Decrease Adults",
  ));
});
