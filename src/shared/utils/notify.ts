import { toast, type ToastOptions } from "react-toastify";

const defaultOptions: ToastOptions = {
  autoClose: 3000,
  hideProgressBar: false,
  closeOnClick: true,
  pauseOnHover: true,
  draggable: true,
};

export const notify = {
  success(message: string, options?: ToastOptions) {
    toast.success(message, {
      ...defaultOptions,
      ...options,
    });
  },

  error(message: string, options?: ToastOptions) {
    toast.error(message, {
      ...defaultOptions,
      autoClose: 5000,
      ...options,
    });
  },

  warning(message: string, options?: ToastOptions) {
    toast.warning(message, {
      ...defaultOptions,
      ...options,
    });
  },

  info(message: string, options?: ToastOptions) {
    toast.info(message, {
      ...defaultOptions,
      ...options,
    });
  },
};
