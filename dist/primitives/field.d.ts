import { Input as BaseInput } from "@ui-sdk/react/input";
import { Textarea as BaseTextarea } from "@ui-sdk/react/textarea";
import type { ComponentProps, ReactNode } from "react";
import { type IconName } from "../icons";
export interface FieldProps {
    label: ReactNode;
    help?: ReactNode;
    error?: ReactNode;
    disabled?: boolean | undefined;
    className?: string | undefined;
    children: ReactNode;
}
export declare function Field({ label, help, error, disabled, className, children }: FieldProps): ReactNode;
type InputBaseProps = ComponentProps<typeof BaseInput>;
export interface InputProps extends Omit<InputBaseProps, "className"> {
    icon?: IconName | undefined;
    end?: ReactNode;
    className?: string | undefined;
}
export declare function Input({ icon, end, className, ...rest }: InputProps): ReactNode;
type TextareaBaseProps = ComponentProps<typeof BaseTextarea>;
export declare function Textarea({ className, ...rest }: Omit<TextareaBaseProps, "className"> & {
    className?: string | undefined;
}): ReactNode;
export {};
