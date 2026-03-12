/**
 * Intercepts the global fetch to automatically inject the JWT token.
 * This ensures all generated Orval hooks magically work with authentication
 * without needing to modify the generated codebase.
 */
export function setupApiInterceptor() {
  const originalFetch = window.fetch;

  window.fetch = async (input: RequestInfo | URL, init?: RequestInit) => {
    const token = localStorage.getItem("kanban_token");
    
    if (token) {
      const headers = new Headers(init?.headers);
      headers.set("Authorization", `Bearer ${token}`);
      
      return originalFetch(input, {
        ...init,
        headers,
      });
    }

    return originalFetch(input, init);
  };
}
