import { useState, useEffect } from "react";

interface UserRole {
  user: any;
  role: string | null;
  permissions: string[];
  candidate: any;
}

export function useUserRole() {
  const [userRole, setUserRole] = useState<UserRole | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchUserRole();
  }, []);

  const fetchUserRole = async () => {
    try {
      const response = await fetch("/api/auth/users/me");
      
      if (!response.ok) {
        if (response.status === 401) {
          // Not authenticated - this is ok, just set no user
          setUserRole(null);
          setLoading(false);
          return;
        }
        throw new Error(`Failed to fetch user role: ${response.statusText}`);
      }

      const data = await response.json();
      setUserRole(data);
      setLoading(false);
    } catch (error: any) {
      console.error("Error fetching user role:", error);
      setError(error.message);
      setLoading(false);
    }
  };

  const refetch = () => {
    setLoading(true);
    setError(null);
    fetchUserRole();
  };

  return { userRole, loading, error, refetch };
}
