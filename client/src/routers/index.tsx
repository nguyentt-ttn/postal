import MainLayout from "@/components/layout/MainLayout";
import HomePage from "@/page/(website)/Home";
import NotFound from "@/page/(website)/NotFound";
import { createBrowserRouter } from "react-router-dom";

export const router = createBrowserRouter([
    {
        path: "/",
        element: <MainLayout />,
        errorElement: <NotFound />,
        children: [
            {
                index: true,
                element: <HomePage />,
            },
            {
                path: "*",
                element: <NotFound />,
            },
        ],
    },
]);
