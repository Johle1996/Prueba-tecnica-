import { Injectable, PLATFORM_ID, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { isPlatformBrowser } from '@angular/common';
import { Observable, map } from 'rxjs';
import { environment } from '../core/environment';
import type { Cliente, ClienteLoginRequest, ClienteLoginResponse, AuthLoginApiResponse } from '../interfaces';

const STORAGE_TOKEN = 'token';
const STORAGE_CLIENTE = 'cliente';
const STORAGE_AUTH = 'isAuthenticated';

function mapApiResponseToCliente(res: AuthLoginApiResponse | Record<string, unknown>): Cliente {
  const r = res as Record<string, unknown>;
  const idRaw = r['clienteId'] ?? r['ClienteId'];
  const id = idRaw == null ? NaN : typeof idRaw === 'string' ? parseInt(idRaw, 10) : Number(idRaw);
  return {
    id: Number.isNaN(id) ? (r['id'] as number | undefined) ?? NaN : id,
    nombre: (r['nombre'] ?? r['Nombre'] ?? '') as string,
    apellidos: (r['apellidos'] ?? r['apellido'] ?? r['Apellido'] ?? '') as string,
    direccion: (r['direccion'] ?? r['Direccion'] ?? '') as string,
    email: (r['email'] ?? r['Email'] ?? r['Correo']) as string | undefined
  };
}

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private http = inject(HttpClient);
  private platformId = inject(PLATFORM_ID);
  private apiUrl = environment.apiUrl;
  private currentCliente: Cliente | null = null;

  constructor() {
    if (isPlatformBrowser(this.platformId)) {
      const saved = localStorage.getItem(STORAGE_CLIENTE);
      if (saved) {
        try {
          const parsed = JSON.parse(saved) as Record<string, unknown>;
          this.currentCliente = this.normalizeClienteFromStorage(parsed);
        } catch {
          this.currentCliente = null;
        }
      }
    }
  }

  private normalizeClienteFromStorage(parsed: Record<string, unknown>): Cliente | null {
    const id = parsed['id'] ?? parsed['clienteId'];
    if (id === undefined || id === null) return null;
    const numId = typeof id === 'string' ? parseInt(id, 10) : Number(id);
    if (Number.isNaN(numId)) return null;
    return {
      id: numId,
      nombre: (parsed['nombre'] as string) ?? '',
      apellidos: (parsed['apellidos'] ?? parsed['apellido']) as string ?? '',
      direccion: (parsed['direccion'] as string) ?? '',
      email: parsed['email'] as string | undefined
    };
  }

  login(email: string, password: string): Observable<ClienteLoginResponse> {
    const body: Record<string, string> = {
      email,
      password,
      correo: email,
      contraseña: password,
      Correo: email,
      Contraseña: password
    };
    return this.http
      .post<AuthLoginApiResponse | Record<string, unknown>>(`${this.apiUrl}/Auth/login`, body)
      .pipe(
        map((res) => {
          if (!res || typeof res !== 'object') {
            return { success: false, token: undefined, cliente: null as unknown as Cliente };
          }
          const r = res as Record<string, unknown>;
          const token = (r['token'] ?? r['Token'] ?? null) as string | null;
          const clientePayload = r['cliente'] ?? r['Cliente'] ?? r['data'] ?? r;
          const cliente = mapApiResponseToCliente(
            typeof clientePayload === 'object' && clientePayload !== null
              ? (clientePayload as Record<string, unknown>)
              : (r as unknown as AuthLoginApiResponse)
          );
          if (cliente.id == null || Number.isNaN(Number(cliente.id))) {
            return { success: false, token: undefined, cliente: null as unknown as Cliente };
          }
          this.setSession(token, cliente);
          return { success: true, token: token ?? undefined, cliente };
        })
      );
  }

  private setSession(token: string | null, cliente: Cliente): void {
    this.currentCliente = cliente;
    if (isPlatformBrowser(this.platformId)) {
      if (token) localStorage.setItem(STORAGE_TOKEN, token);
      localStorage.setItem(STORAGE_CLIENTE, JSON.stringify(cliente));
      localStorage.setItem(STORAGE_AUTH, 'true');
    }
  }

  logout(): void {
    this.currentCliente = null;
    if (isPlatformBrowser(this.platformId)) {
      localStorage.removeItem(STORAGE_TOKEN);
      localStorage.removeItem(STORAGE_CLIENTE);
      localStorage.removeItem(STORAGE_AUTH);
    }
  }

  getToken(): string | null {
    if (isPlatformBrowser(this.platformId)) {
      return localStorage.getItem(STORAGE_TOKEN);
    }
    return null;
  }

  private readClienteFromStorage(): Cliente | null {
    if (!isPlatformBrowser(this.platformId)) return null;
    const saved = localStorage.getItem(STORAGE_CLIENTE);
    if (!saved) return null;
    try {
      const parsed = JSON.parse(saved) as Record<string, unknown>;
      return this.normalizeClienteFromStorage(parsed);
    } catch {
      return null;
    }
  }

  getCurrentCliente(): Cliente | null {
    if (isPlatformBrowser(this.platformId)) {
      const cliente = this.readClienteFromStorage();
      this.currentCliente = cliente;
      return cliente;
    }
    return this.currentCliente;
  }

  isLoggedIn(): boolean {
    if (!isPlatformBrowser(this.platformId)) return false;
    const hasAuth = localStorage.getItem(STORAGE_AUTH) === 'true';
    const cliente = this.readClienteFromStorage();
    if (cliente) this.currentCliente = cliente;
    return hasAuth && !!cliente;
  }
}
