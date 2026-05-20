export const pokemonsId = [1, 2, 3, 4, 5];

pokemonsId.push(+"6");

interface Pokemon {
  id: number;
  name: string;
  age?: number | undefined; // Propiedad opcional
}

export const bolbasaur: Pokemon = {
  id: 1,
  name: "Bulbasaur",
  age: undefined,
};

export const charmander: Pokemon = {
  id: 2,
  name: "Charmander",
  age: undefined,
};

export const pokemons: Pokemon[] = [];

pokemons.push(bolbasaur, charmander);
