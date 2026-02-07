import { Brain } from 'lucide-react';

const QuizzesPage = () => {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-display font-bold text-gray-900 dark:text-white">Quizzes</h1>
        <p className="text-gray-600 dark:text-gray-400 mt-1">Test your knowledge and track progress</p>
      </div>
      <div className="card p-12 text-center">
        <Brain className="w-16 h-16 text-purple-500 mx-auto mb-4" />
        <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">Quiz Module</h3>
        <p className="text-gray-600 dark:text-gray-400">
          Interactive quiz interface with scoring and analytics will be implemented here
        </p>
      </div>
    </div>
  );
};

export default QuizzesPage;
