import { Navigate, useLocation } from "react-router-dom";
import Season2027 from "./Season2027";

export default function Index() {
  const { pathname, search, hash } = useLocation();
  // Keep shared table links from the 2026 home page working.
  if (pathname === "/" && new URLSearchParams(search).has("tabla")) {
    return <Navigate replace to={{ pathname: "/historico/2026", search, hash }} />;
  }
  return <Season2027 />;
}
