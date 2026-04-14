import { validate } from 'class-validator';
import { CreatePokemonDto } from './create-pokemon.dto';

describe('create-pokemon.dto.ts', () => {
  it('should be valid with correct data', async () => {
    const dto = new CreatePokemonDto();
    dto.name = 'pikachu';
    dto.type = 'electric';

    const errors = await validate(dto);
    expect(errors.length).toBe(0);
  });

  it('should be invalid if name is not present', async () => {
    const dto = new CreatePokemonDto();

    dto.type = 'electric';

    const errors = await validate(dto);
    const nameError = errors.find((error) => error.property === 'name');

    expect(nameError).toBeDefined();
  });

  it('should be invalid if type is not present', async () => {
    const dto = new CreatePokemonDto();

    dto.name = 'pikachu';

    const errors = await validate(dto);
    const typeError = errors.find((error) => error.property === 'type');

    expect(typeError).toBeDefined();
  });

  it('should fail on negative hp values', async () => {
    const dto = new CreatePokemonDto();
    dto.name = 'pikachu';
    dto.type = 'electric';
    dto.hp = -10;

    const errors = await validate(dto);
    const hpError = errors.find((error) => error.property === 'hp');
    const constraints = hpError?.constraints;
    expect(hpError).toBeDefined();
    expect(constraints).toEqual({ min: 'hp must not be less than 0' });
  });

  it('should fail on non-string sprites', async () => {
    const dto = new CreatePokemonDto();
    dto.name = 'pikachu';
    dto.type = 'electric';
    dto.sprites = [123, 456] as unknown as string[];

    const errors = await validate(dto);
    const spritesError = errors.find((error) => error.property === 'sprites');
    expect(spritesError).toBeDefined();
  });
});
