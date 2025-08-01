import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';

type InterviewResult = {
  mark: number;
  answer: string;
  rewiew: string;
  question: string;
};

type Interview = {
  result: InterviewResult[];
  date: string;
  vacancy: {
    name: string;
    description: string;
  };
};

export const MePage = () => {
  const navigate = useNavigate();
  const [interviews, setInterviews] = useState<Interview[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedInterview, setSelectedInterview] = useState<Interview | null>(null);

  useEffect(() => {
    const loadInterviews = async () => {
      try {
        const accessToken = localStorage.getItem('accessToken') || sessionStorage.getItem('accessToken');
        
        if (!accessToken) {
          navigate('/auth');
          return;
        }

        const response = await fetch('http://localhost:3000/auth/me', {
          headers: {
            'Authorization': `Bearer ${accessToken}`
          }
        });

        if (response.status === 401) {
          // Токен недействителен
          localStorage.removeItem('accessToken');
          sessionStorage.removeItem('accessToken');
          navigate('/auth');
          return;
        }

        const data = await response.json();
        setInterviews(data);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Unknown error');
      } finally {
        setLoading(false);
      }
    };

    loadInterviews();
  }, [navigate]);

  const handleBackToInterviews = () => {
    setSelectedInterview(null);
  };

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-gray-50">
      <div className="text-center">
        <div className="w-16 h-16 border-4 border-blue-300 border-t-blue-500 rounded-full animate-spin mx-auto mb-4"></div>
        <p className="text-lg text-gray-600 font-medium">Загружаем ваши результаты...</p>
      </div>
    </div>
  );

  if (error) return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-gray-50">
      <div className="p-6 max-w-md bg-white rounded-xl shadow-lg text-center">
        <div className="text-red-500 mb-2 text-lg font-medium">Ошибка загрузки</div>
        <p className="text-gray-600 mb-4">{error}</p>
        <button 
          onClick={() => window.location.reload()}
          className="px-5 py-2.5 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-all shadow-md hover:shadow-lg"
        >
          Попробовать снова
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-gray-50">
      <header className="bg-white shadow-sm sticky top-0 z-10">
        <div className="container mx-auto px-4 py-5 max-w-6xl">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 rounded-lg bg-gradient-to-r from-blue-500 to-blue-300 flex items-center justify-center shadow-md">
                <span className="text-white font-bold text-xl">Q</span>
              </div>
              <h1 className="text-2xl font-bold text-gray-800">Qskills</h1>
            </div>
            <div className="flex items-center space-x-4">
              <button 
                onClick={() => navigate('/')}
                className="px-4 py-2 text-sm font-medium text-blue-600 hover:text-blue-800 transition-colors"
              >
                На главную
              </button>
            </div>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8 max-w-4xl">
        {selectedInterview ? (
          <div>
            <div className="mb-6 flex justify-between items-center">
              <h2 className="text-2xl font-bold text-gray-800">{selectedInterview.vacancy.name}</h2>
              <button 
                onClick={handleBackToInterviews}
                className="px-4 py-2 text-sm text-blue-600 hover:text-blue-800"
              >
                ← Назад к списку
              </button>
            </div>
            
            <div className="mb-4 text-gray-600">
              <p>{selectedInterview.vacancy.description}</p>
              <p className="text-sm text-gray-500 mt-1">
                Дата прохождения: {new Date(selectedInterview.date).toLocaleDateString()}
              </p>
            </div>

            <div className="space-y-6">
              {selectedInterview.result.map((item, index) => (
                <div key={index} className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
                  <div className="flex justify-between items-start mb-3">
                    <h3 className="font-medium text-gray-800">{item.question}</h3>
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                      item.mark > 0 ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                    }`}>
                      {item.mark > 0 ? 'Правильно' : 'Неправильно'}
                    </span>
                  </div>
                  <div className="mb-3">
                    <p className="text-sm font-medium text-gray-700 mb-1">Ваш ответ:</p>
                    <p className="text-gray-600">{item.answer}</p>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-700 mb-1">Рекомендации:</p>
                    <p className="text-gray-600">{item.rewiew}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div>
            <div className="mb-8 text-center">
              <h2 className="text-3xl font-bold text-gray-800 mb-3">Ваши результаты</h2>
              <p className="text-gray-600 max-w-2xl mx-auto">
                Просматривайте свои прошлые собеседования и рекомендации
              </p>
            </div>

            {interviews.length > 0 ? (
              <div className="grid gap-6 md:grid-cols-2">
                {interviews.map((interview, index) => (
                  <div 
                    key={index}
                    className="bg-white rounded-xl overflow-hidden shadow-md hover:shadow-lg transition-all duration-300 border border-gray-100 hover:border-blue-100"
                  >
                    <div className="p-5">
                      <h3 className="font-bold text-lg text-gray-800 mb-1">{interview.vacancy.name}</h3>
                      <p className="text-gray-600 text-sm mb-3">{interview.vacancy.description}</p>
                      <p className="text-gray-500 text-xs">
                        {new Date(interview.date).toLocaleDateString()}
                      </p>
                    </div>
                    <div className="px-5 pb-4 pt-2">
                      <button 
                        onClick={() => setSelectedInterview(interview)}
                        className="w-full py-2.5 bg-blue-50 text-blue-600 rounded-lg font-medium hover:bg-blue-100 transition-colors"
                      >
                        Посмотреть результаты
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-12 bg-white rounded-xl shadow-sm">
                <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <h3 className="mt-3 text-lg font-medium text-gray-900">Нет данных о собеседованиях</h3>
                <p className="mt-1 text-gray-500">Пройдите собеседование, чтобы увидеть результаты</p>
                <button 
                  onClick={() => navigate('/')}
                  className="mt-4 px-4 py-2 text-sm text-blue-600 hover:text-blue-800"
                >
                  На главную
                </button>
              </div>
            )}
          </div>
        )}
      </main>

      <footer className="border-t border-gray-200 mt-12 py-8 bg-white">
        <div className="container mx-auto px-4 max-w-6xl">
          <div className="flex flex-col md:flex-row justify-between items-center">
            <div className="flex items-center mb-4 md:mb-0">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-r from-blue-500 to-blue-300 flex items-center justify-center mr-2">
                <span className="text-white font-bold text-sm">Q</span>
              </div>
              <span className="text-gray-800 font-medium">Qskills</span>
            </div>
            <div className="flex space-x-6">
              <a href="/" className="text-gray-500 hover:text-blue-600">О сервисе</a>
              <a href="/" className="text-gray-500 hover:text-blue-600">Контакты</a>
              <a href="/" className="text-gray-500 hover:text-blue-600">Помощь</a>
            </div>
          </div>
          <div className="mt-6 text-center text-sm text-gray-500">
            © {new Date().getFullYear()} Qskills — Сервис подготовки к собеседованиям
          </div>
        </div>
      </footer>
    </div>
  );
};