import { useEffect, useState } from "react";
import { Navigate } from "react-router";

interface UserRole {
  user: any;
  role: string | null;
  permissions: string[];
}

interface ProtectedRouteProps {
  children: React.ReactNode;
  allowedRoles?: string[];
  redirectTo?: string;
}

export function ProtectedRoute({ 
  children, 
  allowedRoles = [],
  redirectTo = "/" 
}: ProtectedRouteProps) {
  const [userRole, setUserRole] = useState<UserRole | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchUserRole();
  }, []);

  const fetchUserRole = async () => {
    try {
      const response = await fetch("/api/auth/users/me");
      const data = await response.json();
      setUserRole(data);
      setLoading(false);
    } catch (error) {
      console.error("Error fetching user role:", error);
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen bg-gradient-to-br from-slate-50 to-blue-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-va-blue mx-auto mb-4"></div>
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  // Not authenticated
  if (!userRole?.user) {
    return <Navigate to="/auth/callback" replace />;
  }

  // Check if user has required role (only if roles are specified)
  if (allowedRoles.length > 0) {
    // If role is required but user has no role, redirect
    if (!userRole.role) {
      return <Navigate to={redirectTo} replace />;
    }
    // If user has role but it's not in allowed list, redirect
    if (!allowedRoles.includes(userRole.role)) {
      return <Navigate to={redirectTo} replace />;
    }
  }

  return <>{children}</>;
}
