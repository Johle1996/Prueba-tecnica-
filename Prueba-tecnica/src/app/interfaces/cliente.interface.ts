export interface Cliente {
  id: number;
  nombre: string;
  apellidos: string;
  direccion: string;
  email?: string;
}

export interface ClienteLoginRequest {
  email: string;
  password: string;
}

export interface ClienteLoginResponse {
  token?: string;
  cliente: Cliente;
  success: boolean;
}

export interface AuthLoginApiResponse {
  token: string;
  clienteId: string | number;
  nombre: string;
  apellido: string;
  direccion: string;
  email: string;
}
