// @vitest-environment jsdom

import {
  act,
  cleanup,
  fireEvent,
  render,
  renderHook,
  screen,
  waitFor,
} from "@testing-library/react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import { fieldArray, useForm } from "../src/index.js";
import type { FormErrors, SubmitResult } from "../src/index.js";
import {
  bindTextField as bindNativeText,
  bindToggleField as bindNativeToggle,
} from "../src/native.js";
import { bindTextField } from "../src/web.js";

afterEach(cleanup);

function deferred<Value>() {
  let resolve!: (value: Value) => void;
  const promise = new Promise<Value>((done) => {
    resolve = done;
  });
  return { promise, resolve };
}

describe("form state", () => {
  it("validates on blur and tracks touched, dirty and restored values", async () => {
    const { result } = renderHook(() =>
      useForm({
        initialValues: { email: "", weekly: false },
        validate: ({ email }) =>
          email ? {} : { fields: { email: "Required" } },
      }),
    );
    await act(async () => {
      await result.current.validate();
    });
    expect(result.current.field("email").error).toBeUndefined();
    await act(async () => {
      result.current.field("email").blur();
    });
    expect(result.current.field("email")).toMatchObject({
      error: "Required",
      touched: true,
      dirty: false,
    });
    await act(async () => {
      result.current.field("email").setValue("reports@example.test");
    });
    expect(result.current.field("email")).toMatchObject({
      error: undefined,
      touched: true,
      dirty: true,
    });
    expect(result.current.isDirty).toBe(true);
    await act(async () => {
      result.current.field("email").setValue("");
    });
    expect(result.current.isDirty).toBe(false);
  });

  it("keeps submit-mode errors hidden until a submit attempt", async () => {
    const validate = vi.fn(({ name }: { name: string }) =>
      name.length >= 3 ? {} : { fields: { name: "Too short" } },
    );
    const { result } = renderHook(() =>
      useForm({ initialValues: { name: "" }, validate, mode: "submit" }),
    );
    await act(async () => {
      result.current.field("name").setValue("a", { touch: true });
    });
    expect(validate).not.toHaveBeenCalled();
    expect(result.current.field("name").error).toBeUndefined();
    await act(async () => {
      expect(await result.current.submit(vi.fn())).toBe("invalid");
    });
    expect(result.current.field("name").error).toBe("Too short");
    await act(async () => {
      result.current.field("name").setValue("abc");
    });
    expect(result.current.field("name").error).toBeUndefined();
  });

  it("aborts older validation and ignores its late result", async () => {
    type Result = FormErrors<{ email: string }>;
    const slow = deferred<Result>();
    const fast = deferred<Result>();
    const signals: AbortSignal[] = [];
    const { result } = renderHook(() =>
      useForm({
        initialValues: { email: "" },
        mode: "change",
        validate: ({ email }, { signal }) => {
          signals.push(signal);
          return email === "old" ? slow.promise : fast.promise;
        },
      }),
    );
    act(() => {
      result.current.field("email").setValue("old", { touch: true });
    });
    expect(result.current.isValidating).toBe(true);
    act(() => {
      result.current.field("email").setValue("new");
    });
    expect(signals[0]?.aborted).toBe(true);
    await act(async () => {
      fast.resolve({});
    });
    await act(async () => {
      slow.resolve({ fields: { email: "Old error" } });
    });
    expect(result.current.field("email").error).toBeUndefined();
    expect(result.current.isValidating).toBe(false);
  });

  it("focuses the first registered invalid field and skips saving", async () => {
    const emailFocus = vi.fn();
    const nameFocus = vi.fn();
    const save = vi.fn();
    const { result } = renderHook(() =>
      useForm({
        initialValues: { name: "", email: "" },
        validate: () => ({
          fields: { name: "Name is required", email: "Email is required" },
        }),
      }),
    );
    result.current.field("email").setFocusTarget({ focus: emailFocus });
    result.current.field("name").setFocusTarget({ focus: nameFocus });
    await act(async () => {
      expect(await result.current.submit(save)).toBe("invalid");
    });
    expect(emailFocus).toHaveBeenCalledTimes(1);
    expect(nameFocus).not.toHaveBeenCalled();
    expect(save).not.toHaveBeenCalled();
    expect(result.current.submitCount).toBe(1);
  });

  it("blocks duplicate saves and ignores submit results when values change", async () => {
    const pending = deferred<void>();
    const save = vi.fn(() => pending.promise);
    const { result } = renderHook(() =>
      useForm({ initialValues: { email: "original@example.test" } }),
    );
    let first!: Promise<SubmitResult>;
    await act(async () => {
      first = result.current.submit(save);
    });
    expect(result.current.isSubmitting).toBe(true);
    expect(await result.current.submit(save)).toBe("busy");
    act(() => {
      result.current.field("email").setValue("new@example.test");
    });
    await act(async () => {
      pending.resolve();
      expect(await first).toBe("cancelled");
    });
    expect(save).toHaveBeenCalledTimes(1);
    expect(save.mock.calls[0]).toEqual([
      { email: "original@example.test" },
      expect.anything(),
    ]);
    expect(result.current.values.email).toBe("new@example.test");
    expect(result.current.status).toBe("idle");
  });

  it("validates the latest edit while a save is pending", async () => {
    const pending = deferred<void>();
    const { result } = renderHook(() =>
      useForm({
        initialValues: { email: "valid@example.test" },
        validate: ({ email }) =>
          email ? {} : { fields: { email: "Required" } },
      }),
    );
    let first!: Promise<SubmitResult>;
    await act(async () => {
      first = result.current.submit(() => pending.promise);
    });
    await act(async () => {
      result.current.field("email").setValue("");
    });
    expect(result.current.field("email").error).toBe("Required");
    await act(async () => {
      pending.resolve();
      expect(await first).toBe("cancelled");
    });
    expect(result.current.field("email").error).toBe("Required");
  });

  it("validates edits that interrupt submit validation without saving stale values", async () => {
    const pending = deferred<FormErrors<{ email: string }>>();
    const save = vi.fn();
    const { result } = renderHook(() =>
      useForm({
        initialValues: { email: "original@example.test" },
        validate: ({ email }) =>
          email ? pending.promise : { fields: { email: "Required" } },
      }),
    );
    let first!: Promise<SubmitResult>;
    act(() => {
      first = result.current.submit(save);
    });
    await act(async () => {
      result.current.field("email").setValue("");
    });
    expect(result.current.field("email").error).toBe("Required");
    await act(async () => {
      pending.resolve({});
      expect(await first).toBe("cancelled");
    });
    expect(save).not.toHaveBeenCalled();
    expect(result.current.field("email").error).toBe("Required");
  });

  it("aborts a pending save and resets the baseline, errors and counters", async () => {
    const pending = deferred<void>();
    const signals: AbortSignal[] = [];
    const { result } = renderHook(() =>
      useForm({ initialValues: { email: "" } }),
    );
    act(() => {
      result.current
        .field("email")
        .setValue("original@example.test", { touch: true });
    });
    let first!: Promise<SubmitResult>;
    await act(async () => {
      first = result.current.submit((_, { signal }) => {
        signals.push(signal);
        return pending.promise;
      });
    });
    act(() => {
      result.current.reset({ email: "baseline@example.test" });
    });
    expect(signals[0]?.aborted).toBe(true);
    await act(async () => {
      pending.resolve();
      expect(await first).toBe("cancelled");
    });
    expect(result.current.field("email")).toMatchObject({
      value: "baseline@example.test",
      dirty: false,
      touched: false,
    });
    expect(result.current).toMatchObject({
      status: "idle",
      errors: {},
      submitCount: 0,
    });
    act(() => {
      result.current.field("email").setValue("changed@example.test");
      result.current.reset();
    });
    expect(result.current.values.email).toBe("baseline@example.test");
  });

  it("handles returned field failures and rejected saves, then permits retry", async () => {
    const { result } = renderHook(() =>
      useForm({ initialValues: { email: "reports@example.test" } }),
    );
    await act(async () => {
      expect(
        await result.current.submit(() => ({
          fields: { email: "Unavailable" },
        })),
      ).toBe("invalid");
    });
    expect(result.current.field("email").error).toBe("Unavailable");
    await act(async () => {
      result.current.field("email").blur();
    });
    expect(result.current.field("email").error).toBe("Unavailable");
    await act(async () => {
      expect(
        await result.current.submit(() =>
          Promise.reject(new Error("Service failure")),
        ),
      ).toBe("failed");
    });
    expect(result.current.errors.form).toBe("Saving failed. Try again.");
    await act(async () => {
      expect(await result.current.submit(() => {})).toBe("success");
    });
    expect(result.current).toMatchObject({ status: "success", errors: {} });
  });

  it("keeps collection keys and applies consecutive array updates to current values", () => {
    const first = { id: "a", email: "first@example.test" };
    const { result } = renderHook(() =>
      useForm({ initialValues: { recipients: [first] } }),
    );
    const list = () =>
      fieldArray(result.current.field("recipients"), ({ id }) => id);
    const actions = list();
    act(() => {
      actions.append({ id: "b", email: "second@example.test" });
      actions.append({ id: "c", email: "third@example.test" });
      actions.move(2, 0);
      actions.replace(0, { id: "c", email: "updated@example.test" });
      actions.remove(2);
      actions.remove(-1);
      actions.move(0, 0);
    });
    expect(list().rows).toEqual([
      { key: "c", value: { id: "c", email: "updated@example.test" } },
      { key: "a", value: first },
    ]);
    expect(result.current.isDirty).toBe(true);
    act(() => {
      list().remove(0);
    });
    expect(result.current.isDirty).toBe(false);
  });
});

