import React, { useState, useEffect } from "react";
import "./PokeCard.css";

export type Pokemon = {
    name: string;
    height: number;
    weight: number;
    sprites: {
        front_default: string | null;
    };
    types: Array<{
        type: { name: string };
    }>
};

interface PokeCardProps {
    pokemon: Pokemon;
}

export default function PokeCard({pokemon}: PokeCardProps) {

    const [favorito, setFavorito] = useState(false);

    useEffect(() => {
    const nomeFormatado = pokemon.name.charAt(0).toUpperCase() + pokemon.name.slice(1);
    
    console.log(`Pokémon ${nomeFormatado} carregado com sucesso!`);
  }, [pokemon.name]);

    const alternarFavorito = () => {
        setFavorito(!favorito);
    }

    return (
    <div className="pokecard">
      <div className="pokecard-header">
        <h3 className="pokecard-name">{pokemon.name}</h3>
        {favorito && <span>⭐</span>}
      </div>
      
      {pokemon.sprites.front_default && (
        <img
          src={pokemon.sprites.front_default}
          alt={pokemon.name}
          className="pokecard-image"
        />
      )}
      
      <div className="pokecard-info">
        <p><strong>Altura:</strong> {pokemon.height * 10} cm</p>
        <p><strong>Peso:</strong> {pokemon.weight / 10} kg</p>
        <p><strong>Tipos:</strong> {pokemon.types.map((t) => t.type.name).join(" / ")}</p>
      </div>

      <button onClick={alternarFavorito} className="pokecard-fav-btn">
        {favorito ? "Desmarcar Favorito" : "Marcar como Favorito"}
      </button>
    </div>
  );
}
