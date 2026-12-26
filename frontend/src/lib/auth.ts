// Utilitario seguro para manejar autenticación
export const auth = {
  // Obtener token con fallback
  getToken(): string | null {
    try {
      return localStorage.getItem('accessToken');
    } catch {
      try {
        return sessionStorage.getItem('accessToken');
      } catch {
        return null;
      }
    }
  },

  // Obtener usuario con fallback
  getUser(): any | null {
    try {
      const user = localStorage.getItem('user');
      return user ? JSON.parse(user) : null;
    } catch {
      try {
        const user = sessionStorage.getItem('user');
        return user ? JSON.parse(user) : null;
      } catch {
        return null;
      }
    }
  },

  // Guardar tokens con fallback
  setTokens(accessToken: string, refreshToken: string, user: any): void {
    try {
      localStorage.setItem('accessToken', accessToken);
      localStorage.setItem('refreshToken', refreshToken);
      localStorage.setItem('user', JSON.stringify(user));
    } catch {
      try {
        sessionStorage.setItem('accessToken', accessToken);
        sessionStorage.setItem('refreshToken', refreshToken);
        sessionStorage.setItem('user', JSON.stringify(user));
      } catch {
        console.error('No se pudo guardar la sesión');
      }
    }
  },

  // Limpiar sesión
  clear(): void {
    try {
      localStorage.removeItem('accessToken');
      localStorage.removeItem('refreshToken');
      localStorage.removeItem('user');
    } catch {}
    try {
      sessionStorage.removeItem('accessToken');
      sessionStorage.removeItem('refreshToken');
      sessionStorage.removeItem('user');
    } catch {}
  },

  // Verificar si es admin
  isAdmin(): boolean {
    const user = this.getUser();
    return user?.role === 'ADMIN';
  },

  // Verificar si está autenticado
  isAuthenticated(): boolean {
    return !!this.getToken() && !!this.getUser();
  },
};