function EmailForm() {
  const form = useForm({
    initialValues: { email: "" },
    validate: ({ email }) =>
      email ? {} : { fields: { email: "Email is required" } },
  });
  const email = form.field("email");
  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        void form.submit(() => {});
      }}
    >
      <label htmlFor="email">Email</label>
      <input
        {...bindTextField(email, {
          id: "email",
          hintId: "hint",
          errorId: "email-error",
        })}
      />
      <p id="hint">Use a work address.</p>
      {email.error && <p id="email-error">{email.error}</p>}
      <button type="submit">Save</button>
    </form>
  );
}

describe("platform bindings", () => {
  it("associates errors and focuses the browser input on invalid submit", async () => {
    render(<EmailForm />);
    fireEvent.click(screen.getByRole("button", { name: "Save" }));
    const email = screen.getByRole("textbox", { name: "Email" });
    await screen.findByText("Email is required");
    expect(document.activeElement).toBe(email);
    expect(email.getAttribute("aria-invalid")).toBe("true");
    expect(email.getAttribute("aria-describedby")).toBe("hint email-error");
    fireEvent.change(email, { target: { value: "reports@example.test" } });
    await waitFor(() =>
      expect(screen.queryByText("Email is required")).toBeNull(),
    );
    expect(email.getAttribute("aria-describedby")).toBe("hint");
  });

  it("binds native text, accessibility hints and touched toggles", async () => {
    const { result } = renderHook(() =>
      useForm({
        initialValues: { email: "", weekly: false },
        validate: ({ email }) =>
          email ? {} : { fields: { email: "Required" } },
      }),
    );
    await act(async () => {
      bindNativeText(result.current.field("email"), {
        label: "Email",
      }).onBlur();
    });
    const field = bindNativeText(result.current.field("email"), {
      label: "Email",
      hint: "Use a work email",
    });
    expect(field.accessibilityHint).toBe("Use a work email. Required");
    await act(async () => {
      field.onChangeText("reports@example.test");
    });
    act(() => {
      bindNativeToggle(result.current.field("weekly"), {
        label: "Weekly",
      }).onValueChange(true);
    });
    expect(result.current.field("weekly")).toMatchObject({
      value: true,
      touched: true,
      dirty: true,
    });
    expect(result.current.field("email").error).toBeUndefined();
  });

  it("server-renders the browser binding with stable initial values", () => {
    const markup = renderToStaticMarkup(<EmailForm />);
    expect(markup).toContain('name="email"');
    expect(markup).toContain('aria-describedby="hint"');
    expect(markup).toContain('value=""');
    expect(markup).not.toContain("aria-invalid");
  });
});
