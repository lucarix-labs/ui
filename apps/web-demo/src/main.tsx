import { createRoot } from "react-dom/client";
import "@lucarix/ui/styles.css";
import "./playground.css";
import { Playground } from "./playground";

const root = document.getElementById("root");
if (!root) throw new Error("The playground root is missing.");
createRoot(root).render(
  <main>
    <Playground />
  </main>,
);
