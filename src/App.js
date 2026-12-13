import React from "react";
import Display from "./Display";
import Control from "./Control";

function App() {
  // Detect mode from URL, default to control
  const params = new URLSearchParams(window.location.search);
  const mode = params.get("mode") || "control";

  return <div>{mode === "display" ? <Display /> : <Control />}</div>;
}

export default App;
