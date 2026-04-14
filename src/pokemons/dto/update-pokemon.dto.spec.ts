import { validate } from 'class-validator';
import { UpdatePokemonDto } from './update-pokemon.dto';

describe('update-pokemon.dto.ts', () => {
  it('should be valid with correct data', async () => {
    const dto = new UpdatePokemonDto();

    const errors = await validate(dto);
    expect(errors.length).toBe(0);
  });
});
