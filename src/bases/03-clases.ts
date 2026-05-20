import axios from "axios";
import type { PokeAPIResponse } from "../interfaces/pokeapi-response.interface";

export class Pokemon {
  get imageUrl(): string {
    return `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${this.id}.png`;
  }

  constructor(
    public readonly id: number,
    public name: string,
  ) {}

  scream() {
    console.log(`${this.name.toUpperCase()}!!!`);
  }

  speak() {
    console.log(`${this.name}, ${this.name}`);
  }

  async getMoves() {
    const { data } = await axios.get<PokeAPIResponse>(
      "https://pokeapi.co/api/v2/pokemon/1",
    );
    return data.moves;
  }
}

export const bulbasaur = new Pokemon(1, "Bulbasaur");
export const charmander = new Pokemon(4, "Charmander");

console.log(bulbasaur.scream());
console.log(bulbasaur.speak());
console.log(charmander.scream());
console.log(charmander.speak());
console.log(await bulbasaur.getMoves());
