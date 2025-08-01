import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { VacancyCard } from '../components/VacancyCard';
import { Vacancy, fetchVacancies } from '../api/vacancies';

export const HomePage = () => {
  const navigate = useNavigate();
  const [vacancies, setVacancies] = useState<Vacancy[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  useEffect(() => {
    // Проверка наличия токена
    const checkAuth = () => {
      const accessToken = localStorage.getItem('accessToken') || sessionStorage.getItem('accessToken');
      setIsAuthenticated(!!accessToken);
    };

    checkAuth();
    const loadVacancies = async () => {
      try {
        const data = await fetchVacancies();
        setVacancies(data);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Unknown error');
      } finally {
        setLoading(false);
      }
    };

    loadVacancies();
  }, []);

  const filteredVacancies = vacancies.filter(vacancy =>
    vacancy.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleStartPreparation = (id: number) => {
    navigate(`/interviews/${id}`);
  };

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-gray-50">
      <div className="text-center">
        <div className="w-16 h-16 border-4 border-blue-300 border-t-blue-500 rounded-full animate-spin mx-auto mb-4"></div>
        <p className="text-lg text-gray-600 font-medium">Ищем лучшие вакансии для вас...</p>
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
        <div className="hidden md:block">
          <span className="text-sm text-gray-500 bg-blue-50 px-3 py-1.5 rounded-full">
            Подготовка к собеседованиям
          </span>
        </div>
<button 
  onClick={() => navigate('/me')}
  className="px-4 py-2 text-sm font-medium text-blue-600 hover:text-blue-800 transition-colors"
>
  {isAuthenticated ? 'Личный кабинет' : 'Войти'}
</button>
      </div>
    </div>
  </div>
</header>

      <main className="container mx-auto px-4 py-8 max-w-4xl">
        <div className="mb-8 text-center">
          <h2 className="text-3xl font-bold text-gray-800 mb-3">Найдите свою вакансию</h2>
          <p className="text-gray-600 max-w-2xl mx-auto">
            Подготовьтесь к собеседованию с помощью наших материалов и рекомендаций
          </p>
        </div>

        <div className="mb-8">
          <div className="relative max-w-xl mx-auto">
            <input
              type="text"
              placeholder="Поиск по вакансиям"
              className="w-full px-5 py-3 pr-12 rounded-full border border-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-300 focus:border-transparent shadow-sm transition-all"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
            <svg className="absolute right-4 top-3.5 h-5 w-5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </div>
        </div>

        {filteredVacancies.length > 0 ? (
          <div className="grid gap-6 md:grid-cols-2">
            {filteredVacancies.map((vacancy) => (
              <div 
                key={vacancy.id} 
                className="bg-white rounded-xl overflow-hidden shadow-md hover:shadow-lg transition-all duration-300 border border-gray-100 hover:border-blue-100"
              >
                <VacancyCard vacancy={vacancy} />
                <div className="px-5 pb-4 pt-2">
                  <button 
                    onClick={() => handleStartPreparation(vacancy.id)}
                    className="w-full py-2.5 bg-blue-50 text-blue-600 rounded-lg font-medium hover:bg-blue-100 transition-colors"
                  >
                    Начать подготовку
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
            <h3 className="mt-3 text-lg font-medium text-gray-900">Ничего не найдено</h3>
            <p className="mt-1 text-gray-500">Попробуйте изменить параметры поиска</p>
            {searchTerm && (
              <button 
                onClick={() => setSearchTerm('')}
                className="mt-4 px-4 py-2 text-sm text-blue-600 hover:text-blue-800"
              >
                Сбросить фильтры
              </button>
            )}
          </div>
        )}

        {vacancies.length > 0 && filteredVacancies.length === 0 && searchTerm === '' && (
          <div className="text-center py-12 bg-white rounded-xl shadow-sm">
            <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <h3 className="mt-3 text-lg font-medium text-gray-900">Нет доступных вакансий</h3>
            <p className="mt-1 text-gray-500">Попробуйте зайти позже</p>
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