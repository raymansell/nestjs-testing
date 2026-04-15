import { Test, TestingModule } from '@nestjs/testing';
import { PokemonsController } from './pokemons.controller';
import { PokemonsService } from './pokemons.service';
import { Pokemon } from './entities/pokemon.entity';

const mockedPokemons: Pokemon[] = [
  {
    id: 1,
    name: 'bulbasaur',
    type: 'grass',
    hp: 45,
    sprites: [
      'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/1.png',
      'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/back/1.png',
    ],
  },
  {
    id: 2,
    name: 'ivysaur',
    type: 'grass',
    hp: 60,
    sprites: [
      'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/2.png',
      'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/back/2.png',
    ],
  },
];

describe('PokemonsController', () => {
  let controller: PokemonsController;
  let service: PokemonsService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [PokemonsController],
      providers: [PokemonsService],
    }).compile();

    controller = module.get<PokemonsController>(PokemonsController);
    service = module.get<PokemonsService>(PokemonsService);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  it('should have called the service with correct parameters', async () => {
    /* this is more of an integration test since we are using real implementations for both the controller and the service */
    const paginationDto = { limit: 10, page: 1 };

    // https://jestjs.io/docs/jest-object#jestspyonobject-methodname
    // this calls the real/original implementation of `service.findAll()`
    jest.spyOn(service, 'findAll');

    await controller.findAll(paginationDto);

    // eslint-disable-next-line @typescript-eslint/unbound-method
    expect(service.findAll).toHaveBeenCalled();
    // eslint-disable-next-line @typescript-eslint/unbound-method
    expect(service.findAll).toHaveBeenCalledWith(paginationDto);
  });

  it('should have called the service and check the result (findAll)', async () => {
    /* this is a "proper" _unit_ test */
    const paginationDto = { limit: 10, page: 1 };

    // calls a dummy custom implementation of `service.findAll()`
    // since this is a unit test focused on the controller we may not care about the implementation details of the service
    jest
      .spyOn(service, 'findAll')
      .mockImplementation(() => Promise.resolve(mockedPokemons));

    const pokemons = await controller.findAll(paginationDto);

    expect(pokemons).toBe(mockedPokemons);
    expect(pokemons.length).toBe(mockedPokemons.length);
  });

  it('should have called the service with the correct id (findOne)', async () => {
    /* integration test (much like findAll from above) */
    const id = '1';

    // https://jestjs.io/docs/jest-object#jestspyonobject-methodname
    // this calls the real/original implementation of `service.findOne()`
    jest.spyOn(service, 'findOne');

    await controller.findOne(id);

    // eslint-disable-next-line @typescript-eslint/unbound-method
    expect(service.findOne).toHaveBeenCalledWith(+id);
  });

  it('should have called the service with the correct id and data (update)', async () => {
    /* integration test (much like findAll from above) */
    const id = '1';
    const updatePokemonDto = {
      name: 'new pokemon name',
    };

    // https://jestjs.io/docs/jest-object#jestspyonobject-methodname
    // this calls the real/original implementation of `service.update()`
    jest.spyOn(service, 'update');

    await controller.update(id, updatePokemonDto);

    // eslint-disable-next-line @typescript-eslint/unbound-method
    expect(service.update).toHaveBeenCalledWith(+id, updatePokemonDto);
  });

  it('should have called the service with the correct id (remove)', async () => {
    /* integration test (much like findAll from above) */
    const id = '1';

    // https://jestjs.io/docs/jest-object#jestspyonobject-methodname
    // this calls the real/original implementation of `service.remove()`
    jest.spyOn(service, 'remove');

    await controller.remove(id);

    // eslint-disable-next-line @typescript-eslint/unbound-method
    expect(service.remove).toHaveBeenCalledWith(+id);
  });

  it('should have called the service method (create)', async () => {
    /* integration test (much like findAll from above) */
    const createPokemonDto = { name: 'pikachu', type: 'electric' };

    // https://jestjs.io/docs/jest-object#jestspyonobject-methodname
    // this calls the real/original implementation of `service.create()`
    jest.spyOn(service, 'create');

    await controller.create(createPokemonDto);

    // eslint-disable-next-line @typescript-eslint/unbound-method
    expect(service.create).toHaveBeenCalledWith(createPokemonDto);
  });
});
