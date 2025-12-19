const processingOrders = new Map(); // orderId -> row
const sockets = new Map();

const processingBody = document.querySelector('#processingTable tbody');
const completedBody = document.querySelector('#completedTable tbody');

document
  .getElementById('orderForm')
  .addEventListener('submit', async e => {
    e.preventDefault();

    const payload = {
      tokenIn: tokenIn.value,
      tokenOut: tokenOut.value,
      amount: Number(amount.value),
      expectedPrice: Number(expectedPrice.value)
    };

    const res = await fetch('/api/orders/execute', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });

    const { orderId } = await res.json();
    addProcessingRow(orderId, payload);
    openSocket(orderId);
  });

function addProcessingRow(orderId, data) {
  const row = document.createElement('tr');

    row.innerHTML = `
    <td>${orderId}</td>
    <td>${data.tokenIn}</td>
    <td>${data.tokenOut}</td>
    <td>${data.amount}</td>
    <td>created</td>
    <td>-</td>
  `;

  processingBody.appendChild(row);
  processingOrders.set(orderId, row);
}

function openSocket(orderId) {
  const protocol = location.protocol === 'https:' ? 'wss:' : 'ws:';
const ws = new WebSocket(
  `${protocol}//${location.host}/ws/orders/${orderId}`
);

  // const ws = new WebSocket(`ws://${location.host}/ws/orders/${orderId}`);
  sockets.set(orderId, ws);

  ws.onmessage = event => {
    const msg = JSON.parse(event.data);
    const row = processingOrders.get(orderId);

    if (!row) return;

    
    row.children[4].innerText = msg.status;
    row.children[5].innerText = msg.message ?? '-';

    if (msg.status === 'confirmed' || msg.status === 'failed') {
      ws.close();
      processingOrders.delete(orderId);
      row.remove();
    }
  };
}


// Poll completed orders
setInterval(fetchCompletedOrders, 4000);

async function fetchCompletedOrders() {
  const res = await fetch('/api/orders/completed');
  const orders = await res.json();

  completedBody.innerHTML = '';

  for (const o of orders) {
    const row = document.createElement('tr');
   row.innerHTML = `
    <td>${o.id}</td>
    <td>${o.tokenIn}</td>
    <td>${o.tokenOut}</td>
    <td>${o.amount}</td>
    <td>${o.status}</td>
    <td>${o.dex}</td>
    <td>${o.status === 'confirmed' ? format4Decimals(o.executedPrice) : '-'}</td>
    <td>${o.status === 'failed' ? o.error ?? '-' : '-'}</td>
  `;

    completedBody.appendChild(row);
  }

  function format4Decimals(value) {
  if (value === null || value === undefined) return '-';
  return Number(value).toFixed(4);
}

}
