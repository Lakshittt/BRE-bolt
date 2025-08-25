import React from 'react';
import { Dashboard } from './components/Dashboard';
import { sampleBREData } from './data/sampleData';

function App() {
  return (
    <div className="App">
      <Dashboard data={sampleBREData} />
    </div>
  );
}

export default App;