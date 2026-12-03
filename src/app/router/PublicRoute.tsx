import { Navigate } from "react-router-dom";
import type { ReactNode } from "react";

import { ROUTE_PATHS } from "@/app/router/routeConstants";
import { useAppSelector } from "@/app/store/hooks";

interface PublicRouteProps {
  children: ReactNode;
}

export function PublicRoute({ children }: PublicRouteProps) {
  const isAuthenticated = useAppSelector((state) => state.auth.isAuthenticated);
  const role = useAppSelector((state) => state.auth.user?.role);

  if (isAuthenticated) {
    return (
      <Navigate
        to={
          role === "super_admin" || role === "admin"
            ? ROUTE_PATHS.dashboard
            : ROUTE_PATHS.equipment
        }
        replace
      />
    );
  }

  return <>{children}</>;
}
