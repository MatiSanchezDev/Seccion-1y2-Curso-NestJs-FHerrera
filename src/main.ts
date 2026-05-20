import { charmander } from "./bases/06-decorators2";
import "./style.css";
//import { name, age, templateString } from "./bases/01-types.ts";
//import { bolbasaur, pokemons } from "./bases/02-objects.ts";
//import { bulbasaur, charmander } from "./bases/03-clases.ts";
//import { charmander } from "./bases/04-injection.ts";
//import { charmander } from "./bases/05-decorators";

document.querySelector<HTMLDivElement>("#app")!.innerHTML = `
<section id="center">
  <h1>TypeScript - Curso Básico</h1>
  <h2>Clases</h2>
  <p>Charmander: ${charmander.name} - ${charmander.id}</p>
</section>
`;
