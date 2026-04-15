import { Test, TestingModule } from '@nestjs/testing';
import { PokemonsService } from './pokemons.service';
import { BadRequestException, NotFoundException } from '@nestjs/common';

describe('PokemonsService', () => {
  let service: PokemonsService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [PokemonsService],
    }).compile();

    service = module.get<PokemonsService>(PokemonsService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('should create a pokemon and cache it in memory', async () => {
    const createPokemonDto = { name: 'pikachu', type: 'electric' };
    const result = await service.create(createPokemonDto);

    expect(result).toEqual({
      hp: 0,
      // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
      id: expect.any(Number),
      name: 'pikachu',
      sprites: [],
      type: 'electric',
    });

    expect(service.pokemonCache.get(result.id)).toEqual(result);
  });

  it('should throw a BadRequestException if a pokemon with the same name already exists', async () => {
    const data = { name: 'pikachu', type: 'electric' };
    await service.create(data);
    await expect(service.create(data)).rejects.toThrow(BadRequestException);
  });

  it('should return pokemon if exists', async () => {
    const id = 4;
    const result = await service.findOne(id);

    expect(result).toEqual({
      id: 4,
      name: 'charmander',
      type: 'fire',
      hp: 39,
      sprites: [
        'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/4.png',
        'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/back/4.png',
      ],
    });
  });

  it('should return a pokemon from cache', async () => {
    const id = 1;
    await service.findOne(id);
    // this calls the real/original implementation of `Map.prototype.get()`
    const cacheSpy = jest.spyOn(service.pokemonCache, 'get');
    await service.findOne(id);
    expect(cacheSpy).toHaveBeenCalledTimes(1);
  });

  it('should check properties of the pokemon', async () => {
    const id = 4;
    const pokemon = await service.findOne(id);

    expect(pokemon).toHaveProperty('id');
    expect(pokemon).toHaveProperty('name');
    expect(pokemon).toHaveProperty('type');
    expect(pokemon).toEqual(
      expect.objectContaining({
        id,
        // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
        hp: expect.any(Number),
      }),
    );
  });

  it("should return 404 error if pokemon doesn't exist", async () => {
    const id = 400_000;
    await expect(service.findOne(id)).rejects.toThrow(NotFoundException);
    await expect(service.findOne(id)).rejects.toThrow(
      `Pokemon with id ${id} not found`,
    );
  });

  it('should get all pokemons and cache them in memory', async () => {
    // this calls the real/original implementation of `fetch()`
    const fetchSpy = jest.spyOn(global, 'fetch');

    const paginationDto = {
      limit: 10,
      page: 1,
    };

    const pokemons = await service.findAll(paginationDto);

    expect(fetchSpy).toHaveBeenCalledTimes(1 + paginationDto.limit); // 1 original request + 10 additional ones for each pokemon returned in the first request

    expect(pokemons).toBeInstanceOf(Array);
    expect(pokemons.length).toBe(10);
    expect(
      service.paginatedPokemonsCache.has(
        `${paginationDto.limit}-${paginationDto.page}`,
      ),
    ).toBeTruthy();
    expect(
      service.paginatedPokemonsCache.get(
        `${paginationDto.limit}-${paginationDto.page}`,
      ),
    ).toEqual(pokemons);
  });

  it('should return pokemons from cache', async () => {
    const paginationDto = {
      limit: 10,
      page: 1,
    };

    await service.findAll(paginationDto);

    // this calls the real/original implementation of `Map.prototype.get()`
    const cacheSpy = jest.spyOn(service.paginatedPokemonsCache, 'get');

    await service.findAll(paginationDto);

    expect(cacheSpy).toHaveBeenCalledTimes(1);
    expect(cacheSpy).toHaveBeenCalledWith(
      `${paginationDto.limit}-${paginationDto.page}`,
    );
  });

  it('should update a pokemon', async () => {
    const id = 1;
    const updatePokemonDto = { name: 'updated pokemon name' };

    const updatedPokemon = await service.update(id, updatePokemonDto);
    expect(updatedPokemon).toEqual({
      ...updatedPokemon,
      id: 1,
      type: 'grass',
      hp: 45,
      sprites: [
        'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/1.png',
        'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/back/1.png',
      ],
    });
  });

  it('should not update pokemon if not exists', async () => {
    const id = 1_000_000;
    const updatePokemonDto = { name: 'updated pokemon name' };

    await expect(service.update(id, updatePokemonDto)).rejects.toThrow(
      NotFoundException,
    );
    await expect(service.update(id, updatePokemonDto)).rejects.toThrow(
      `Pokemon with id ${id} not found`,
    );
  });

  // we only store things on cache, so this is only testing cache removal
  it('should remove a pokemon', async () => {
    const createPokemonDto = { name: 'pikachu', type: 'electric' };
    const pokemon = await service.create(createPokemonDto);

    await service.remove(pokemon.id);

    expect(service.pokemonCache.get(pokemon.id)).toBeUndefined();
  });
});
