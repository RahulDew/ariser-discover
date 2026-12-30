import React from "react";
import { MotionConfig } from "framer-motion";
import { createRouter, RouterProvider } from "@tanstack/react-router";
import { Route as rootRoute } from "./routes/__root";
import { indexRoute } from "./routes/index";
import { getStartedRoute } from "./routes/get-started";
import { searchRoute } from "./routes/search";
import { helpRoute } from "./routes/help";
import { customizeRoute } from "./routes/customize";

import "./styles/global.css";
import "./styles/fonts.css";

const routeTree = rootRoute.addChildren([indexRoute, getStartedRoute, searchRoute, helpRoute, customizeRoute]);

const router = createRouter({
  routeTree,
  defaultPreload: "intent",
});

const App = () => {
  return (
    <MotionConfig reducedMotion="user">
      <RouterProvider router={router} />
    </MotionConfig>
  );
};

export default App;
