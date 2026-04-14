import { sum } from './sum.helper';

describe('sum.helper.ts', () => {
  it('should sum two numbers', () => {
    // Arrange
    const a = 10;
    const b = 20;

    // Act
    const result = sum(a, b);

    // Assert
    expect(result).toBe(a + b);
  });
});
