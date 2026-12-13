// @vitest-environment jsdom
import { act, cleanup, renderHook } from "@testing-library/react";
import { afterEach, it, expect, vi } from "vitest";
import { useForm, bindMultiSelect } from "../src/index.js";
afterEach(cleanup);
function useBooking() {
  return useForm({
    initialValues: {
      name: "",
      teams: [] as readonly string[],
      phone: "",
      sms: false,
    },
    steps: [
      { id: "one", label: "Name", fields: ["name"] },
      { id: "two", label: "Recipients", fields: ["teams", "sms"] },
      { id: "three", label: "Phone", fields: ["phone"], when: (v) => v.sms },
    ],
    visibleWhen: { phone: (v) => v.sms },
    mode: "submit",
    rules: {
      name: (v) => (v ? undefined : "Name required"),
      teams: (v) => (v.length ? undefined : "Choose teams"),
      phone: (v) => (v ? undefined : "Phone required"),
    },
  });
}
it("limits step validation, skips hidden fields and returns to the server error", async () => {
  const { result } = renderHook(useBooking);
  const focus = vi.fn();
  await act(async () => {
    expect(await result.current.nextStep()).toBe(false);
  });
  expect(result.current.summary.map((e) => e.name)).toEqual(["name"]);
  act(() => result.current.field("name").setValue("Jo"));
  await act(async () => {
    expect(await result.current.nextStep()).toBe(true);
  });
  expect(result.current.isLastStep).toBe(true);
  act(() =>
    bindMultiSelect(result.current.field("teams")).onValueChange(["ux"]),
  );
  act(() => result.current.field("sms").setValue(true));
  expect(result.current.stepCount).toBe(3);
  await act(async () => {
    await result.current.nextStep();
  });
  await act(async () => {
    expect(await result.current.submit(() => {})).toBe("invalid");
  });
  expect(result.current.summary[0]?.name).toBe("phone");
  act(() => result.current.previousStep());
  act(() => result.current.field("sms").setValue(false));
  expect(result.current.isVisible("phone")).toBe(false);
  expect(result.current.summary).toEqual([]);
  expect(result.current.values.teams).toEqual(["ux"]);
  result.current.field("name").setFocusTarget({ focus });
  await act(async () => {
    await result.current.submit(() => ({
      fields: { name: "Taken", phone: "Ignore" },
    }));
  });
  expect(result.current.stepIndex).toBe(0);
  expect(result.current.summary.map((e) => e.message)).toEqual(["Taken"]);
  expect(focus).toHaveBeenCalledOnce();
  act(() => result.current.summary[0]?.focus());
  expect(focus).toHaveBeenCalledTimes(2);
  act(() => result.current.reset());
  expect(result.current.values.name).toBe("");
});
it("ignores an obsolete step validation after an edit", async () => {
  let finish = () => {};
  const { result } = renderHook(() =>
    useForm({
      initialValues: { first: "no", last: "" },
      mode: "submit",
      steps: [
        { id: "a", label: "a", fields: ["first"] },
        { id: "b", label: "b", fields: ["last"] },
      ],
      rules: {
        first: () =>
          new Promise<void>((resolve) => {
            finish = resolve;
          }),
      },
    }),
  );
  await act(async () => {
    const pending = result.current.nextStep();
    result.current.field("first").setValue("new");
    finish();
    expect(await pending).toBe(false);
  });
  expect(result.current.stepIndex).toBe(0);
});
