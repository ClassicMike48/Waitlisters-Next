import { ComponentProps } from "react";
type InputProps = ComponentProps<"input"> & {
  id: string;
  label: string;
  inputName: string;
};
type DefaultAttributes = "name" | "aria-labelledby";
type TextInputProps = Omit<InputProps, DefaultAttributes>;

function TextInput({ id, label, inputName, ...rest }: TextInputProps) {
  const labelId = `${id}-label`;
  return (
    <>
      <label id={labelId} htmlFor={id}>
        {label}
      </label>
      <input
        type="string" //sensible default
        {...rest}
        //required fields / defaults
        id={id}
        name={inputName}
        aria-labelledby={labelId}
      ></input>
    </>
  );
}

export default TextInput;
