// @vitest-environment jsdom
import { act, cleanup, renderHook } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { bindInput, bindSelect, useForm } from "../src/index.js";

afterEach(cleanup);

it("composes typed rules with cross-field errors and focuses the first invalid input", async () => {
  const save = vi.fn(),
    focus = vi.fn();
  const { result } = renderHook(() =>
    useForm({
      initialValues: { email: "", team: null as string | null },
      rules: {
        email: (value) => (value ? undefined : "Enter email"),
        team: (value) => (value ? undefined : "Pick a team"),
      },
      validate: (values) =>
        values.team
          ? {}
          : { fields: { email: "Fallback" }, form: "Incomplete" },
    }),
  );
  const email = bindInput(result.current.field("email"));
  email.ref({ focus });
  expect(email.validateOn).toBe("manual");
  await act(async () => {
    expect(await result.current.submit(save)).toBe("invalid");
  });
  expect(save).not.toHaveBeenCalled();
  expect(focus).toHaveBeenCalledOnce();
  expect(result.current.errors).toEqual({
    form: "Incomplete",
    fields: { email: "Enter email", team: "Pick a team" },
  });
  await act(async () => {
    email.onValueChange("test@example.com");
    bindSelect(result.current.field("team")).onValueChange("Design");
  });
  await act(async () => {
    expect(await result.current.submit(save)).toBe("success");
  });
  expect(save).toHaveBeenCalledOnce();
  act(() => result.current.reset());
  expect(result.current.values.team).toBeNull();
  expect(result.current.field("email").error).toBeUndefined();
});

it("shows errors in change mode and cancels async rules on edit and reset", async () => {
  const pending: { signal: AbortSignal; done: (message: string) => void }[] =
    [];
  const { result } = renderHook(() =>
    useForm({
      initialValues: { name: "" },
      mode: "change",
      rules: {
        name: (_value, _values, { signal }) =>
          new Promise<string>((done) => pending.push({ signal, done })),
      },
    }),
  );
  const change = bindInput(result.current.field("name")).onValueChange;
  act(() => change("old"));
  act(() => change("new"));
  expect(pending[0]?.signal.aborted).toBe(true);
  await act(async () => pending[1]?.done("Taken"));
  await act(async () => pending[0]?.done("Stale"));
  expect(result.current.field("name").error).toBe("Taken");
  act(() => change("last"));
  act(() => result.current.reset());
  expect(pending[2]?.signal.aborted).toBe(true);
  await act(async () => pending[2]?.done("Late"));
  expect(result.current.field("name").error).toBeUndefined();
  expect(result.current.isValidating).toBe(false);
});
