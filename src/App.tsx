import React from "react";
import { MotionConfig } from "framer-motion";
import { createRouter, RouterProvider } from "@tanstack/react-router";
import { Route as rootRoute } from "./routes/__root";
import { indexRoute } from "./routes/index";
import { getStartedRoute } from "./routes/get-started";
import { searchRoute } from "./routes/search";
import { helpRoute } from "./routes/help";
import { customizeRoute } from "./routes/customize";

// Load global and modern styling
import "./styles/global.css";
import "./styles/fonts.css";

// Programmatically build route tree
const routeTree = rootRoute.addChildren([indexRoute, getStartedRoute, searchRoute, helpRoute, customizeRoute]);

// Initialize the router instance
const router = createRouter({
  routeTree,
  defaultPreload: "intent", // Preload search content on hover/intent
});

const App = () => {
  return (
    <MotionConfig reducedMotion="user">
      <RouterProvider router={router} />
    </MotionConfig>
  );
};

export default App;
