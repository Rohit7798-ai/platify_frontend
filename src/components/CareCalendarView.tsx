import React, { useState, useEffect } from 'react';
import { useTheme } from '../context/ThemeContext';
import { useCollection } from '../hooks/usePlantify';
import { PlantItem } from '../types';

export interface CareTask {
  id: string;
  plantName: string;
  plantImage?: string;
  taskType: 'water' | 'mist' | 'fertilize' | 'prune' | 'repot' | 'rotate';
  dueDate: string; // YYYY-MM-DD
  completed: boolean;
  completedAt?: string;
  frequencyDays?: number;
  notes?: string;
}

const INITIAL_TASKS: CareTask[] = [
  {
    id: 'task-1',
    plantName: 'Monstera Deliciosa',
    plantImage: 'https://images.unsplash.com/photo-1614594975525-e45190c55d0b?w=400&auto=format&fit=crop&q=80',
    taskType: 'water',
    dueDate: new Date().toISOString().split('T')[0], // Today
    completed: false,
    frequencyDays: 7,
    notes: 'Water thoroughly until it drains'
  },
  {
    id: 'task-2',
    plantName: 'Golden Pothos',
    plantImage: 'https://images.unsplash.com/photo-1596547609652-9cf5d8d76921?w=400&auto=format&fit=crop&q=80',
    taskType: 'mist',
    dueDate: new Date().toISOString().split('T')[0], // Today
    completed: true,
    frequencyDays: 3,
    notes: 'Mist leaves for high humidity'
  },
  {
    id: 'task-3',
    plantName: 'Snake Plant',
    plantImage: 'https://images.unsplash.com/photo-1593482892290-f54927ae1bf6?w=400&auto=format&fit=crop&q=80',
    taskType: 'fertilize',
    dueDate: new Date(Date.now() + 86400000).toISOString().split('T')[0], // Tomorrow
    completed: false,
    frequencyDays: 30,
    notes: 'Use liquid balanced fertilizer'
  },
  {
    id: 'task-4',
    plantName: 'Fiddle Leaf Fig',
    plantImage: 'https://images.unsplash.com/photo-1545241047-6083a3684587?w=400&auto=format&fit=crop&q=80',
    taskType: 'rotate',
    dueDate: new Date(Date.now() + 172800000).toISOString().split('T')[0], // Day after tomorrow
    completed: false,
    frequencyDays: 14,
    notes: 'Quarter turn towards light source'
  },
  {
    id: 'task-5',
    plantName: 'Peace Lily',
    plantImage: 'https://images.unsplash.com/photo-1592150621744-aca64f48394a?w=400&auto=format&fit=crop&q=80',
    taskType: 'prune',
    dueDate: new Date(Date.now() + 259200000).toISOString().split('T')[0], // In 3 days
    completed: false,
    frequencyDays: 21,
    notes: 'Remove yellowing lower foliage'
  }
];

const TASK_CONFIG = {
  water: { label: 'Watering', icon: 'water_drop', color: 'text-blue-500 bg-blue-50 dark:bg-blue-950/40 border-blue-200 dark:border-blue-900', badge: '💦' },
  mist: { label: 'Misting', icon: 'humidity_mid', color: 'text-teal-500 bg-teal-50 dark:bg-teal-950/40 border-teal-200 dark:border-teal-900', badge: '🌿' },
  fertilize: { label: 'Fertilizing', icon: 'science', color: 'text-amber-500 bg-amber-50 dark:bg-amber-950/40 border-amber-200 dark:border-amber-900', badge: '🧪' },
  prune: { label: 'Pruning', icon: 'content_cut', color: 'text-purple-500 bg-purple-50 dark:bg-purple-950/40 border-purple-200 dark:border-purple-900', badge: '✂️' },
  repot: { label: 'Repotting', icon: 'potted_plant', color: 'text-orange-500 bg-orange-50 dark:bg-orange-950/40 border-orange-200 dark:border-orange-900', badge: '🪴' },
  rotate: { label: 'Rotation', icon: 'sync', color: 'text-emerald-500 bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-900', badge: '🔄' }
};

