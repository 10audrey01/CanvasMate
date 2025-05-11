import "./globals.css";
import "react-toastify/dist/ReactToastify.css";
import NavBarWrapper from "@/components/ui/header/NavBarWrapper";
import { AuthContextProvider } from "@/contexts/AuthContext";
import { TodoListsProvider } from "@/contexts/TodoListContext";
import { DragProvider } from "@/contexts/DragContext";
import { ThemeProvider } from "@/contexts/ThemeContext";
import { ToastContainer } from "react-toastify";

export const metadata = {
  title: "CanvasMate",
  description: "Developed by Nimble Narwhals",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <AuthContextProvider>
          <TodoListsProvider>
            <DragProvider>
              <ThemeProvider>
                <main
                  className="min-h-screen flex flex-col"
                  style={{
                    background: "var(--background-gradient)",
                  }}
                >
                  <NavBarWrapper>{children}</NavBarWrapper>
                </main>
                <ToastContainer
                  position="top-right"
                  autoClose={3000}
                  hideProgressBar={false}
                  newestOnTop={false}
                  closeOnClick
                  pauseOnHover
                  draggable
                />
              </ThemeProvider>
            </DragProvider>
          </TodoListsProvider>
        </AuthContextProvider>
      </body>
    </html>
  );
}
