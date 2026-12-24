import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";

import App from "./App";
import { NurseProvider } from "./context/NurseContext";
import "./styles/global.css";

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <BrowserRouter>
      <NurseProvider>
        <App />
      </NurseProvider>
    </BrowserRouter>
  </React.StrictMode>
);
