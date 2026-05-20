# Sección 1 y 2 — Curso NestJS: Breve Intro a TypeScript + Conocimientos Generales

> Curso de NestJS por **Fernando Herrera** · Sección 1: Typescript Intro  
> Stack: TypeScript · Vite · Axios · PokeAPI

---

## Índice

1. [Configuración del proyecto](#1-configuración-del-proyecto)
2. [Tipos básicos](#2-tipos-básicos)
3. [Objetos e Interfaces](#3-objetos-e-interfaces)
4. [Clases](#4-clases)
5. [Inyección de Dependencias](#5-inyección-de-dependencias)
6. [Decoradores de Clase](#6-decoradores-de-clase)
7. [Decoradores de Método](#7-decoradores-de-método)
8. [Adapter Pattern + Interfaces de contrato](#8-adapter-pattern--interfaces-de-contrato)
9. [Interfaces complejas (PokeAPI)](#9-interfaces-complejas-pokeapi)
10. [Resumen de conceptos SOLID vistos](#10-resumen-de-conceptos-solid-vistos)

---

## 1. Configuración del proyecto

El proyecto usa **Vite** como bundler y **TypeScript** como lenguaje principal.

### `tsconfig.json` — opciones clave

```json
{
  "compilerOptions": {
    "experimentalDecorators": true,   // Habilita decoradores (necesario para NestJS)
    "target": "es2023",
    "module": "esnext",
    "lib": ["ES2023", "DOM"],
    "moduleResolution": "bundler",
    "noEmit": true,

    // Linting estricto
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "noFallthroughCasesInSwitch": true
  }
}
```

> `experimentalDecorators: true` es fundamental — NestJS lo requiere para `@Module()`, `@Controller()`, `@Injectable()`, etc.

### Dependencias

```bash
yarn add axios          # HTTP client
yarn add -D typescript vite
```

---

## 2. Tipos básicos

**Archivo:** `src/bases/01-types.ts`

TypeScript obliga a declarar el tipo de cada variable. El compilador detecta errores antes de ejecutar el código.

```typescript
export const name: string = "Matias";
export const age: number = 29;
export const isDeveloper: boolean = true;

export const templateString: string = `My name is ${name} and I am ${age} years old.`;
```

### Tipos primitivos en TypeScript

| Tipo        | Ejemplo                        | Notas                              |
|-------------|--------------------------------|------------------------------------|
| `string`    | `"hola"` / `'hola'` / `` `hola` `` | Template literals con `${}` |
| `number`    | `42` / `3.14`                  | No hay `int` vs `float`            |
| `boolean`   | `true` / `false`               | —                                  |
| `undefined` | `undefined`                    | Variable declarada pero sin valor  |
| `null`      | `null`                         | Ausencia intencional de valor      |
| `any`       | —                              | Desactiva el tipado — **evitar**   |

### Type Inference

TypeScript puede inferir el tipo sin que lo declares explícitamente:

```typescript
const name = "Matias";   // TypeScript infiere: string
const age  = 29;          // TypeScript infiere: number
```

---

## 3. Objetos e Interfaces

**Archivo:** `src/bases/02-objects.ts`

### Arrays tipados

```typescript
export const pokemonsId = [1, 2, 3, 4, 5];  // TypeScript infiere: number[]

pokemonsId.push(+"6");   // +"6" convierte string a number — válido
```

### Interfaces

Una `interface` define la **forma** de un objeto. Es solo para TypeScript — no genera código JavaScript.

```typescript
interface Pokemon {
  id: number;
  name: string;
  age?: number | undefined;   // Propiedad opcional con ?
}
```

### Propiedades opcionales (`?`)

El `?` marca que la propiedad puede no estar presente. Equivalente a `tipo | undefined`.

```typescript
interface Pokemon {
  age?: number;   // puede ser number o undefined
}

const bulbasaur: Pokemon = {
  id: 1,
  name: "Bulbasaur",
  // age no es obligatorio — no rompe el tipado
};
```

### Union Types (`|`)

Permiten que una variable sea de más de un tipo:

```typescript
age?: number | undefined
```

### Arrays de objetos tipados

```typescript
export const pokemons: Pokemon[] = [];

pokemons.push(bulbasaur, charmander);
```

---

## 4. Clases

**Archivo:** `src/bases/03-clases.ts`

TypeScript extiende las clases de JavaScript con tipado estricto, modificadores de acceso y getters/setters.

```typescript
import axios from "axios";
import type { PokeAPIResponse } from "../interfaces/pokeapi-response.interface";

export class Pokemon {

  // Getter — propiedad calculada de solo lectura
  get imageUrl(): string {
    return `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${this.id}.png`;
  }

  // Constructor con modificadores de acceso
  constructor(
    public readonly id: number,   // readonly: no se puede modificar después
    public name: string,
  ) {}

  scream() {
    console.log(`${this.name.toUpperCase()}!!!`);
  }

  speak() {
    console.log(`${this.name}, ${this.name}`);
  }

  // Método async que llama a la API
  async getMoves() {
    const { data } = await axios.get<PokeAPIResponse>(
      "https://pokeapi.co/api/v2/pokemon/1",
    );
    return data.moves;
  }
}

export const bulbasaur  = new Pokemon(1, "Bulbasaur");
export const charmander = new Pokemon(4, "Charmander");
```

### Modificadores de acceso

| Modificador  | Accesible desde          | Shorthand en constructor |
|--------------|--------------------------|--------------------------|
| `public`     | Cualquier lugar          | `public name: string`    |
| `private`    | Solo la clase            | `private name: string`   |
| `protected`  | Clase + subclases        | `protected name: string` |
| `readonly`   | No modifica tras asignar | `readonly id: number`    |

### Tipado en genéricos (`axios.get<T>`)

```typescript
// Le decimos a axios qué forma tendrá la respuesta
const { data } = await axios.get<PokeAPIResponse>(url);
//                                 ^^^^^^^^^^^^^
//               data es del tipo PokeAPIResponse automáticamente
```

---

## 5. Inyección de Dependencias

**Archivo:** `src/bases/04-injection.ts`

Este es uno de los conceptos más importantes del curso — NestJS se basa **enteramente** en Inyección de Dependencias.

### El problema sin inyección

```typescript
// ❌ La clase está ACOPLADA a axios — no se puede cambiar sin tocar la clase
async getMoves() {
  const { data } = await axios.get(url);
  return data.moves;
}
```

Si mañana queremos usar `fetch` en lugar de `axios`, tenemos que modificar `Pokemon` directamente. Eso viola el **Principio Abierto/Cerrado** (Open/Closed).

### La solución: inyectar la dependencia

```typescript
export class Pokemon {
  constructor(
    public readonly id: number,
    public name: string,
    private readonly http: HttpAdapter,   // 👈 inyectamos el adaptador
  ) {}

  async getMoves(): Promise<Move[]> {
    const data = await this.http.get<PokeAPIResponse>(
      "https://pokeapi.co/api/v2/pokemon/4",
    );
    return data.moves;
  }
}

// Podemos usar axios O fetch sin tocar la clase Pokemon
const pokeApi      = new PokeApiAdapter();       // usa axios
const pokeApiFetch = new PokeApiFetchAdapter();  // usa fetch

export const charmander = new Pokemon(4, "Charmander", pokeApi);
```

### Principios SOLID aplicados

- **D — Dependency Inversion**: `Pokemon` depende de la abstracción `HttpAdapter`, no de una implementación concreta.
- **L — Liskov Substitution**: Cualquier clase que implemente `HttpAdapter` puede reemplazar a otra sin romper el código.
- **O — Open/Closed**: Podemos agregar nuevos adaptadores sin modificar `Pokemon`.

---

## 6. Decoradores de Clase

**Archivo:** `src/bases/05-decorators.ts`

Un decorador es una función que **modifica o reemplaza** una clase, método, propiedad o parámetro. NestJS los usa masivamente (`@Module`, `@Controller`, `@Get`, etc.).

### Ejemplo: decorador que reemplaza una clase

```typescript
class NewPokemon {
  constructor(
    public readonly id: number,
    public name: string,
  ) {}

  scream() { console.log(`NO QUIERO!!!`); }
  speak()  { console.log(`NO QUIERO HABLAR...`); }
}

// El decorador recibe la clase target y retorna la clase de reemplazo
const MyDecorator = () => {
  return (target: Function) => {
    return NewPokemon;  // 👈 reemplaza Pokemon por NewPokemon
  };
};

@MyDecorator()
export class Pokemon {
  constructor(
    public readonly id: number,
    public name: string,
  ) {}

  scream() { console.log(`${this.name.toUpperCase()}!!!`); }
  speak()  { console.log(`${this.name}, ${this.name}`); }
}

// Aunque creamos un Pokemon, en realidad tenemos un NewPokemon
const charmander = new Pokemon(4, "Charmander");
charmander.scream(); // → "NO QUIERO!!!"
charmander.speak();  // → "NO QUIERO HABLAR..."
```

### Sintaxis de un decorador de clase

```typescript
const MiDecorador = (/* parámetros opcionales */) => {
  return (target: Function) => {
    // target = la clase decorada
    // se puede retornar una clase de reemplazo
  };
};

@MiDecorador()
class MiClase { ... }
```

> Para usar decoradores, `experimentalDecorators: true` debe estar en `tsconfig.json`.

---

## 7. Decoradores de Método

**Archivo:** `src/bases/06-decorators2.ts`

Los decoradores de método reciben tres argumentos: `target`, `memberName` y `propertyDescriptor`.

### Ejemplo: decorador `@Deprecated`

```typescript
const Deprecated = (deprecationReason: string) => {
  return (
    target: any,
    memberName: string,
    propertyDescriptor: PropertyDescriptor,
  ) => {
    return {
      get() {
        const wrapperFn = (...args: any[]) => {
          // Muestra warning en consola
          console.warn(
            `Method ${memberName} is deprecated with reason: ${deprecationReason}`,
          );
          // Llama al método original con sus argumentos
          propertyDescriptor.value.apply(this, args);
        };
        return wrapperFn;
      },
    };
  };
};

export class Pokemon {
  constructor(
    public readonly id: number,
    public name: string,
  ) {}

  scream() {
    console.log(`${this.name.toUpperCase()}!!!`);
  }

  @Deprecated("Most use speak2 method instead")   // 👈 decorador de método
  speak() {
    console.log(`${this.name}, ${this.name}`);
  }

  speak2() {
    console.log(`${this.name}, ${this.name}!!!!`);
  }
}

const charmander = new Pokemon(4, "Charmander");
charmander.speak();
// → [WARN] Method speak is deprecated with reason: Most use speak2 method instead
// → Charmander, Charmander
```

### Firma de un decorador de método

| Parámetro            | Tipo                  | Descripción                                      |
|----------------------|-----------------------|--------------------------------------------------|
| `target`             | `any`                 | El prototipo de la clase                         |
| `memberName`         | `string`              | El nombre del método decorado                    |
| `propertyDescriptor` | `PropertyDescriptor`  | Descripción del método (contiene `.value` con la función original) |

### `PropertyDescriptor.value.apply(this, args)`

Llama a la función original manteniendo el contexto (`this`) y pasando todos los argumentos. Es el mecanismo que permite que el wrapper envuelva al método sin romperlo.

---

## 8. Adapter Pattern + Interfaces de contrato

**Archivo:** `src/api/pokeApi.adapter.ts`

El Adapter Pattern permite intercambiar implementaciones concretas manteniendo la misma interfaz de contrato.

### La interfaz (contrato)

```typescript
export interface HttpAdapter {
  get<T>(url: string): Promise<T>;
}
```

Cualquier clase que implemente `HttpAdapter` puede usarse donde se espera un `HttpAdapter`.

### Implementación con Axios

```typescript
export class PokeApiAdapter implements HttpAdapter {
  private readonly axios = axios;

  async get<T>(url: string) {
    const { data } = await axios.get<T>(url);
    console.log("Esto se hizo con axios");
    return data;
  }

  async post(url: string, body: any)  { return; }
  async patch(url: string, body: any) { return; }
  async delete(url: string)           { return; }
}
```

### Implementación con Fetch (nativa del browser)

```typescript
export class PokeApiFetchAdapter implements HttpAdapter {
  async get<T>(url: string): Promise<T> {
    const response = await fetch(url);
    const data: T  = await response.json();
    console.log("Esto se hizo con fetch");
    return data;
  }
}
```

### Uso intercambiable

```typescript
const conAxios = new PokeApiAdapter();
const conFetch = new PokeApiFetchAdapter();

// Pokemon no sabe ni le importa cuál usar
const pikachu = new Pokemon(25, "Pikachu", conAxios);
const gengar  = new Pokemon(94, "Gengar",  conFetch);
```

> Este patrón es exactamente cómo NestJS inyecta servicios en controladores. El controlador no conoce la implementación, solo el contrato.

---

## 9. Interfaces complejas (PokeAPI)

**Archivo:** `src/interfaces/pokeapi-response.interface.ts`

Cuando consumimos una API externa, creamos interfaces que mapean la respuesta. Herramienta útil: [quicktype.io](https://quicktype.io/) — pega el JSON y genera las interfaces automáticamente.

```typescript
export interface PokeAPIResponse {
  abilities: Ability[];
  base_experience: number;
  id: number;
  moves: Move[];
  name: string;
  sprites: Sprites;
  types: Type[];
  // ... más campos
}

export interface Move {
  move: Species;
  version_group_details: VersionGroupDetail[];
}

export interface Species {
  name: string;
  url: string;
}
```

### `import type` — solo para tipos

```typescript
import type { PokeAPIResponse } from "../interfaces/pokeapi-response.interface";
```

`import type` le indica a TypeScript (y a Vite/bundlers) que esto es solo para el sistema de tipos — no genera código JavaScript en el bundle. Es una buena práctica para importar interfaces e types.

---

## 10. Resumen de conceptos SOLID vistos

| Principio | Sigla | Aplicado en                                      |
|-----------|-------|--------------------------------------------------|
| Single Responsibility | **S** | Cada clase hace una sola cosa (`Pokemon`, `PokeApiAdapter`) |
| Open/Closed           | **O** | Nuevos adapters sin tocar `Pokemon`              |
| Liskov Substitution   | **L** | `PokeApiFetchAdapter` reemplaza a `PokeApiAdapter` |
| Interface Segregation | **I** | `HttpAdapter` solo define `get` (lo mínimo necesario) |
| Dependency Inversion  | **D** | `Pokemon` depende de `HttpAdapter`, no de `axios` |

---

## Estructura del proyecto

```
typescript-intro/
├── src/
│   ├── bases/
│   │   ├── 01-types.ts           # Tipos primitivos, inferencia
│   │   ├── 02-objects.ts         # Interfaces, objetos, arrays tipados
│   │   ├── 03-clases.ts          # Clases, getters, constructores, async
│   │   ├── 04-injection.ts       # Inyección de dependencias, SOLID
│   │   ├── 05-decorators.ts      # Decoradores de clase
│   │   └── 06-decorators2.ts     # Decoradores de método
│   ├── api/
│   │   └── pokeApi.adapter.ts    # Adapter Pattern — axios y fetch
│   ├── interfaces/
│   │   └── pokeapi-response.interface.ts   # Tipos de la PokeAPI
│   └── main.ts                   # Entry point de Vite
├── package.json
├── tsconfig.json
└── index.html
```

---

## Cómo ejecutar

```bash
# Instalar dependencias
yarn install

# Servidor de desarrollo
yarn dev

# Build de producción
yarn build
```

---

## Conceptos clave para NestJS

Todo lo visto en esta sección es la **base directa** de NestJS:

| TypeScript visto       | Equivalente en NestJS              |
|------------------------|------------------------------------|
| `interface HttpAdapter`| Tokens de inyección / interfaces   |
| `@MyDecorator()`       | `@Module()`, `@Controller()`, `@Get()` |
| `@Deprecated`          | `@Injectable()`, `@Body()`, etc.   |
| Constructor injection  | `constructor(private srv: Service)`|
| Clases con `implements`| Servicios, repositorios, guards    |