export const CareCalendarView: React.FC<{ onBack?: () => void }> = ({ onBack }) => {
  const { isDarkMode, toggleDarkMode } = useTheme();
  const { data: collectionData } = useCollection();

  const [tasks, setTasks] = useState<CareTask[]>(() => {
    try {
      const saved = localStorage.getItem('plantify_care_schedule');
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.error(e);
    }
    return INITIAL_TASKS;
  });

  // Today ISO date
  const todayStr = new Date().toISOString().split('T')[0];
  const [selectedDate, setSelectedDate] = useState<string>(todayStr);
  const [filterType, setFilterType] = useState<'all' | 'pending' | 'completed'>('all');
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [showToast, setShowToast] = useState<string | null>(null);

  // Form state for adding custom task
  const [newPlantName, setNewPlantName] = useState('');
  const [newTaskType, setNewTaskType] = useState<CareTask['taskType']>('water');
  const [newDueDate, setNewDueDate] = useState(todayStr);
  const [newNotes, setNewNotes] = useState('');

  useEffect(() => {
    try {
      localStorage.setItem('plantify_care_schedule', JSON.stringify(tasks));
    } catch (e) {
      console.error(e);
    }
  }, [tasks]);

  const triggerToast = (msg: string) => {
    setShowToast(msg);
    setTimeout(() => setShowToast(null), 2500);
  };

  // Generate 7-day date strip (3 days before today, today, 3 days after)
  const daysList = Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - 2 + i);
    const iso = d.toISOString().split('T')[0];
    const dayName = d.toLocaleDateString('en-US', { weekday: 'short' });
    const dayNum = d.getDate();
    const isToday = iso === todayStr;
    return { iso, dayName, dayNum, isToday, dateObj: d };
  });

  const toggleTaskComplete = (taskId: string) => {
    setTasks(prev => prev.map(t => {
      if (t.id === taskId) {
        const nextState = !t.completed;
        if (nextState) {
          triggerToast(`Completed care for ${t.plantName}! 🌱`);
        }
        return {
          ...t,
          completed: nextState,
          completedAt: nextState ? new Date().toISOString() : undefined
        };
      }
      return t;
    }));
  };

  const handleAddTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPlantName.trim()) return;

    // Check if plant exists in user collection to grab image
    const userPlant = collectionData?.plants?.find(p => p.name.toLowerCase() === newPlantName.toLowerCase());

    const newTask: CareTask = {
      id: `task-${Date.now()}`,
      plantName: newPlantName.trim(),
      plantImage: userPlant?.image || 'https://images.unsplash.com/photo-1545241047-6083a3684587?w=400&auto=format&fit=crop&q=80',
      taskType: newTaskType,
      dueDate: newDueDate,
      completed: false,
      notes: newNotes.trim() || undefined
    };

    setTasks([newTask, ...tasks]);
    setIsAddOpen(false);
    setNewPlantName('');
    setNewNotes('');
    triggerToast(`Scheduled ${TASK_CONFIG[newTaskType].label} task! 📅`);
  };

  const handleDeleteTask = (taskId: string) => {
    setTasks(tasks.filter(t => t.id !== taskId));
    triggerToast('Task removed');
  };

  // Tasks filtered for selected date & type
  const dayTasks = tasks.filter(t => t.dueDate === selectedDate);
  const filteredTasks = dayTasks.filter(t => {
    if (filterType === 'pending') return !t.completed;
    if (filterType === 'completed') return t.completed;
    return true;
  });

  // Calculate Today's Stats
  const todayTasks = tasks.filter(t => t.dueDate === todayStr);
  const todayCompleted = todayTasks.filter(t => t.completed).length;
  const todayProgress = todayTasks.length > 0 ? Math.round((todayCompleted / todayTasks.length) * 100) : 100;

  const myCollection = collectionData?.plants || [];

  return (
    <div className="relative flex min-h-screen w-full flex-col overflow-x-hidden bg-background-light dark:bg-background-dark pb-28 select-none">
      {/* Sticky Header */}
      <div className="sticky top-0 z-20 flex items-center justify-between bg-background-light/95 dark:bg-background-dark/95 px-4 py-3 backdrop-blur-md border-b border-black/5 dark:border-white/5">
        <div className="flex items-center gap-2">
          {onBack && (
            <button 
              onClick={onBack}
              className="p-2 rounded-full hover:bg-black/5 dark:hover:bg-white/10 text-text-primary dark:text-white transition-colors"
            >
              <span className="material-symbols-outlined">arrow_back</span>
            </button>
          )}
          <div>
            <h1 className="text-xl font-bold font-display text-forest dark:text-white flex items-center gap-2">
              <span>📅 Care Calendar</span>
            </h1>
            <p className="text-xs text-text-secondary dark:text-gray-400">Track & schedule daily plant routines</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={toggleDarkMode}
            className="size-9 rounded-full bg-white dark:bg-white/10 shadow-subtle dark:shadow-subtle-dark flex items-center justify-center text-forest dark:text-amber-300 hover:scale-105 active:scale-95 transition-all"
          >
            <span className="material-symbols-outlined text-xl">{isDarkMode ? 'light_mode' : 'dark_mode'}</span>
          </button>
          <button
            onClick={() => setIsAddOpen(true)}
            className="px-3 py-1.5 rounded-full bg-forest text-white font-medium text-xs shadow-md flex items-center gap-1 active:scale-95 transition-all"
          >
            <span className="material-symbols-outlined text-sm">add</span> Schedule
          </button>
        </div>
      </div>

      <main className="p-4 max-w-2xl mx-auto w-full flex flex-col gap-5">
        {/* Progress Overview Card */}
        <div className="bg-gradient-to-r from-emerald-600 to-teal-700 text-white rounded-2xl p-4 shadow-md flex items-center justify-between relative overflow-hidden">
          <div className="absolute -right-6 -bottom-6 size-32 rounded-full bg-white/10 pointer-events-none" />
          <div className="flex flex-col gap-1 relative z-10">
            <span className="text-xs font-semibold text-emerald-100 uppercase tracking-wider">Today's Care Score</span>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-black font-display">{todayCompleted} / {todayTasks.length} Done</span>
              <span className="text-xs text-emerald-200">({todayProgress}%)</span>
            </div>
            <p className="text-xs text-emerald-100/90 mt-0.5">
              {todayProgress === 100 ? '🎉 All plants cared for today!' : 'Keep your greenery happy and hydrated!'}
            </p>
          </div>

          <div className="relative z-10 size-14 rounded-full border-4 border-white/30 flex items-center justify-center bg-white/10 font-bold text-sm">
            {todayProgress}%
          </div>
        </div>

        {/* 7-Day Interactive Scrollable Date Strip */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
          {daysList.map((day) => {
            const isSelected = selectedDate === day.iso;
            const taskCount = tasks.filter(t => t.dueDate === day.iso).length;
            const pendingCount = tasks.filter(t => t.dueDate === day.iso && !t.completed).length;

            return (
              <button
                key={day.iso}
                onClick={() => setSelectedDate(day.iso)}
                className={`flex flex-col items-center justify-center min-w-[62px] py-2.5 px-2 rounded-2xl transition-all border relative ${
                  isSelected
                    ? 'bg-forest text-white border-forest shadow-md scale-105'
                    : 'bg-white dark:bg-zinc-800 text-gray-700 dark:text-gray-300 border-gray-200 dark:border-zinc-700 hover:border-forest/50'
                }`}
              >
                {day.isToday && (
                  <span className={`text-[9px] font-bold uppercase tracking-wider mb-0.5 ${isSelected ? 'text-emerald-200' : 'text-forest dark:text-emerald-400'}`}>
                    Today
                  </span>
                )}
                <span className="text-xs font-medium opacity-80">{day.dayName}</span>
                <span className="text-base font-bold font-display mt-0.5">{day.dayNum}</span>

                {/* Dot / Badge indicator */}
                {taskCount > 0 && (
                  <div className="flex items-center gap-0.5 mt-1">
                    {pendingCount > 0 ? (
                      <span className={`size-1.5 rounded-full ${isSelected ? 'bg-amber-300' : 'bg-amber-500'}`} />
                    ) : (
                      <span className={`size-1.5 rounded-full ${isSelected ? 'bg-emerald-200' : 'bg-emerald-500'}`} />
                    )}
                  </div>
                )}
              </button>
            );
          })}
        </div>

        {/* Filter Pills */}
        <div className="flex items-center justify-between border-b border-gray-100 dark:border-zinc-800 pb-2">
          <h3 className="text-sm font-bold text-text-primary dark:text-white flex items-center gap-2">
            <span>Tasks for {selectedDate === todayStr ? 'Today' : selectedDate}</span>
            <span className="text-xs font-normal text-text-secondary dark:text-gray-400">({filteredTasks.length})</span>
          </h3>

          <div className="flex items-center gap-1 bg-gray-100 dark:bg-zinc-800 p-0.5 rounded-xl text-xs">
            {(['all', 'pending', 'completed'] as const).map((type) => (
              <button
                key={type}
                onClick={() => setFilterType(type)}
                className={`px-2.5 py-1 rounded-lg capitalize font-medium transition-all ${
                  filterType === type
                    ? 'bg-white dark:bg-zinc-700 text-forest dark:text-white shadow-xs'
                    : 'text-gray-500 dark:text-gray-400'
                }`}
              >
                {type}
              </button>
            ))}
          </div>
        </div>

        {/* Task List */}
        <div className="flex flex-col gap-3">
          {filteredTasks.length === 0 ? (
            <div className="bg-white dark:bg-zinc-800 rounded-2xl p-8 text-center border border-gray-100 dark:border-zinc-700 flex flex-col items-center gap-2">
              <span className="material-symbols-outlined text-4xl text-forest/40 dark:text-sage/40">task_alt</span>
              <p className="font-semibold text-sm text-text-primary dark:text-white">No tasks found</p>
              <p className="text-xs text-text-secondary dark:text-gray-400 max-w-xs">
                {filterType === 'completed'
                  ? 'No tasks completed yet for this day.'
                  : 'All quiet! Tap "+ Schedule" to set up a new plant care reminder.'}
              </p>
            </div>
          ) : (
            filteredTasks.map((task) => {
              const cfg = TASK_CONFIG[task.taskType];

              return (
                <div
                  key={task.id}
                  className={`bg-white dark:bg-zinc-800 rounded-2xl p-3.5 border transition-all flex items-center justify-between gap-3 shadow-subtle dark:shadow-none ${
                    task.completed
                      ? 'border-emerald-200 dark:border-emerald-950/60 bg-emerald-50/30 dark:bg-emerald-950/10 opacity-75'
                      : 'border-gray-100 dark:border-zinc-700'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    {/* Checkbox */}
                    <button
                      onClick={() => toggleTaskComplete(task.id)}
                      className={`size-8 rounded-full border flex items-center justify-center transition-all shrink-0 ${
                        task.completed
                          ? 'bg-emerald-500 border-emerald-500 text-white shadow-xs'
                          : 'border-gray-300 dark:border-zinc-600 hover:border-forest text-transparent'
                      }`}
                    >
                      <span className="material-symbols-outlined text-base">check</span>
                    </button>

                    {/* Plant Thumbnail */}
                    {task.plantImage && (
                      <img
                        src={task.plantImage}
                        alt={task.plantName}
                        className="size-11 rounded-xl object-cover border border-gray-100 dark:border-zinc-700 shrink-0"
                      />
                    )}

                    {/* Task Info */}
                    <div className="flex flex-col">
                      <div className="flex items-center gap-1.5">
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-md border flex items-center gap-1 ${cfg.color}`}>
                          <span>{cfg.badge}</span>
                          <span>{cfg.label}</span>
                        </span>
                        {task.notes && (
                          <span className="text-[10px] text-gray-400 dark:text-gray-500 italic truncate max-w-[120px]">
                            {task.notes}
                          </span>
                        )}
                      </div>

                      <h4 className={`font-bold text-sm text-text-primary dark:text-white mt-1 ${task.completed ? 'line-through text-gray-400 dark:text-gray-500' : ''}`}>
                        {task.plantName}
                      </h4>
                    </div>
                  </div>

                  {/* Actions */}
                  <button
                    onClick={() => handleDeleteTask(task.id)}
                    className="p-1 text-gray-400 hover:text-red-500 transition-colors"
                    title="Delete task"
                  >
                    <span className="material-symbols-outlined text-lg">delete</span>
                  </button>
                </div>
              );
            })
          )}
        </div>
      </main>

      {/* Schedule Task Modal */}
      {isAddOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4 animate-fade-in">
          <form
            onSubmit={handleAddTask}
            className="bg-white dark:bg-zinc-800 w-full max-w-md rounded-t-3xl sm:rounded-3xl p-5 flex flex-col gap-4 shadow-2xl animate-spring-in"
          >
            <div className="flex items-center justify-between pb-2 border-b border-gray-100 dark:border-zinc-700">
              <h3 className="font-bold text-lg text-text-primary dark:text-white flex items-center gap-2">
                <span>📅 Schedule Care Task</span>
              </h3>
              <button
                type="button"
                onClick={() => setIsAddOpen(false)}
                className="p-1 rounded-full hover:bg-black/5 dark:hover:bg-white/10 text-gray-500"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>

            {/* Select Plant */}
            <div>
              <label className="text-xs font-bold text-text-secondary dark:text-gray-400 block mb-1">Plant Name</label>
              {myCollection.length > 0 ? (
                <select
                  value={newPlantName}
                  onChange={(e) => setNewPlantName(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-gray-200 dark:border-zinc-700 bg-gray-50 dark:bg-zinc-900 text-sm font-medium text-text-primary dark:text-white focus:outline-none focus:border-forest"
                  required
                >
                  <option value="">Select a plant...</option>
                  {myCollection.map((p: PlantItem) => (
                    <option key={p.id} value={p.name}>{p.name}</option>
                  ))}
                  <option value="Monstera Deliciosa">Monstera Deliciosa</option>
                  <option value="Golden Pothos">Golden Pothos</option>
                  <option value="Snake Plant">Snake Plant</option>
                  <option value="Peace Lily">Peace Lily</option>
                </select>
              ) : (
                <input
                  type="text"
                  placeholder="e.g. Monstera, Pothos, Snake Plant"
                  value={newPlantName}
                  onChange={(e) => setNewPlantName(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-gray-200 dark:border-zinc-700 bg-gray-50 dark:bg-zinc-900 text-sm text-text-primary dark:text-white focus:outline-none focus:border-forest"
                  required
                />
              )}
            </div>

            {/* Select Task Type */}
            <div>
              <label className="text-xs font-bold text-text-secondary dark:text-gray-400 block mb-1.5">Care Type</label>
              <div className="grid grid-cols-3 gap-2">
                {(Object.keys(TASK_CONFIG) as Array<keyof typeof TASK_CONFIG>).map((key) => {
                  const cfg = TASK_CONFIG[key];
                  const isSel = newTaskType === key;

                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setNewTaskType(key)}
                      className={`py-2 px-2 rounded-xl text-xs font-semibold border flex items-center justify-center gap-1 transition-all ${
                        isSel
                          ? 'bg-forest text-white border-forest shadow-xs'
                          : 'bg-gray-50 dark:bg-zinc-900 text-gray-700 dark:text-gray-300 border-gray-200 dark:border-zinc-700'
                      }`}
                    >
                      <span>{cfg.badge}</span>
                      <span>{cfg.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Select Due Date */}
            <div>
              <label className="text-xs font-bold text-text-secondary dark:text-gray-400 block mb-1">Due Date</label>
              <input
                type="date"
                value={newDueDate}
                onChange={(e) => setNewDueDate(e.target.value)}
                className="w-full p-2.5 rounded-xl border border-gray-200 dark:border-zinc-700 bg-gray-50 dark:bg-zinc-900 text-sm font-medium text-text-primary dark:text-white focus:outline-none focus:border-forest"
                required
              />
            </div>

            {/* Optional Notes */}
            <div>
              <label className="text-xs font-bold text-text-secondary dark:text-gray-400 block mb-1">Care Notes (Optional)</label>
              <input
                type="text"
                placeholder="e.g. Water thoroughly, add liquid fertilizer"
                value={newNotes}
                onChange={(e) => setNewNotes(e.target.value)}
                className="w-full p-2.5 rounded-xl border border-gray-200 dark:border-zinc-700 bg-gray-50 dark:bg-zinc-900 text-sm text-text-primary dark:text-white focus:outline-none focus:border-forest"
              />
            </div>

            <button
              type="submit"
              className="w-full py-3 rounded-xl bg-forest text-white font-bold text-sm shadow-md hover:bg-forest/90 active:scale-95 transition-all mt-2"
            >
              Add to Schedule
            </button>
          </form>
        </div>
      )}

      {/* Floating Notification Toast */}
      {showToast && (
        <div className="fixed bottom-24 left-1/2 -translate-x-1/2 z-50 bg-forest text-white px-4 py-2 rounded-full text-xs font-semibold shadow-lg animate-bounce">
          {showToast}
        </div>
      )}
    </div>
  );
};

export default CareCalendarView;
