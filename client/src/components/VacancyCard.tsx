import { Link } from 'react-router-dom';
import { Vacancy } from '../api/vacancies';

interface VacancyCardProps {
  vacancy: Vacancy;
}

export const VacancyCard = ({ vacancy }: VacancyCardProps) => {
  return (
    <Link 
      to={`/interviews/${vacancy.id}`} 
      className="block p-4 mb-4 border rounded-lg hover:bg-gray-50 transition-colors"
    >
      <h3 className="text-lg font-semibold text-blue-600">{vacancy.name}</h3>
      <p className="text-gray-600">{vacancy.description}</p>
    </Link>
  );
};