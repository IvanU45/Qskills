import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { HomePage } from './pages/HomePage';
import { InterviewPage } from './pages/InterviewPage';
import { AuthPage } from './pages/AuthPage';
import { MePage } from 'pages/MePage';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/interviews/:id" element={<InterviewPage />} />
        <Route path="/auth" element={<AuthPage />} />
        <Route path="/me" element={<MePage />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;