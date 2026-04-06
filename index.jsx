import React from "react";
import ReactDOM from "react-dom/client";
import App from "./main.jsx"; // ✅ this should match your App file name

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
