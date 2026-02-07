import { BookMarked } from 'lucide-react';

const SubjectsPage = () => {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-display font-bold text-gray-900 dark:text-white">Subjects & Topics</h1>
        <p className="text-gray-600 dark:text-gray-400 mt-1">Organize your study material</p>
      </div>
      <div className="card p-12 text-center">
        <BookMarked className="w-16 h-16 text-blue-500 mx-auto mb-4" />
        <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">Subjects Module</h3>
        <p className="text-gray-600 dark:text-gray-400">
          Subject and topic management interface will be implemented here
        </p>
      </div>
    </div>
  );
};

export default SubjectsPage;
