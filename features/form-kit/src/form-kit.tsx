"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import {
  type ComponentProps,
  createContext,
  type FormEvent,
  type ReactNode,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import {
  Controller,
  type FieldPath,
  type FieldValues,
  FormProvider,
  useForm,
} from "react-hook-form";
import { Button } from "@/components/ui/button";
import { firstInvalidField, formErrorMessage } from "./form-kit.errors";
import type { FormKitProps } from "./form-kit.types";

const PendingContext = createContext(false);

/** True while either validation or a caller's asynchronous submission is running. */
export function useFormKitPending() {
  return useContext(PendingContext);
}

function FormKitRoot<TInput extends FieldValues, TOutput extends FieldValues = TInput>({
  schema,
  defaultValues,
  children,
  onSubmit,
  isPending = false,
  resetOnSuccess = false,
  mapServerError,
  fallbackError = "Something went wrong. Please try again.",
  validationMode = "onSubmit",
  ...formProps
}: FormKitProps<TInput, TOutput>) {
  const form = useForm<TInput, unknown, TOutput>({
    resolver: zodResolver(schema),
    defaultValues,
    mode: validationMode,
    reValidateMode: "onChange",
    shouldFocusError: false,
  });
  const submitting = useRef(false);
  const [focusPath, setFocusPath] = useState<FieldPath<TInput> | null>(null);
  const { clearErrors, reset, setError, setFocus, formState } = form;
  const pending = isPending || formState.isSubmitting;
  const rootError = formErrorMessage(formState.errors);

  useEffect(() => {
    if (pending || focusPath === null) return;
    setFocus(focusPath);
    setFocusPath(null);
  }, [focusPath, pending, setFocus]);

  function applyError(error: unknown) {
    const mapped = mapServerError?.(error);
    let first: FieldPath<TInput> | null = null;
    for (const [name, message] of Object.entries(mapped?.fields ?? {})) {
      if (typeof message !== "string" || !message.trim()) continue;
      const path = name as FieldPath<TInput>;
      setError(path, { type: "server", message });
      first ??= path;
    }
    const message = mapped?.form?.trim();
    if (message || first === null) {
      setError("root.server", { type: "server", message: message || fallbackError });
    }
    setFocusPath(first);
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting.current || pending) return;
    submitting.current = true;
    clearErrors("root.server");
    setFocusPath(null);
    let succeeded = false;
    try {
      await form.handleSubmit(
        async (values) => {
          try {
            await onSubmit(values);
            succeeded = true;
          } catch (error) {
            applyError(error);
          }
        },
        (errors) => setFocusPath(firstInvalidField(errors) ?? null),
      )(event);
      if (succeeded && resetOnSuccess) reset();
    } catch {
      // A resolver or a consumer-provided error mapper can fail, too.
      setError("root.server", { type: "server", message: fallbackError });
    } finally {
      submitting.current = false;
    }
  }

  return (
    <FormProvider {...form}>
      <PendingContext.Provider value={pending}>
        <form
          {...formProps}
          noValidate
          aria-busy={pending || undefined}
          onSubmit={submit}
          onReset={(event) => {
            event.preventDefault();
            if (!pending && !submitting.current) {
              setFocusPath(null);
              reset();
            }
          }}
        >
          {rootError ? (
            <p role="alert" data-slot="form-kit-error" className="text-sm text-destructive">
              {rootError}
            </p>
          ) : null}
          {typeof children === "function" ? children(form) : children}
        </form>
      </PendingContext.Provider>
    </FormProvider>
  );
}

type SubmitProps = Omit<ComponentProps<typeof Button>, "type" | "children"> & {
  children?: ReactNode;
  pendingChildren?: ReactNode;
};

function FormKitSubmit({
  children = "Submit",
  pendingChildren = "Submitting…",
  disabled,
  ...props
}: SubmitProps) {
  const pending = useFormKitPending();
  return (
    <Button
      {...props}
      type="submit"
      disabled={disabled || pending}
      aria-busy={pending || undefined}
    >
      {pending ? pendingChildren : children}
    </Button>
  );
}

type ResetProps = Omit<ComponentProps<typeof Button>, "type">;

function FormKitReset({ children = "Reset", disabled, ...props }: ResetProps) {
  const pending = useFormKitPending();
  return (
    <Button variant="outline" {...props} type="reset" disabled={disabled || pending}>
      {children}
    </Button>
  );
}

function FormKitActions(props: ComponentProps<"div">) {
  return <div data-slot="form-kit-actions" {...props} />;
}

/** Field Kit and ordinary shadcn inputs are both valid children. */
export const FormKit = Object.assign(FormKitRoot, {
  Field: Controller,
  Actions: FormKitActions,
  Submit: FormKitSubmit,
  Reset: FormKitReset,
});
