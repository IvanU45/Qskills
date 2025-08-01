import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { fetchInterviewQuestions, submitInterviewResults, InterviewQuestion, InterviewResult } from '../api/vacancies';

export const InterviewPage = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [questions, setQuestions] = useState<InterviewQuestion[]>([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [currentAnswer, setCurrentAnswer] = useState('');
  const [answers, setAnswers] = useState<InterviewResult[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitted, setIsSubmitted] = useState(false);

  useEffect(() => {
    const loadQuestions = async () => {
      try {
        const data = await fetchInterviewQuestions(Number(id));
        setQuestions(data);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Unknown error');
      } finally {
        setLoading(false);
      }
    };

    loadQuestions();
  }, [id]);

  const handleNextQuestion = () => {
    if (currentAnswer.trim() === '') return;

    const newAnswers = [
      ...answers,
      {
        question: questions[currentQuestionIndex].question,
        answer: currentAnswer
      }
    ];
    setAnswers(newAnswers);
    setCurrentAnswer('');

    if (currentQuestionIndex < questions.length - 1) {
      setCurrentQuestionIndex(currentQuestionIndex + 1);
    } else {
      setSubmitting(true);
      handleSubmit(newAnswers);
    }
  };

  const handleSubmit = async (results: InterviewResult[]) => {
    try {
      await submitInterviewResults(Number(id), results);
      setIsSubmitted(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to submit answers');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-gray-50">
      <div className="text-center">
        <div className="w-16 h-16 border-4 border-blue-300 border-t-blue-500 rounded-full animate-spin mx-auto mb-4"></div>
        <p className="text-lg text-gray-600 font-medium">Загружаем вопросы...</p>
      </div>
    </div>
  );

  if (submitting) return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-gray-50">
      <div className="text-center">
        <div className="w-16 h-16 border-4 border-blue-300 border-t-blue-500 rounded-full animate-spin mx-auto mb-4"></div>
        <p className="text-lg text-gray-600 font-medium">Отправляем ваши ответы...</p>
      </div>
    </div>
  );

  if (error) return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-gray-50">
      <div className="p-6 max-w-md bg-white rounded-xl shadow-lg text-center">
        <div className="text-red-500 mb-2 text-lg font-medium">Ошибка</div>
        <p className="text-gray-600 mb-4">{error}</p>
        <button 
          onClick={() => navigate('/')}
          className="px-5 py-2.5 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-all shadow-md hover:shadow-lg"
        >
          Вернуться на главную
        </button>
      </div>
    </div>
  );

  if (isSubmitted) return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-gray-50">
      <div className="p-6 max-w-md bg-white rounded-xl shadow-lg text-center">
        <div className="text-green-500 mb-2 text-lg font-medium">Готово!</div>
        <p className="text-gray-600 mb-4">Ваши ответы успешно отправлены.</p>
        <button 
          onClick={() => navigate('/')}
          className="px-5 py-2.5 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-all shadow-md hover:shadow-lg"
        >
          Вернуться на главную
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
            <div className="text-sm text-gray-500">
              Вопрос {currentQuestionIndex + 1} из {questions.length}
            </div>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8 max-w-4xl">
        <div className="bg-white rounded-xl overflow-hidden shadow-md p-6 mb-6">
          <h2 className="text-xl font-bold text-gray-800 mb-4">
            {questions[currentQuestionIndex]?.question}
          </h2>
          
          <textarea
            className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-300 focus:border-transparent shadow-sm transition-all min-h-[150px]"
            placeholder="Введите ваш ответ здесь..."
            value={currentAnswer}
            onChange={(e) => setCurrentAnswer(e.target.value)}
          />
          
          <div className="mt-4 flex justify-end">
            <button
              onClick={handleNextQuestion}
              disabled={currentAnswer.trim() === ''}
              className={`px-5 py-2.5 rounded-lg font-medium transition-all shadow-md hover:shadow-lg ${
                currentAnswer.trim() === ''
                  ? 'bg-gray-200 text-gray-500 cursor-not-allowed'
                  : 'bg-blue-500 text-white hover:bg-blue-600'
              }`}
            >
              {currentQuestionIndex < questions.length - 1 ? 'Следующий вопрос' : 'Завершить'}
            </button>
          </div>
        </div>

        <div className="bg-blue-50 rounded-xl p-4 text-center">
          <p className="text-gray-600">
            Совет: Отвечайте развернуто, но по существу. Обычно хороший ответ занимает 3-5 предложений.
          </p>
        </div>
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