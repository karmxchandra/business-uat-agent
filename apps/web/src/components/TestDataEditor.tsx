"use client";

import { useMemo, useState } from "react";

type TestDataEditorProps = {
  testData: Array<{ name: string; value: string | number | boolean }>;
  disabled: boolean;
  onSave: (values: Record<string, string>) => Promise<void>;
};

export default function TestDataEditor({
  testData,
  disabled,
  onSave,
}: TestDataEditorProps) {
  const defaultValues = useMemo(
    () => Object.fromEntries(testData.map(item => [item.name, String(item.value)])),
    [testData],
  );
  const [values, setValues] = useState(defaultValues);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const isDirty = JSON.stringify(values) !== JSON.stringify(defaultValues);

  async function save() {
    setSaving(true);
    setError("");
    try {
      await onSave(values);
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : String(saveError));
    } finally {
      setSaving(false);
    }
  }

  return (
    <section aria-label="Default test data" className="space-y-3 rounded-xl border border-slate-200 bg-white p-4">
      <div>
        <h3 className="text-sm font-bold text-slate-900">Default test data</h3>
        <p className="mt-1 text-xs text-slate-500">
          Edit the approved values. Matching test steps update when you save.
        </p>
      </div>

      {Object.keys(values).length > 0 ? (
        <div className="grid gap-3 sm:grid-cols-2">
          {Object.entries(values).map(([name, value]) => (
            <label key={name} className="block text-xs font-medium text-slate-600">
              {name}
              <input
                aria-label={`Test data ${name}`}
                value={value}
                disabled={disabled || saving}
                onChange={event => setValues(current => ({ ...current, [name]: event.target.value }))}
                className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
              />
            </label>
          ))}
        </div>
      ) : (
        <p className="text-sm text-slate-500">This test case has no default test-data fields to edit.</p>
      )}

      <button
        type="button"
        disabled={disabled || saving || !isDirty}
        onClick={() => void save()}
        className="rounded-lg bg-blue-700 px-3 py-2 text-xs font-semibold text-white hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {saving ? "Updating…" : "Update default data"}
      </button>

      {error && <p role="alert" className="rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-800">{error}</p>}
    </section>
  );
}
