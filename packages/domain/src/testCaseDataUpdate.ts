import type { TestCase } from "../schemas/test-plan.schema.js";

type TestCaseData = Pick<TestCase, "test_data" | "steps">;
type SubmittedTestData = Record<string, string>;

export class TestCaseDataUpdateError extends Error {
  readonly statusCode = 400;
}

export function updateTestCaseDataAndSteps(
  testCase: TestCaseData,
  submittedData: SubmittedTestData,
): TestCaseData {
  const testData = testCase.test_data ?? [];
  const names = new Set<string>();
  for (const item of testData) {
    if (names.has(item.name)) {
      throw new TestCaseDataUpdateError(`Test data contains a duplicate field: ${item.name}`);
    }
    names.add(item.name);
  }

  const unknownNames = Object.keys(submittedData).filter(name => !names.has(name));
  if (unknownNames.length > 0) {
    throw new TestCaseDataUpdateError(`Unknown test-data field: ${unknownNames.join(", ")}`);
  }
  const missingNames = testData.filter(item => !Object.hasOwn(submittedData, item.name)).map(item => item.name);
  if (missingNames.length > 0) {
    throw new TestCaseDataUpdateError(`Missing test-data field: ${missingNames.join(", ")}`);
  }

  const updatedTestData = testData.map(item => ({
    ...item,
    value: parseValue(item.name, item.value, submittedData[item.name]),
  }));
  const replacements = createReplacementMap(testData, updatedTestData, testCase.steps);

  return {
    test_data: updatedTestData,
    steps: testCase.steps.map(step => replaceStepValues(step, replacements)),
  };
}

function parseValue(
  name: string,
  currentValue: string | number | boolean,
  submittedValue: string,
): string | number | boolean {
  if (typeof currentValue === "number") {
    const value = Number(submittedValue);
    if (!submittedValue.trim() || !Number.isFinite(value)) {
      throw new TestCaseDataUpdateError(`Test-data field '${name}' must be a number.`);
    }
    return value;
  }
  if (typeof currentValue === "boolean") {
    if (submittedValue.toLowerCase() !== "true" && submittedValue.toLowerCase() !== "false") {
      throw new TestCaseDataUpdateError(`Test-data field '${name}' must be true or false.`);
    }
    return submittedValue.toLowerCase() === "true";
  }
  return submittedValue;
}

function createReplacementMap(
  original: NonNullable<TestCase["test_data"]>,
  updated: NonNullable<TestCase["test_data"]>,
  steps: string[],
): Map<string, string> {
  const groups = new Map<string, { oldValue: string; newValue: string; fields: string[] }>();
  for (let index = 0; index < original.length; index += 1) {
    const oldValue = String(original[index].value);
    if (!oldValue) continue;

    const newValue = String(updated[index].value);
    if (!newValue && steps.some(step => containsStepValue(step, oldValue))) {
      throw new TestCaseDataUpdateError(
        `Test-data field '${original[index].name}' cannot be empty because its current value appears in a test step.`,
      );
    }
    const normalizedOldValue = oldValue.toLocaleLowerCase();
    const group = groups.get(normalizedOldValue);
    if (group && group.newValue !== newValue) {
      throw new TestCaseDataUpdateError(
        `Fields ${group.fields.join(", ")} and ${original[index].name} share the same current value. ` +
        "Update them to the same value so matching test steps can be changed unambiguously.",
      );
    }
    if (group) {
      group.fields.push(original[index].name);
    } else {
      groups.set(normalizedOldValue, {
        oldValue,
        newValue,
        fields: [original[index].name],
      });
    }
  }

  return new Map(
    [...groups.values()]
      .filter(group => group.oldValue !== group.newValue)
      .map(group => [group.oldValue.toLocaleLowerCase(), group.newValue]),
  );
}

function containsStepValue(step: string, value: string): boolean {
  const pattern = new RegExp(
    `(^|[^\\p{L}\\p{N}_])${escapeRegExp(value)}(?=$|[^\\p{L}\\p{N}_])`,
    "iu",
  );
  return pattern.test(step);
}

function replaceStepValues(step: string, replacements: Map<string, string>): string {
  if (replacements.size === 0) return step;

  const alternatives = [...replacements.keys()]
    .sort((left, right) => right.length - left.length)
    .map(escapeRegExp)
    .join("|");
  const pattern = new RegExp(
    `(^|[^\\p{L}\\p{N}_])(${alternatives})(?=$|[^\\p{L}\\p{N}_])`,
    "giu",
  );
  const matches = [...step.matchAll(pattern)];
  let offset = 0;
  let result = "";

  for (const match of matches) {
    const boundary = match[1] ?? "";
    const matchedValue = match[2];
    const valueStart = match.index + boundary.length;
    const beforeValue = step.slice(0, valueStart);
    const isFlightOrSegmentNumber = /^\d+(?:\.\d+)?$/.test(matchedValue)
      && /\b(?:flight|segment|leg)\s*$/i.test(beforeValue);
    result += step.slice(offset, valueStart);
    result += isFlightOrSegmentNumber
      ? matchedValue
      : replacements.get(matchedValue.toLocaleLowerCase()) ?? matchedValue;
    offset = valueStart + matchedValue.length;
  }

  return result + step.slice(offset);
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
