import { BookOpen } from 'lucide-react';

const NotesPage = () => {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-display font-bold text-gray-900 dark:text-white">Notes</h1>
        <p className="text-gray-600 dark:text-gray-400 mt-1">Manage and organize your study notes</p>
      </div>
      <div className="card p-12 text-center">
        <BookOpen className="w-16 h-16 text-primary-500 mx-auto mb-4" />
        <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">Notes Module</h3>
        <p className="text-gray-600 dark:text-gray-400">
          Full note-taking interface with rich text editor will be implemented here
        </p>
      </div>
    </div>
  );
};

export default NotesPage;
