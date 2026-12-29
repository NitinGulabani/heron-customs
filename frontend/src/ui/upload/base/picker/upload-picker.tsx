"use client";

import { UploadPickerProps } from "./type";
import MultiplePicker from "./multiple-picker";
import SinglePicker from "./single-picker";

const UploadPicker = (props: UploadPickerProps) => {
  const { multiple = false } = props;

  return multiple ? <MultiplePicker {...props} /> : <SinglePicker {...props} />;
};

export default UploadPicker;
