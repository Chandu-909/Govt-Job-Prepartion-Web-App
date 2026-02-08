import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { plannerAPI } from '../services/api';
import { BookOpen, Brain, CreditCard, Calendar, TrendingUp, Target } from 'lucide-react';

const DashboardPage = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDashboard();
  }, []);

  const loadDashboard = async () => {
    try {
      const data = await plannerAPI.getDashboard();
      setStats(data.data);
    } catch (error) {
      console.error('Failed to load dashboard:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="loader" />
      </div>
    );
  }

  const statCards = [
    {
      title: 'Study Hours (This Week)',
      value: parseFloat(stats?.studyStats?.hours_this_week || 0).toFixed(1),
      icon: Calendar,
      color: 'bg-blue-500',
    },
    {
      title: 'Total Notes',
      value: stats?.notes?.total_notes || '0',
      icon: BookOpen,
      color: 'bg-green-500',
    },
    {
      title: 'Quiz Average',
      value: stats?.quizzes?.average_score
        ? parseFloat(stats.quizzes.average_score).toFixed(0) + '%'
        : 'N/A',
      icon: Brain,
      color: 'bg-purple-500',
    },
    {
      title: 'Flashcards Due',
      value: stats?.flashcardsDue || '0',
      icon: CreditCard,
      color: 'bg-orange-500',
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-display font-bold text-gray-900 dark:text-white">
          Dashboard
        </h1>
        <p className="text-gray-600 dark:text-gray-400 mt-1">
          Welcome back! Here's your study overview
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {statCards.map((stat, index) => (
          <div key={index} className="card p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">{stat.title}</p>
                <p className="text-3xl font-bold text-gray-900 dark:text-white mt-2">
                  {stat.value}
                </p>
              </div>
              <div className={`${stat.color} w-12 h-12 rounded-xl flex items-center justify-center`}>
                <stat.icon className="w-6 h-6 text-white" />
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card p-6">
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
            Quick Actions
          </h2>
          <div className="space-y-3">
            <Link
              to="/notes"
              className="block p-4 rounded-lg bg-gray-50 dark:bg-gray-700 hover:bg-gray-100 dark:hover:bg-gray-600 transition-colors"
            >
              <div className="flex items-center space-x-3">
                <BookOpen className="w-5 h-5 text-primary-600 dark:text-primary-400" />
                <span className="font-medium text-gray-900 dark:text-white">Create Note</span>
              </div>
            </Link>
            <Link
              to="/quizzes"
              className="block p-4 rounded-lg bg-gray-50 dark:bg-gray-700 hover:bg-gray-100 dark:hover:bg-gray-600 transition-colors"
            >
              <div className="flex items-center space-x-3">
                <Brain className="w-5 h-5 text-purple-600 dark:text-purple-400" />
                <span className="font-medium text-gray-900 dark:text-white">Take Quiz</span>
              </div>
            </Link>
            <Link
              to="/flashcards"
              className="block p-4 rounded-lg bg-gray-50 dark:bg-gray-700 hover:bg-gray-100 dark:hover:bg-gray-600 transition-colors"
            >
              <div className="flex items-center space-x-3">
                <CreditCard className="w-5 h-5 text-orange-600 dark:text-orange-400" />
                <span className="font-medium text-gray-900 dark:text-white">Review Flashcards</span>
              </div>
            </Link>
          </div>
        </div>

        <div className="card p-6">
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
            Study Progress
          </h2>
          <div className="space-y-4">
            <div>
              <div className="flex justify-between text-sm mb-2">
                <span className="text-gray-600 dark:text-gray-400">Weekly Goal</span>
                <span className="font-medium text-gray-900 dark:text-white">
                  {parseFloat(stats?.studyStats?.hours_this_week || 0).toFixed(1)} / 20 hrs
                </span>
              </div>
              <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                <div
                  className="bg-primary-600 h-2 rounded-full transition-all duration-300"
                  style={{
                    width: `${Math.min((parseFloat(stats?.studyStats?.hours_this_week || 0) / 20) * 100, 100)}%`,
                  }}
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DashboardPage;
