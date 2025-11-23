import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import "./index.css";
import "./utils/firebaseDebug"; // Make debug utilities available in console

createRoot(document.getElementById("root")!).render(<App />);
