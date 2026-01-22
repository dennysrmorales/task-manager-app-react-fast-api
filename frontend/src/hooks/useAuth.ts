export interface UseAuthResult {
    token: string | null;
    isAuthenticated: boolean;
  }  


export function useAuth(): UseAuthResult {
    const token =
      typeof window !== "undefined"
        ? localStorage.getItem("token")
        : null;
  
    return {
      token,
      isAuthenticated: Boolean(token),
    };
  }