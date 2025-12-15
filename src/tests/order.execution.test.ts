// Mock Redis before any imports use it
jest.mock('../services/order.redis', () => ({
  getOrder: jest.fn(),
  saveOrder: jest.fn(),
  updateOrder: jest.fn(),
  deleteOrder: jest.fn()
}));

// Mock DEX router
jest.mock('../dex/mock.dex.router');

import { OrderExecutionService } from '../services/order.execution.service';
import { MockDexRouter } from '../dex/mock.dex.router';
import { getOrder, updateOrder } from '../services/order.redis';
import { Order } from '../services/order.types';

describe('OrderExecutionService', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('routes to best DEX and confirms order', async () => {
    const order: Order = {
      id: 'order-1',
      tokenIn: 'SOL',
      tokenOut: 'USDC',
      amount: 1,
      status: 'pending',
      expectedPrice: 100
    };

    // Redis is mocked, so always return a confirmed order shape
    (getOrder as jest.Mock).mockResolvedValue({
      ...order,
      status: 'confirmed',
      dex: 'raydium',
      executedPrice: 105,
      txHash: '0xtesthash'
    });

    // Mock DEX quotes
    (MockDexRouter.prototype.getRaydiumQuote as jest.Mock).mockResolvedValue({
      dex: 'raydium',
      price: 105,
      fee: 0.003
    });

    (MockDexRouter.prototype.getMeteoraQuote as jest.Mock).mockResolvedValue({
      dex: 'meteora',
      price: 100,
      fee: 0.002
    });

    // Mock swap execution
    (MockDexRouter.prototype.executeSwap as jest.Mock).mockResolvedValue({
      txHash: '0xtesthash'
    });

    // Execute order flow
    await OrderExecutionService.start(order);

    // Ensure both DEXs were queried
    expect(MockDexRouter.prototype.getRaydiumQuote).toHaveBeenCalledWith(order);
    expect(MockDexRouter.prototype.getMeteoraQuote).toHaveBeenCalledWith(order);

    // Ensure swap executed once on the best DEX
    expect(MockDexRouter.prototype.executeSwap).toHaveBeenCalledTimes(1);
    expect(MockDexRouter.prototype.executeSwap).toHaveBeenCalledWith('raydium');

    // Ensure final state was persisted
    expect(updateOrder).toHaveBeenCalledWith(
      order.id,
      expect.objectContaining({
        status: 'confirmed',
        dex: 'raydium',
        executedPrice: 105
      })
    );
  });
});
