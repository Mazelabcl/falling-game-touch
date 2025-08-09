import { Suspense } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import FallingGame from "./components/FallingGame";
import "@fontsource/inter";
import "./index.css";

const queryClient = new QueryClient();

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <div style={{ width: '100vw', height: '100vh', position: 'relative', overflow: 'hidden' }}>
        <Suspense fallback={<div>Loading...</div>}>
          <FallingGame />
        </Suspense>
      </div>
    </QueryClientProvider>
  );
}

export default App;
