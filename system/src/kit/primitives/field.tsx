import { Field as Base, FieldDescription, FieldError, FieldLabel } from "@ui-sdk/react/field";
import { Input as BaseInput, InputGroup } from "@ui-sdk/react/input";
import { Textarea as BaseTextarea } from "@ui-sdk/react/textarea";
import type { ComponentProps, ReactNode } from "react";
import { Icon, type IconName } from "../icons";
import "./field.css";

const cx = (...names: (string | false | undefined)[]): string => names.filter(Boolean).join(" ");

export interface FieldProps {
  label: ReactNode;
  help?: ReactNode;
  error?: ReactNode;
  disabled?: boolean;
  className?: string;
  children: ReactNode;
}

export function Field({ label, help, error, disabled, className, children }: FieldProps): ReactNode {
  const invalid = error !== undefined && error !== null && error !== false;
  return (
    <Base className={cx("k-field", className)} invalid={invalid} disabled={disabled}>
      <FieldLabel className="k-field-label">{label}</FieldLabel>
      {children}
      {invalid ? (
        <FieldError className="k-field-error" match>
          {error}
        </FieldError>
      ) : help ? (
        <FieldDescription className="k-field-help">{help}</FieldDescription>
      ) : null}
    </Base>
  );
}

type InputBaseProps = ComponentProps<typeof BaseInput>;

export interface InputProps extends Omit<InputBaseProps, "className"> {
  icon?: IconName;
  end?: ReactNode;
  className?: string;
}

export function Input({ icon, end, className, ...rest }: InputProps): ReactNode {
  if (!icon && !end) return <BaseInput className={cx("k-input", className)} {...rest} />;
  return (
    <InputGroup className={cx("k-input-group", className)} data-icon={icon ? "" : undefined} data-end={end ? "" : undefined}>
      {icon ? <Icon name={icon} size={14} className="k-input-icon" /> : null}
      <BaseInput className="k-input" {...rest} />
      {end ? <span className="k-input-end">{end}</span> : null}
    </InputGroup>
  );
}

type TextareaBaseProps = ComponentProps<typeof BaseTextarea>;

export function Textarea({ className, ...rest }: Omit<TextareaBaseProps, "className"> & { className?: string }): ReactNode {
  return <BaseTextarea className={cx("k-input k-textarea", className)} {...rest} />;
}
