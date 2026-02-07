import { CreditCard } from 'lucide-react';

const FlashcardsPage = () => {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-display font-bold text-gray-900 dark:text-white">Flashcards</h1>
        <p className="text-gray-600 dark:text-gray-400 mt-1">Review with spaced repetition</p>
      </div>
      <div className="card p-12 text-center">
        <CreditCard className="w-16 h-16 text-orange-500 mx-auto mb-4" />
        <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">Flashcard Module</h3>
        <p className="text-gray-600 dark:text-gray-400">
          Spaced repetition flashcard system will be implemented here
        </p>
      </div>
    </div>
  );
};

export default FlashcardsPage;
