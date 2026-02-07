import { Calendar } from 'lucide-react';

const PlannerPage = () => {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-display font-bold text-gray-900 dark:text-white">Study Planner</h1>
        <p className="text-gray-600 dark:text-gray-400 mt-1">Plan and track your study schedule</p>
      </div>
      <div className="card p-12 text-center">
        <Calendar className="w-16 h-16 text-green-500 mx-auto mb-4" />
        <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">Planner Module</h3>
        <p className="text-gray-600 dark:text-gray-400">
          Calendar and goal tracking interface will be implemented here
        </p>
      </div>
    </div>
  );
};

export default PlannerPage;
