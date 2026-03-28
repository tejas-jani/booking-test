import { Routes, Route } from "react-router-dom";
import Layout from "./layout/Layout";
import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";
import GenerateLink from "./pages/GenerateLink";
import BookPage from "./pages/BookPage";
import NotFound from "./pages/NotFound";

export default function App() {
  return (
    <Layout>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/generate-link" element={<GenerateLink />} />
        <Route path="/book/:slug" element={<BookPage />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </Layout>
  );
}
