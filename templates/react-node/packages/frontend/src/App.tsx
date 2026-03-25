import { useState } from 'react';

function App() {
  const [count, setCount] = useState(0);

  return (
    <main style={{ padding: '2rem', fontFamily: 'sans-serif' }}>
      <h1>React + Node.js Template</h1>
      <p>Harness Engineering scaffold — ready to build.</p>
      <button onClick={() => setCount((c) => c + 1)}>count: {count}</button>
    </main>
  );
}

export default App;
