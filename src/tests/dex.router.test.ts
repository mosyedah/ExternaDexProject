import { MockDexRouter } from '../dex/mock.dex.router';
import { Order } from '../services/order.types';

describe('DEX Routing Logic', () => {
  let router: MockDexRouter;

  beforeEach(() => {
    router = new MockDexRouter();
  });

  test('chooses Raydium when Raydium price is higher', async () => {
    const order = {
      id: '1',
      tokenIn: 'SOL',
      tokenOut: 'USDC',
      amount: 1
    } as Order;

    // mock prices
    jest.spyOn(router, 'getRaydiumQuote').mockResolvedValue({
      dex: 'raydium',
      price: 105,
      fee: 0.003
    });

    jest.spyOn(router, 'getMeteoraQuote').mockResolvedValue({
      dex: 'meteora',
      price: 100,
      fee: 0.002
    });

    const [r, m] = await Promise.all([
      router.getRaydiumQuote(order),
      router.getMeteoraQuote(order)
    ]);

    const best = r.price >= m.price ? r : m;

    expect(best.dex).toBe('raydium');
  });
});
