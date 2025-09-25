import { createBrowserRouter, RouterProvider } from "react-router-dom";
import Home from "./pages/Home";
// import WebSocketChat from "./components/WebSocketChat";
import { chatLoader } from "./loaders/chatLoader";
import Login from "./pages/Login";
import Register from "./pages/Register";
import ChatPage from "./pages/ChatPage";
import { WebSocketProvider } from "./context/WebSocketContext";

const router = createBrowserRouter([
  { path: "/", element: <Home /> },
  { path: "/register", element: <Register /> },
  { path: "/login", element: <Login /> },
  {
    path: "/chat",
    element: (
      <WebSocketProvider>
        <ChatPage />
      </WebSocketProvider>
    ),
    loader: chatLoader,
  },
]);

export default function AppRouter() {
  return <RouterProvider router={router} />;
}
