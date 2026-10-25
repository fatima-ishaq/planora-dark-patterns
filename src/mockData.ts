import { UserProfile, SubscriptionInfo, ProjectItem, TaskItem } from './types';
import { getMockDateOffsets } from './utils/date';

export function getInitialMockData() {
  const dates = getMockDateOffsets();

  const user: UserProfile = {
    name: 'Jordan Taylor',
    email: 'jordan.taylor@example.com',
    role: 'Product Lead',
    workspaceName: 'Taylor Studio',
    avatarInitials: 'JT',
  };

  const subscription: SubscriptionInfo = {
    planName: 'Pro (Free Trial)',
    status: 'trial_active',
    trialStartedFormatted: dates.trialStartDateFormatted,
    trialEndsFormatted: dates.trialEndDateFormatted,
    daysRemaining: dates.daysRemaining,
    monthlyAmount: '$12.00',
    firstChargeDateFormatted: dates.trialEndDateFormatted,
  };

  const projects: ProjectItem[] = [
    {
      id: 'proj-website-redesign',
      name: 'Website Redesign',
      category: 'Design & Engineering',
      taskCount: 11,
      completedTasks: 7,
      colorDot: '#8B7FD9', // Muted lavender
      lastUpdated: 'Today at 9:15 AM',
    },
    {
      id: 'proj-mobile-app-beta',
      name: 'Mobile App Beta',
      category: 'Product Development',
      taskCount: 8,
      completedTasks: 5,
      colorDot: '#7FB89A', // Sage green
      lastUpdated: 'Yesterday',
    },
    {
      id: 'proj-q4-marketing-campaign',
      name: 'Q4 Marketing Campaign',
      category: 'Growth & Content',
      taskCount: 5,
      completedTasks: 2,
      colorDot: '#E39B7D', // Pastel warm terracotta
      lastUpdated: '3 days ago',
    },
  ];

  const tasks: TaskItem[] = [
    // 11 tasks for Website Redesign
    { id: 'task-1', projectId: 'proj-website-redesign', projectName: 'Website Redesign', title: 'Audit existing navigation and menu structure', status: 'completed', priority: 'medium', dueDate: '18 Oct 2026' },
    { id: 'task-2', projectId: 'proj-website-redesign', projectName: 'Website Redesign', title: 'Prepare wireframes for responsive homepage', status: 'completed', priority: 'high', dueDate: '19 Oct 2026' },
    { id: 'task-3', projectId: 'proj-website-redesign', projectName: 'Website Redesign', title: 'Review WCAG AA contrast for color tokens', status: 'completed', priority: 'high', dueDate: '20 Oct 2026' },
    { id: 'task-4', projectId: 'proj-website-redesign', projectName: 'Website Redesign', title: 'Design component library in Figma', status: 'completed', priority: 'medium', dueDate: '21 Oct 2026' },
    { id: 'task-5', projectId: 'proj-website-redesign', projectName: 'Website Redesign', title: 'Export SVGs and typography assets', status: 'completed', priority: 'low', dueDate: '22 Oct 2026' },
    { id: 'task-6', projectId: 'proj-website-redesign', projectName: 'Website Redesign', title: 'Implement layout grid and sidebar responsive breakpoints', status: 'completed', priority: 'medium', dueDate: '23 Oct 2026' },
    { id: 'task-7', projectId: 'proj-website-redesign', projectName: 'Website Redesign', title: 'Integrate unified header search', status: 'completed', priority: 'low', dueDate: '24 Oct 2026' },
    { id: 'task-8', projectId: 'proj-website-redesign', projectName: 'Website Redesign', title: 'Build interactive settings and billing screens', status: 'in_progress', priority: 'high', dueDate: '25 Oct 2026' },
    { id: 'task-9', projectId: 'proj-website-redesign', projectName: 'Website Redesign', title: 'Refine modal dialog focus trapping', status: 'todo', priority: 'medium', dueDate: '26 Oct 2026' },
    { id: 'task-10', projectId: 'proj-website-redesign', projectName: 'Website Redesign', title: 'Run cross-browser performance benchmarks', status: 'todo', priority: 'low', dueDate: '27 Oct 2026' },
    { id: 'task-11', projectId: 'proj-website-redesign', projectName: 'Website Redesign', title: 'Deploy staging preview for usability testing', status: 'todo', priority: 'high', dueDate: '28 Oct 2026' },

    // 8 tasks for Mobile App Beta
    { id: 'task-12', projectId: 'proj-mobile-app-beta', projectName: 'Mobile App Beta', title: 'Finalize bottom navigation bar icons', status: 'completed', priority: 'medium', dueDate: '17 Oct 2026' },
    { id: 'task-13', projectId: 'proj-mobile-app-beta', projectName: 'Mobile App Beta', title: 'Connect local push notification handlers', status: 'completed', priority: 'high', dueDate: '19 Oct 2026' },
    { id: 'task-14', projectId: 'proj-mobile-app-beta', projectName: 'Mobile App Beta', title: 'Implement offline task cache synchronization', status: 'completed', priority: 'high', dueDate: '21 Oct 2026' },
    { id: 'task-15', projectId: 'proj-mobile-app-beta', projectName: 'Mobile App Beta', title: 'Optimize list rendering for long task lists', status: 'completed', priority: 'medium', dueDate: '22 Oct 2026' },
    { id: 'task-16', projectId: 'proj-mobile-app-beta', projectName: 'Mobile App Beta', title: 'Set up TestFlight external beta group', status: 'completed', priority: 'low', dueDate: '23 Oct 2026' },
    { id: 'task-17', projectId: 'proj-mobile-app-beta', projectName: 'Mobile App Beta', title: 'Resolve gesture conflict on swipeable cards', status: 'in_progress', priority: 'high', dueDate: '25 Oct 2026' },
    { id: 'task-18', projectId: 'proj-mobile-app-beta', projectName: 'Mobile App Beta', title: 'Verify dark mode contrast ratios', status: 'todo', priority: 'low', dueDate: '26 Oct 2026' },
    { id: 'task-19', projectId: 'proj-mobile-app-beta', projectName: 'Mobile App Beta', title: 'Collect initial feedback from pilot testers', status: 'todo', priority: 'medium', dueDate: '28 Oct 2026' },

    // 5 tasks for Q4 Marketing Campaign
    { id: 'task-20', projectId: 'proj-q4-marketing-campaign', projectName: 'Q4 Marketing Campaign', title: 'Draft product announcement copy', status: 'completed', priority: 'medium', dueDate: '20 Oct 2026' },
    { id: 'task-21', projectId: 'proj-q4-marketing-campaign', projectName: 'Q4 Marketing Campaign', title: 'Coordinate email newsletter distribution', status: 'completed', priority: 'high', dueDate: '22 Oct 2026' },
    { id: 'task-22', projectId: 'proj-q4-marketing-campaign', projectName: 'Q4 Marketing Campaign', title: 'Create feature release screenshot assets', status: 'in_progress', priority: 'medium', dueDate: '25 Oct 2026' },
    { id: 'task-23', projectId: 'proj-q4-marketing-campaign', projectName: 'Q4 Marketing Campaign', title: 'Publish blog walkthrough on thoughtful software design', status: 'todo', priority: 'medium', dueDate: '27 Oct 2026' },
    { id: 'task-24', projectId: 'proj-q4-marketing-campaign', projectName: 'Q4 Marketing Campaign', title: 'Review campaign metrics and feedback', status: 'todo', priority: 'low', dueDate: '29 Oct 2026' },
  ];

  return { user, subscription, projects, tasks };
}
