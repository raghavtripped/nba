/**
 * Generates a random number following a normal distribution
 * using the Box-Muller transform.
 * @param mean The mean of the distribution
 * @param stdDev The standard deviation of the distribution
 */
export const gaussian = (mean: number, stdDev: number): number => {
  let u = 0, v = 0;
  while (u === 0) u = Math.random();
  while (v === 0) v = Math.random();
  
  const z = Math.sqrt(-2.0 * Math.log(u)) * Math.cos(2.0 * Math.PI * v);
  return mean + z * stdDev;
};

export const roundCurrency = (amount: number): number => {
  return Math.round(amount * 100) / 100;
};
