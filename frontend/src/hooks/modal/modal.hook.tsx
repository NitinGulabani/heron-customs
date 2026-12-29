import { useCallback, useState } from "react";

import { ModalState, ModalResult } from "./type";

const useModal = <T = any,>(): ModalResult<T> => {
  const [state, setState] = useState<ModalState<T>>({
    open: false,
    data: null,
  });

  const open = useCallback(<TData extends T = T>(data?: TData) => {
    setState({
      open: true,
      data: data ?? null,
    });
  }, []);

  const close = useCallback(() => {
    setState({
      open: false,
      data: null,
    });
  }, []);

  return {
    open,
    close,
    isOpen: state.open,
    data: state.data,
  };
};

export default useModal;
