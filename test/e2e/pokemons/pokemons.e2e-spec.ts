import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import request from 'supertest';
import { App } from 'supertest/types';
import { AppModule } from '../../../src/app.module';
import { Pokemon } from 'src/pokemons/entities/pokemon.entity';

describe('Pokemons (e2e)', () => {
  let app: INestApplication<App>;

  beforeEach(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();

    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transformOptions: {
          exposeUnsetFields: false,
        },
      }),
    );
    await app.init();
  });

  it('/pokemons (POST) - empty body', async () => {
    const response = await request(app.getHttpServer()).post('/pokemons');

    // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-member-access
    const messages: string[] = response.body.message ?? [];

    expect(response.statusCode).toBe(400);
    expect(messages).toContain('name must be a string');
    expect(messages).toContain('name should not be empty');
    expect(messages).toContain('type must be a string');
    expect(messages).toContain('type should not be empty');
  });

  it('/pokemons (POST) - valid body', async () => {
    const body = { name: 'pikachu', type: 'electric' };
    const response = await request(app.getHttpServer())
      .post('/pokemons')
      .send(body);

    expect(response.statusCode).toBe(201);
    expect(response.body).toEqual({
      // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
      id: expect.any(Number),
      name: body.name,
      type: body.type,
      hp: 0,
      sprites: [],
    });
  });

  it('/pokemons (GET) - should return a paginated list of pokemons', async () => {
    const queryParams = { limit: 5, page: 1 };
    const response = await request(app.getHttpServer())
      .get('/pokemons')
      .query(queryParams);

    expect(response.statusCode).toBe(200);
    expect(response.body).toBeInstanceOf(Array);
    // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
    expect(response.body.length).toBe(queryParams.limit);

    (response.body as Pokemon[]).forEach((pokemon) => {
      expect(pokemon).toHaveProperty('id');
      expect(pokemon).toHaveProperty('name');
      expect(pokemon).toHaveProperty('type');
      expect(pokemon).toHaveProperty('hp');
      expect(pokemon).toHaveProperty('sprites');
    });
  });

  it('/pokemons/:id (GET) - should return a Pokemon by ID', async () => {
    const response = await request(app.getHttpServer()).get(`/pokemons/1`);

    expect(response.statusCode).toBe(200);
    expect(response.body).toEqual({
      id: 1,
      name: 'bulbasaur',
      type: 'grass',
      hp: 45,
      sprites: [
        'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/1.png',
        'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/back/1.png',
      ],
    });
  });

  it('/pokemons/:id (GET) - should return a not found response', async () => {
    const id = 1_000_000;
    const response = await request(app.getHttpServer()).get(`/pokemons/${id}`);

    expect(response.statusCode).toBe(404);
    expect(response.body).toEqual({
      message: `Pokemon with id ${id} not found`,
      error: 'Not Found',
      statusCode: 404,
    });
  });

  it('/pokemons/:id (PATCH) - should return an updated Pokemon', async () => {
    const id = 1;
    const updatePokemonDto = { name: 'updated name', type: 'updated type' };

    const pokemonResponse = await request(app.getHttpServer()).get(
      `/pokemons/${id}`,
    );
    const pokemon = pokemonResponse.body as Pokemon;

    const response = await request(app.getHttpServer())
      .patch(`/pokemons/${id}`)
      .send(updatePokemonDto);

    const updatedPokemon = response.body as Pokemon;

    expect(updatedPokemon.name).toEqual(updatePokemonDto.name);
    expect(updatedPokemon.type).toEqual(updatePokemonDto.type);
    expect(updatedPokemon.id).toEqual(pokemon.id);
    expect(updatedPokemon.hp).toEqual(pokemon.hp);
    expect(updatedPokemon.sprites).toEqual(pokemon.sprites);
  });

  it('/pokemons/:id (PATCH) - should return a not found response', async () => {
    const id = 1_000_000;
    const response = await request(app.getHttpServer())
      .patch(`/pokemons/${id}`)
      .send({});

    expect(response.statusCode).toBe(404);
    expect(response.body).toEqual({
      message: `Pokemon with id ${id} not found`,
      error: 'Not Found',
      statusCode: 404,
    });
  });

  it('/pokemons/:id (DELETE) - should delete pokemon', async () => {
    const body = { name: 'pikachu', type: 'electric' };
    const pokemonResponse = await request(app.getHttpServer())
      .post('/pokemons')
      .send(body);
    const pokemon = pokemonResponse.body as Pokemon;

    const response = await request(app.getHttpServer()).delete(
      `/pokemons/${pokemon.id}`,
    );

    expect(response.statusCode).toBe(200);
  });

  it('/pokemons/:id (DELETE) - should return a not found response', async () => {
    const id = 1_000_000;
    const response = await request(app.getHttpServer()).delete(
      `/pokemons/${id}`,
    );

    expect(response.statusCode).toBe(404);
  });
});
