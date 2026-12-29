import { InputErrorProps } from "./type";
const InputError: React.FC<InputErrorProps> = ({ error }) => {
  return (
    <>
      {error && (
        <div className="input-error">
          {typeof error == "string" ? error : error.message}
        </div>
      )}
    </>
  );
};

export default InputError;
