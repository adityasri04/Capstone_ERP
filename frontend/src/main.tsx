import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App.tsx";
import "./globals.css";
import { persistor, store } from "./app/store.ts";
import { Provider } from "react-redux";
import { Toaster } from "./components/ui/sonner.tsx";
import { QueryClientProvider } from "react-query";
import { PersistGate } from "redux-persist/integration/react";
import { queryClient } from "./lib/query.ts";
import { setupApiInterceptors, setupUnauthToast } from "./lib/api.ts";

// Set the document title
document.title = import.meta.env.VITE_APP_NAME || 'Default Title';

setupApiInterceptors(store);

setupUnauthToast();

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <QueryClientProvider client={queryClient}>
      <Provider store={store}>
        <PersistGate loading={null} persistor={persistor}>
          <App />
          <Toaster />
        </PersistGate>
      </Provider>
    </QueryClientProvider>
  </React.StrictMode>,
);
