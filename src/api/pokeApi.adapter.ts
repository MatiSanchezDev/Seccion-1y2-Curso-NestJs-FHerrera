import axios from "axios";

export interface HttpAdapter {
  get<T>(url: string): Promise<T>;
}

export class PokeApiFetchAdapter implements HttpAdapter {
  async get<T>(url: string): Promise<T> {
    const response = await fetch(url);
    const data: T = await response.json();
    console.log("Esto se hizo con fetch");
    return data;
  }
}

export class PokeApiAdapter implements HttpAdapter {
  private readonly axios = axios;

  async get<T>(url: string) {
    const { data } = await axios.get<T>(url);
    console.log("Esto se hizo con axios");
    return data;
  }

  async post(url: string, body: any) {
    return;
  }

  async patch(url: string, body: any) {
    return;
  }

  async delete(url: string) {
    return;
  }
}
