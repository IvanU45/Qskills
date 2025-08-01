export interface Vacancy {
  id: number;
  name: string;
  description: string;
}

export interface InterviewQuestion {
  question: string;
}

export interface InterviewResult {
  question: string;
  answer: string;
}

export interface InterviewResultItem {
  mark: number;
  answer: string;
  rewiew: string;
  question: string;
}

export interface InterviewHistory {
  result: InterviewResultItem[];
  date: string;
  vacancy: {
    name: string;
    description: string;
  };
}

const getAuthToken = () => {
  return localStorage.getItem('accessToken');
};

const handleUnauthorized = () => {
  localStorage.removeItem('accessToken');
  window.location.href = '/auth';
};

export const fetchWithAuth = async (url: string, options: RequestInit = {}) => {
  const token = getAuthToken();
  const headers = {
    'Content-Type': 'application/json',
    ...(token && { 'Authorization': `Bearer ${token}` }),
    ...options.headers,
  };

  const response = await fetch(url, { ...options, headers });

  if (response.status === 401) {
    handleUnauthorized();
    throw new Error('Требуется авторизация');
  }

  if (!response.ok) {
    const errorData = await response.json();
    throw new Error(errorData.message || 'Произошла ошибка');
  }

  return response;
};

export const fetchVacancies = async (): Promise<Vacancy[]> => {
  const response = await fetchWithAuth('http://localhost:3000/vacancies');
  return response.json();
};

export const fetchInterviewQuestions = async (id: number): Promise<InterviewQuestion[]> => {
  const response = await fetchWithAuth(`http://localhost:3000/interviews/${id}`);
  return response.json();
};

export const submitInterviewResults = async (id: number, results: InterviewResult[]): Promise<void> => {
  await fetchWithAuth(`http://localhost:3000/review/${id}`, {
    method: 'POST',
    body: JSON.stringify(results),
  });
};