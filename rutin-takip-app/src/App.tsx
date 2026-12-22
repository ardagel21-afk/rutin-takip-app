import { useState, useEffect } from 'react';
import { Navbar } from './components/common/Navbar';
import { Footer } from './components/common/Footer';
import { AuthScreen } from './components/auth/AuthScreen';
import { DashboardView } from './components/dashboard/DashboardView';
import { AddActivityModal } from './components/dashboard/AddActivityModal';
import { FriendFeedView } from './components/feed/FriendFeedView';
import { DuelsView } from './components/duels/DuelsView';
import { StatsView } from './components/stats/StatsView';
import { UsersView } from './components/users/UsersView';
import { NutritionView } from './components/nutrition/NutritionView';
import { ArchiveView } from './components/archive/ArchiveView';
import { storageService } from './services/storageService';
import { User, Activity, TabType, Duel, NutritionMealLog, FriendRequest, DailyArchive } from './types';

export function App() {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [currentUser, setCurrentUser] = useState<User>(storageService.getCurrentUser());
  const [allUsers, setAllUsers] = useState<User[]>(storageService.getRegisteredUsers());
  const [activities, setActivities] = useState<Activity[]>(storageService.getActivities());
  const [nutritionLogs, setNutritionLogs] = useState<NutritionMealLog[]>(storageService.getNutritionLogs());
  const [duels, setDuels] = useState<Duel[]>(storageService.getDuels());
  const [friendRequests, setFriendRequests] = useState<FriendRequest[]>(storageService.getFriendRequests());
  const [archives, setArchives] = useState<DailyArchive[]>(storageService.getArchives());
  
  const [activeTab, setActiveTab] = useState<TabType>('dashboard');
  const [isAddModalOpen, setIsAddModalOpen] = useState<boolean>(false);

  // Sync state & check midnight auto-reset on mount & timer
  const refreshState = () => {
    storageService.checkAndPerformMidnightReset();
    const registered = storageService.getRegisteredUsers();
    setAllUsers(registered);
    const curr = storageService.getCurrentUser();
    setCurrentUser(curr);
    setActivities(storageService.getActivities());
    setNutritionLogs(storageService.getNutritionLogs());
    setDuels(storageService.getDuels());
    setFriendRequests(storageService.getFriendRequests());
    setArchives(storageService.getArchives());
  };

  useEffect(() => {
    const authStatus = storageService.isAuthenticated();
    setIsAuthenticated(authStatus);
    refreshState();

    // Auto-sync with cloud database on load
    storageService.syncAllWithCloud().then(() => {
      refreshState();
    });

    // Check for midnight 00:00 date rollover every 30 seconds
    const timer = setInterval(() => {
      refreshState();
    }, 30000);

    return () => clearInterval(timer);
  }, []);

  // Auth Handlers
  const handleLoginSuccess = (user: User) => {
    storageService.setAuthenticated(true);
    storageService.updateCurrentUser(user);
    setCurrentUser(user);
    refreshState();
    setIsAuthenticated(true);
  };

  const handleLogout = () => {
    storageService.setAuthenticated(false);
    setIsAuthenticated(false);
  };

  const handleSwitchUser = () => {
    const registered = storageService.getRegisteredUsers();
    const other = registered.find((u) => u.id !== currentUser.id) || registered[0];
    const newActiveUser = storageService.switchActiveUser(other.id);
    setCurrentUser(newActiveUser);
    refreshState();
  };

  // Activity Handler
  const handleAddActivity = (activityData: Omit<Activity, 'id' | 'createdAt' | 'kudos' | 'comments'>) => {
    storageService.addActivity(activityData);
    refreshState();
    setIsAddModalOpen(false);
  };

  // Nutrition Meal Handler
  const handleAddNutritionMeal = (mealData: {
    mealType: NutritionMealLog['mealType'];
    description: string;
    calories: number;
    proteinGrams: number;
    carbsGrams: number;
    fatGrams: number;
    healthScore: number;
    aiAnalysis: string;
  }) => {
    storageService.addNutritionLog(mealData);
    refreshState();
  };

  const handleToggleKudos = (activityId: string, emoji: string) => {
    const updated = storageService.toggleKudos(activityId, emoji);
    setActivities(updated);
  };

  const handleAddComment = (activityId: string, text: string) => {
    const updated = storageService.addComment(activityId, text);
    setActivities(updated);
  };

  const handleAddDuel = (duelData: Omit<Duel, 'id' | 'createdAt' | 'status'>) => {
    const updated = storageService.addDuel(duelData);
    setDuels(updated);
  };

  const handleChallengeUserDuel = (targetUser: User) => {
    setActiveTab('duels');
    handleAddDuel({
      creatorId: currentUser.id,
      creatorName: `${currentUser.name} vs ${targetUser.name}`,
      category: 'fitness',
      targetGoal: 100,
      reward: 'Düello İddiası 🏆',
    });
  };

  // Friendship Handlers
  const handleSendFriendRequest = (toUserId: string) => {
    const updated = storageService.sendFriendRequest(toUserId);
    setFriendRequests(updated);
  };

  const handleAcceptFriendRequest = (requestId: string) => {
    const res = storageService.acceptFriendRequest(requestId);
    setFriendRequests(res.requests);
    setCurrentUser(res.currentUser);
    refreshState();
  };

  const handleDeclineFriendRequest = (requestId: string) => {
    const updated = storageService.declineFriendRequest(requestId);
    setFriendRequests(updated);
  };

  if (!isAuthenticated) {
    return <AuthScreen onLoginSuccess={handleLoginSuccess} />;
  }

  const friendUser = allUsers.find(u => (currentUser.friends || []).includes(u.id)) || allUsers.find(u => u.id !== currentUser.id);

  return (
    <div className="min-h-screen flex flex-col bg-[#06080D] text-slate-100 font-sans">
      
      {/* Top Navigation Bar */}
      <Navbar
        currentUser={currentUser}
        friendUser={friendUser}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onOpenAddModal={() => setIsAddModalOpen(true)}
        onSwitchUser={handleSwitchUser}
        onLogout={handleLogout}
        friendRequests={friendRequests}
        onAcceptFriendRequest={handleAcceptFriendRequest}
        onDeclineFriendRequest={handleDeclineFriendRequest}
      />

      {/* Main Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-8">
        {activeTab === 'dashboard' && (
          <DashboardView
            currentUser={currentUser}
            friendUser={friendUser}
            activities={activities}
            onOpenAddModal={() => setIsAddModalOpen(true)}
          />
        )}

        {activeTab === 'feed' && (
          <FriendFeedView
            currentUser={currentUser}
            activities={activities}
            onToggleKudos={handleToggleKudos}
            onAddComment={handleAddComment}
            onNavigateToUsers={() => setActiveTab('users')}
          />
        )}

        {activeTab === 'users' && (
          <UsersView
            currentUser={currentUser}
            allUsers={allUsers}
            activities={activities}
            nutritionLogs={nutritionLogs}
            friendRequests={friendRequests}
            onToggleKudos={handleToggleKudos}
            onAddComment={handleAddComment}
            onChallengeDuel={handleChallengeUserDuel}
            onSendFriendRequest={handleSendFriendRequest}
            onAcceptFriendRequest={handleAcceptFriendRequest}
            onDeclineFriendRequest={handleDeclineFriendRequest}
          />
        )}

        {activeTab === 'nutrition' && (
          <NutritionView
            currentUser={currentUser}
            nutritionLogs={nutritionLogs}
            onAddMeal={handleAddNutritionMeal}
          />
        )}

        {activeTab === 'duels' && (
          <DuelsView
            currentUser={currentUser}
            duels={duels}
            onAddDuel={handleAddDuel}
          />
        )}

        {activeTab === 'stats' && (
          <StatsView
            currentUser={currentUser}
            allUsers={allUsers}
            activities={activities}
            nutritionLogs={nutritionLogs}
            onRefreshState={refreshState}
          />
        )}

        {activeTab === 'archive' && (
          <ArchiveView
            currentUser={currentUser}
            archives={archives}
          />
        )}
      </main>

      <Footer />

      {/* Add Activity Modal */}
      {isAddModalOpen && (
        <AddActivityModal
          currentUser={currentUser}
          isOpen={isAddModalOpen}
          onClose={() => setIsAddModalOpen(false)}
          onAddActivity={handleAddActivity}
        />
      )}

    </div>
  );
}

