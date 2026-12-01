import { Provider } from "react-redux";
import { PersistGate } from "@/app/providers/PersistGate";
import { store, persistor } from "@/app/store/store";
import { ToastContainer } from "react-toastify";
import { useTranslation } from "react-i18next";

interface AppProvidersProps {
  children: React.ReactNode;
}

export function AppProviders({ children }: AppProvidersProps) {
  const { i18n } = useTranslation();
  const isArabic = i18n.language === "ar";

  return (
    <Provider store={store}>
      <PersistGate persistor={persistor}>
        {children}

        <ToastContainer
          rtl={isArabic}
          position={isArabic ? "top-right" : "top-left"}
          theme="colored"
          style={
            {
              "--toastify-color-success": "#2563eb",
            } as React.CSSProperties
          }
        />
      </PersistGate>
    </Provider>
  );
}
