import { useAuth } from "@/hooks/useAuth";
import { Navigate, useLocation } from "react-router";
import DashboardSkeleton from "@/components/shared/skeletons/DashboardSkeleton";
import { isCustomerRole } from "@/types/user.type";

interface ProtectedRouteProps {
  children: React.ReactNode;
  requiredRole?: string | string[]; // ✅ Single role or array of roles
}

export default function ProtectedRoute({
  children,
  requiredRole,
}: ProtectedRouteProps) {
  const { isAuthenticated, user, isLoading } = useAuth();
  const location = useLocation();

  // Show loading skeleton while checking authentication
  if (isLoading) {
    return <DashboardSkeleton />;
  }

  // If not authenticated, redirect to login
  if (!isAuthenticated) {
    return (
      <Navigate
        to='/login'
        state={{
          from: location,
          message: "Please login to access this page",
        }}
        replace
      />
    );
  }

  // If user data is not available yet, show loading
  if (!user) {
    return <DashboardSkeleton />;
  }

  // Check role-based access
  if (requiredRole) {
    const allowedRoles = Array.isArray(requiredRole)
      ? requiredRole
      : [requiredRole];
    const hasAccess = allowedRoles.some((r) =>
      r === "customer" ? isCustomerRole(user.role) : r === user.role
    );

    if (!hasAccess) {
      console.log(
        `Access denied: User role ${user.role} not in allowed roles:`,
        allowedRoles
      );

      // Redirect to appropriate dashboard based on user's actual role
      switch (user.role) {
        case "customer":
        case "sender":
        case "receiver":
          return <Navigate to='/customer/dashboard' replace />;
        case "delivery_personnel":
          return <Navigate to='/delivery-personnel/dashboard' replace />;
        case "admin":
        case "super_admin":
        case "branch_manager":
          return <Navigate to='/admin/dashboard' replace />;
        default:
          return <Navigate to='/' replace />;
      }
    }
  }

  return <>{children}</>;
}
