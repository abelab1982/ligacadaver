import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { visit } from "@/lib/measurement";

/**
 * Component that tracks page views on SPA navigation
 * Must be placed inside BrowserRouter
 */
export const GTMPageViewTracker = () => {
  const location = useLocation();

  useEffect(() => {
    // Wait until route metadata has been committed.
    const id = requestAnimationFrame(() => visit(location.pathname,location.search));
    return () => cancelAnimationFrame(id);
  }, [location.pathname, location.search]);

  return null;
};
