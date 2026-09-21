import { Route, Routes } from "react-router-dom";
import Layout from "./components/Layout";
import ApiDocsPage from "./pages/ApiDocsPage";
import SearchPage from "./pages/SearchPage";
import StatsPage from "./pages/StatsPage";

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<SearchPage />} />
        <Route path="stats" element={<StatsPage />} />
        <Route path="api-docs" element={<ApiDocsPage />} />
      </Route>
    </Routes>
  );
}
