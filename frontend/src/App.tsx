import { Route, Routes, useLocation } from "react-router-dom";
import Header from "./components/Header";
import Sidebar from "./components/Sidebar";
import Dashboard from "./pages/Dashboard";
import ChatPage from "./pages/Chat";
import ImageStudio from "./pages/ImageStudio";
import VideoStudio from "./pages/VideoStudio";
import ModelsPage from "./pages/Models";
import JobsPage from "./pages/Jobs";
import ApiPage from "./pages/Api";

const titles: Record<string, string> = {
  "/": "Dashboard",
  "/chat": "AI Chat",
  "/images": "Image Studio",
  "/videos": "Video Studio",
  "/models": "Model Management",
  "/jobs": "Job Management",
  "/api": "API Management",
};

export default function App() {
  const location = useLocation();
  return (
    <div className="app-shell">
      <Sidebar />
      <main className="main-area">
        <Header title={titles[location.pathname] ?? "Inference Gateway"} />
        <div className="page-content">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/chat" element={<ChatPage />} />
            <Route path="/images" element={<ImageStudio />} />
            <Route path="/videos" element={<VideoStudio />} />
            <Route path="/models" element={<ModelsPage />} />
            <Route path="/jobs" element={<JobsPage />} />
            <Route path="/api" element={<ApiPage />} />
          </Routes>
        </div>
      </main>
    </div>
  );
}
