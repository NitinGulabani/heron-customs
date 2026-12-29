type ModalData<T = any> = T | null;

type ModalState<T = any> = {
  open: boolean;
  data: ModalData<T>;
};

type ModalResult<T = any> = {
  open: <TData extends T = T>(data?: TData) => void;
  close: () => void;
  isOpen: boolean;
  data: ModalData<T>;
};

export type { ModalData, ModalState, ModalResult };
