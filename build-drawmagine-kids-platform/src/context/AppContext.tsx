import React, { createContext, useContext, useState } from 'react';
import confetti from 'canvas-confetti';

// ─────────────────────────────────────────────────────────────────────────────
// INTERFACES
// ─────────────────────────────────────────────────────────────────────────────

export interface ChildProfile {
  id: string;
  name: string;
  age: number;
  avatar: string;
  interests: string[];
  drawingStyle: string;      // e.g. "Pencil", "Markers", "Digital"
  experienceLevel: string;   // "Just starting", "Some practice", "Pretty good"
  points: number;
  streak: number;
  badges: string[];
  profileBorder: string;
  usernameColor: string;
  level: number;
  enrolledCourses: string[]; // course IDs purchased/enrolled
  completedLessons: string[]; // lesson IDs
}

export interface Post {
  id: string;
  childId: string;
  childName: string;
  avatar: string;
  image: string;
  title: string;
  caption: string;
  reactions: { love: number; fire: number; magical: number; impressive: number; keepGrowing: number };
  myReaction?: string;
  isChallenge: boolean;
  isReported: boolean;
  date: string;
}

export interface Instructor {
  id: string;
  name: string;
  avatar: string;
  bio: string;
  speciality: string;
  verified: boolean;
  totalStudents: number;
  rating: number;
  email: string;
}

export interface Lesson {
  id: string;
  courseId: string;
  title: string;
  description: string;
  videoUrl: string;   // YouTube embed URL
  duration: string;   // e.g. "12 mins"
  order: number;
  points: number;     // points awarded on completion
}

export interface Course {
  id: string;
  instructorId: string;
  instructorName: string;
  instructorAvatar: string;
  title: string;
  description: string;
  longDescription: string;
  level: 'Beginner' | 'Intermediate' | 'Advanced';
  category: string;
  price: number;          // USD — 0 = free
  thumbnail: string;
  rating: number;
  ratingCount: number;
  totalStudents: number;
  lessons: Lesson[];      // ordered lesson series
  tags: string[];
  published: boolean;
}

export interface PointTransaction {
  id: string;
  childId: string;
  amount: number;         // positive = earned, negative = spent
  reason: string;
  date: string;
}

export interface ParentAccount {
  email: string;
  name: string;
  password: string;
}

// ─────────────────────────────────────────────────────────────────────────────
// CONTEXT SHAPE
// ─────────────────────────────────────────────────────────────────────────────

interface AppContextType {
  // Auth / Mode
  userMode: 'landing' | 'parent' | 'child' | 'instructor';
  setUserMode: (m: 'landing' | 'parent' | 'child' | 'instructor') => void;
  parentAccount: ParentAccount | null;
  setParentAccount: (a: ParentAccount) => void;

  // Active selections
  activeChildId: string | null;
  setActiveChildId: (id: string | null) => void;
  activeInstructorId: string | null;
  setActiveInstructorId: (id: string | null) => void;

  // Parent controls
  safeMode: boolean;
  setSafeMode: (v: boolean) => void;
  allowMarketplace: boolean;
  setAllowMarketplace: (v: boolean) => void;

  // Children
  children: ChildProfile[];
  addChild: (child: Omit<ChildProfile, 'points' | 'streak' | 'badges' | 'profileBorder' | 'usernameColor' | 'level' | 'enrolledCourses' | 'completedLessons'>) => string;
  updateChildSurvey: (id: string, data: Partial<ChildProfile>) => void;
  addPoints: (childId: string, amount: number, reason: string) => void;
  spendPoints: (childId: string, amount: number, reason: string) => boolean;
  awardBadge: (childId: string, badge: string) => void;
  pointHistory: PointTransaction[];

  // Posts
  posts: Post[];
  addPost: (title: string, caption: string, image: string, isChallenge?: boolean) => void;
  reactToPost: (postId: string, reaction: keyof Post['reactions']) => void;
  reportPost: (postId: string) => void;

  // Instructors
  instructors: Instructor[];
  addInstructor: (inst: Omit<Instructor, 'id' | 'totalStudents' | 'rating'>) => string;

  // Courses & Lessons
  courses: Course[];
  addCourse: (course: Omit<Course, 'id' | 'totalStudents' | 'rating' | 'ratingCount' | 'published'>) => string;
  publishCourse: (id: string) => void;
  addLesson: (courseId: string, lesson: Omit<Lesson, 'id' | 'courseId'>) => void;
  enrollInCourse: (courseId: string) => void;   // adds to child's enrolledCourses
  completeLesson: (lessonId: string, courseId: string) => void;
  rateCourse: (courseId: string, stars: number) => void;

  // Purchase flow (courses need parent approval if paid)
  pendingPurchases: { courseId: string; childId: string; childName: string; title: string; price: number }[];
  requestEnroll: (courseId: string) => void;    // triggers approval if paid
  approveEnroll: (courseId: string, childId: string) => void;
  denyEnroll: (courseId: string, childId: string) => void;

  // Challenge
  activeChallenge: { title: string; description: string; deadline: string };
}

// ─────────────────────────────────────────────────────────────────────────────
// SEED DATA
// ─────────────────────────────────────────────────────────────────────────────

const SEED_INSTRUCTORS: Instructor[] = [
  { id: 'i1', name: 'Teacher Sarah', avatar: '👩‍🎨', bio: 'Professional illustrator & kids drawing coach with 10+ years experience.', speciality: 'Cartoons & Characters', verified: true, totalStudents: 3840, rating: 4.9, email: 'sarah@drawmagine.com' },
  { id: 'i2', name: 'Mr. Pixel Pete', avatar: '🧑‍💻', bio: 'Digital artist and YouTube creator — I make drawing fun and easy!', speciality: 'Fantasy & Sci-Fi', verified: true, totalStudents: 2100, rating: 4.7, email: 'pete@drawmagine.com' },
  { id: 'i3', name: 'Art Monster Alex', avatar: '🎭', bio: 'Superhero comic nerd turned drawing coach. Passionate about action art!', speciality: 'Superheroes & Action', verified: false, totalStudents: 870, rating: 4.5, email: 'alex@drawmagine.com' },
];

const mkLesson = (id: string, cid: string, title: string, desc: string, order: number, dur: string, pts: number): Lesson => ({
  id, courseId: cid, title, description: desc, order, duration: dur, points: pts,
  videoUrl: 'https://www.youtube.com/embed/ySBPbVLlJbs',
});

const SEED_COURSES: Course[] = [
  {
    id: 'crs1', instructorId: 'i1', instructorName: 'Teacher Sarah', instructorAvatar: '👩‍🎨',
    title: 'Cartoon Characters from Scratch',
    description: 'Go from basic shapes to full cartoon characters step by step.',
    longDescription: 'In this beginner-friendly series you will master proportions, expressions, body language and colour — everything you need to bring cartoon characters to life on paper!',
    level: 'Beginner', category: 'Cartoons', price: 0,
    thumbnail: 'https://images.unsplash.com/photo-1605722243979-fe0be8cbb4b9?auto=format&fit=crop&q=80&w=700',
    rating: 4.9, ratingCount: 312, totalStudents: 1240,
    tags: ['Cartoons', 'Beginner', 'Characters'],
    published: true,
    lessons: [
      mkLesson('l1a', 'crs1', 'Drawing with Circles & Squares', 'Every cartoon begins with basic shapes — let\'s master them!', 1, '12 mins', 20),
      mkLesson('l1b', 'crs1', 'Adding Faces & Expressions', 'Eyes, mouths and eyebrows that tell a story.', 2, '15 mins', 25),
      mkLesson('l1c', 'crs1', 'Bodies & Poses', 'Simple stick-figure skeletons that turn into full characters.', 3, '18 mins', 30),
      mkLesson('l1d', 'crs1', 'Colouring Your Character', 'Picking palettes and applying flat colour on paper.', 4, '14 mins', 25),
    ],
  },
  {
    id: 'crs2', instructorId: 'i1', instructorName: 'Teacher Sarah', instructorAvatar: '👩‍🎨',
    title: 'Cute Animal Drawing Masterclass',
    description: 'Learn to draw cats, dogs, bunnies and more with adorable style.',
    longDescription: 'Animals are the most popular drawing topic for young artists! In this course you\'ll learn the unique proportions that make animals look adorable, the fur texturing secrets, and how to add personality to every creature.',
    level: 'Beginner', category: 'Animals', price: 4.99,
    thumbnail: 'https://images.unsplash.com/photo-1563339960-7f29f94f8c91?auto=format&fit=crop&q=80&w=700',
    rating: 4.8, ratingCount: 207, totalStudents: 890,
    tags: ['Animals', 'Cute', 'Beginner'],
    published: true,
    lessons: [
      mkLesson('l2a', 'crs2', 'Cat Proportions & Face', 'The secret ratio that makes cats look cuddly.', 1, '14 mins', 25),
      mkLesson('l2b', 'crs2', 'Drawing Dogs Step by Step', 'From snout to tail in 7 easy steps.', 2, '16 mins', 25),
      mkLesson('l2c', 'crs2', 'Fluffy Bunnies & Fur Texture', 'Hatching and cross-hatching for a fluffy look.', 3, '15 mins', 30),
    ],
  },
  {
    id: 'crs3', instructorId: 'i2', instructorName: 'Mr. Pixel Pete', instructorAvatar: '🧑‍💻',
    title: 'Epic Fantasy World Building',
    description: 'Swords, dragons, castles and magic — build your own fantasy world on paper.',
    longDescription: 'This intermediate course dives into perspective, lighting and storytelling through art. You\'ll design weapons, mythical creatures and dramatic scenes — all with pencil and paper.',
    level: 'Intermediate', category: 'Fantasy', price: 7.99,
    thumbnail: 'https://images.unsplash.com/photo-1518709268805-4e9042af2176?auto=format&fit=crop&q=80&w=700',
    rating: 4.7, ratingCount: 98, totalStudents: 512,
    tags: ['Fantasy', 'Intermediate', 'Creatures'],
    published: true,
    lessons: [
      mkLesson('l3a', 'crs3', 'Designing Magical Weapons', 'Glowing swords, staffs and shields.', 1, '20 mins', 35),
      mkLesson('l3b', 'crs3', 'Drawing Dragons', 'Wing shape, scale texture and fire breath.', 2, '25 mins', 40),
      mkLesson('l3c', 'crs3', 'Fantasy Castles & Landscapes', 'Basic perspective for dramatic backdrops.', 3, '22 mins', 35),
      mkLesson('l3d', 'crs3', 'Putting It All Together — Scene Art', 'Compose a full fantasy scene with hero, creature and setting.', 4, '28 mins', 50),
    ],
  },
  {
    id: 'crs4', instructorId: 'i3', instructorName: 'Art Monster Alex', instructorAvatar: '🎭',
    title: 'Superhero Action Art',
    description: 'Create dynamic action heroes with powerful poses and dramatic effects.',
    longDescription: 'Learn from a comic art nerd! This advanced course covers foreshortening, dynamic poses, energy effects like lightning and fire, and how to compose a full comic panel.',
    level: 'Advanced', category: 'Superheroes', price: 9.99,
    thumbnail: 'https://images.unsplash.com/photo-1612036782180-6f0b6cd846fe?auto=format&fit=crop&q=80&w=700',
    rating: 4.5, ratingCount: 67, totalStudents: 340,
    tags: ['Superheroes', 'Advanced', 'Action'],
    published: true,
    lessons: [
      mkLesson('l4a', 'crs4', 'The Action Figure Skeleton', 'Dynamic poses start with the right skeleton.', 1, '18 mins', 35),
      mkLesson('l4b', 'crs4', 'Foreshortening Made Easy', 'Make fists and feet look like they\'re coming at you!', 2, '22 mins', 40),
      mkLesson('l4c', 'crs4', 'Energy Effects — Lightning & Fire', 'Add drama with light and motion lines.', 3, '20 mins', 40),
      mkLesson('l4d', 'crs4', 'Full Comic Panel Composition', 'Layout, speech bubbles and panel borders.', 4, '25 mins', 50),
    ],
  },
];

const SEED_POSTS: Post[] = [
  { id: 'p1', childId: 'demo1', childName: 'Leo', avatar: '🦁', image: 'https://images.unsplash.com/photo-1503676260728-1c00da094a0b?auto=format&fit=crop&q=80&w=600', title: 'My Dragon Drawing 🐉', caption: 'Drew this after the fantasy lesson!', reactions: { love: 14, fire: 9, magical: 6, impressive: 4, keepGrowing: 1 }, isChallenge: false, isReported: false, date: '2 hours ago' },
  { id: 'p2', childId: 'demo2', childName: 'Emma', avatar: '🦄', image: 'https://images.unsplash.com/photo-1452860606245-08befc0ff44b?auto=format&fit=crop&q=80&w=600', title: 'Space Alien Entry 🚀', caption: 'My alien loves strawberry ice cream 🍓 — challenge entry!', reactions: { love: 22, fire: 5, magical: 19, impressive: 10, keepGrowing: 0 }, isChallenge: true, isReported: false, date: '5 hours ago' },
  { id: 'p3', childId: 'demo3', childName: 'Zoe', avatar: '🦊', image: 'https://images.unsplash.com/photo-1513364776144-60967b0f800f?auto=format&fit=crop&q=80&w=600', title: 'Superhero Cat ⚡', caption: 'Used the action poses lesson — Captain Whiskers!', reactions: { love: 17, fire: 15, magical: 7, impressive: 12, keepGrowing: 2 }, isChallenge: false, isReported: false, date: '1 day ago' },
  { id: 'p4', childId: 'demo4', childName: 'Max', avatar: '🐼', image: 'https://images.unsplash.com/photo-1596464716127-f2a82984de30?auto=format&fit=crop&q=80&w=600', title: 'My Robot Friend 🤖', caption: 'Started with squares like Teacher Sarah said!', reactions: { love: 8, fire: 11, magical: 3, impressive: 7, keepGrowing: 5 }, isChallenge: false, isReported: false, date: '3 days ago' },
];

// ─────────────────────────────────────────────────────────────────────────────
// PROVIDER
// ─────────────────────────────────────────────────────────────────────────────

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [userMode, setUserMode] = useState<AppContextType['userMode']>('landing');
  const [parentAccount, setParentAccount] = useState<ParentAccount | null>(null);
  const [activeChildId, setActiveChildId] = useState<string | null>(null);
  const [activeInstructorId, setActiveInstructorId] = useState<string | null>(null);
  const [safeMode, setSafeMode] = useState(false);
  const [allowMarketplace, setAllowMarketplace] = useState(true);

  const [childrenList, setChildrenList] = useState<ChildProfile[]>([]);
  const [posts, setPosts] = useState<Post[]>(SEED_POSTS);
  const [instructors, setInstructors] = useState<Instructor[]>(SEED_INSTRUCTORS);
  const [courses, setCourses] = useState<Course[]>(SEED_COURSES);
  const [pointHistory, setPointHistory] = useState<PointTransaction[]>([]);
  const [pendingPurchases, setPendingPurchases] = useState<AppContextType['pendingPurchases']>([]);

  const activeChallenge = { title: 'Space Adventures! 🚀', description: 'Draw an alien having ice cream on the moon — on paper, then snap a photo!', deadline: 'Sunday, 8:00 PM' };

  // ── Helpers ───────────────────────────────────────────────────────────────

  const logPoints = (childId: string, amount: number, reason: string) => {
    setPointHistory(prev => [{
      id: Math.random().toString(36).slice(2), childId, amount, reason, date: new Date().toLocaleTimeString()
    }, ...prev]);
  };

  const addPoints = (childId: string, amount: number, reason: string) => {
    setChildrenList(prev => prev.map(c => {
      if (c.id !== childId) return c;
      const newPoints = c.points + amount;
      const newLevel = Math.floor(newPoints / 200) + 1;
      if (newLevel > c.level) confetti({ particleCount: 160, spread: 90, origin: { y: 0.55 } });
      return { ...c, points: newPoints, level: newLevel };
    }));
    logPoints(childId, amount, reason);
  };

  const spendPoints = (childId: string, amount: number, reason: string): boolean => {
    const child = childrenList.find(c => c.id === childId);
    if (!child || child.points < amount) return false;
    setChildrenList(prev => prev.map(c => c.id === childId ? { ...c, points: c.points - amount } : c));
    logPoints(childId, -amount, reason);
    return true;
  };

  const awardBadge = (childId: string, badge: string) => {
    setChildrenList(prev => prev.map(c => {
      if (c.id !== childId || c.badges.includes(badge)) return c;
      confetti({ particleCount: 120, spread: 70, colors: ['#FF5733', '#FFBD33', '#33FFBD'] });
      return { ...c, badges: [...c.badges, badge] };
    }));
  };

  // ── Children ──────────────────────────────────────────────────────────────

  const addChild = (data: Omit<ChildProfile, 'points' | 'streak' | 'badges' | 'profileBorder' | 'usernameColor' | 'level' | 'enrolledCourses' | 'completedLessons'>): string => {
    const borders = ['border-teal-400', 'border-orange-400', 'border-purple-400', 'border-pink-400', 'border-yellow-400'];
    const colors  = ['text-teal-600', 'text-orange-600', 'text-purple-600', 'text-pink-600', 'text-yellow-600'];
    const idx = childrenList.length % 5;
    const child: ChildProfile = { ...data, points: 50, streak: 1, badges: [], level: 1, profileBorder: borders[idx], usernameColor: colors[idx], enrolledCourses: [], completedLessons: [] };
    // Auto-enroll in free courses matching interests
    const freeCourseIds = SEED_COURSES.filter(c => c.price === 0 && data.interests.includes(c.category)).map(c => c.id);
    child.enrolledCourses = freeCourseIds;
    setChildrenList(prev => [...prev, child]);
    // Welcome points
    setTimeout(() => addPoints(child.id, 50, '🎉 Welcome bonus!'), 100);
    return child.id;
  };

  const updateChildSurvey = (id: string, data: Partial<ChildProfile>) => {
    setChildrenList(prev => prev.map(c => c.id === id ? { ...c, ...data } : c));
  };

  // ── Posts ─────────────────────────────────────────────────────────────────

  const addPost = (title: string, caption: string, image: string, isChallenge = false) => {
    if (!activeChildId) return;
    const child = childrenList.find(c => c.id === activeChildId);
    if (!child) return;
    const newPost: Post = { id: Math.random().toString(36).slice(2), childId: activeChildId, childName: child.name, avatar: child.avatar, image, title, caption, reactions: { love: 0, fire: 0, magical: 0, impressive: 0, keepGrowing: 0 }, isChallenge, isReported: false, date: 'Just now' };
    setPosts(prev => [newPost, ...prev]);
    addPoints(activeChildId, 20, '🖼️ Posted artwork');
    if (isChallenge) addPoints(activeChildId, 30, '🏆 Challenge entry');
    awardBadge(activeChildId, 'First Post');
    if (isChallenge) awardBadge(activeChildId, 'Challenge Contender');
  };

  const reactToPost = (postId: string, reaction: keyof Post['reactions']) => {
    setPosts(prev => prev.map(p => {
      if (p.id !== postId) return p;
      const r = { ...p.reactions };
      if (p.myReaction === reaction) { r[reaction] = Math.max(0, r[reaction] - 1); return { ...p, reactions: r, myReaction: undefined }; }
      if (p.myReaction) r[p.myReaction as keyof typeof r] = Math.max(0, r[p.myReaction as keyof typeof r] - 1);
      r[reaction] += 1;
      return { ...p, reactions: r, myReaction: reaction };
    }));
  };

  const reportPost = (id: string) => setPosts(prev => prev.map(p => p.id === id ? { ...p, isReported: true } : p));

  // ── Instructors ───────────────────────────────────────────────────────────

  const addInstructor = (inst: Omit<Instructor, 'id' | 'totalStudents' | 'rating'>): string => {
    const id = 'i_' + Math.random().toString(36).slice(2);
    setInstructors(prev => [...prev, { ...inst, id, totalStudents: 0, rating: 0 }]);
    setActiveInstructorId(id);
    return id;
  };

  // ── Courses & Lessons ─────────────────────────────────────────────────────

  const addCourse = (course: Omit<Course, 'id' | 'totalStudents' | 'rating' | 'ratingCount' | 'published'>): string => {
    const id = 'crs_' + Math.random().toString(36).slice(2);
    setCourses(prev => [...prev, { ...course, id, totalStudents: 0, rating: 0, ratingCount: 0, published: false }]);
    return id;
  };

  const publishCourse = (id: string) => setCourses(prev => prev.map(c => c.id === id ? { ...c, published: true } : c));

  const addLesson = (courseId: string, lesson: Omit<Lesson, 'id' | 'courseId'>) => {
    const id = 'les_' + Math.random().toString(36).slice(2);
    setCourses(prev => prev.map(c => c.id === courseId ? { ...c, lessons: [...c.lessons, { ...lesson, id, courseId }] } : c));
  };

  const enrollInCourse = (courseId: string) => {
    if (!activeChildId) return;
    setChildrenList(prev => prev.map(c => {
      if (c.id !== activeChildId || c.enrolledCourses.includes(courseId)) return c;
      return { ...c, enrolledCourses: [...c.enrolledCourses, courseId] };
    }));
    setCourses(prev => prev.map(c => c.id === courseId ? { ...c, totalStudents: c.totalStudents + 1 } : c));
    awardBadge(activeChildId, 'Course Starter');
  };

  const completeLesson = (lessonId: string, courseId: string) => {
    if (!activeChildId) return;
    const child = childrenList.find(c => c.id === activeChildId);
    if (!child || child.completedLessons.includes(lessonId)) return;
    const course = courses.find(c => c.id === courseId);
    const lesson = course?.lessons.find(l => l.id === lessonId);
    if (!lesson) return;

    setChildrenList(prev => prev.map(c => {
      if (c.id !== activeChildId) return c;
      const newCompleted = [...c.completedLessons, lessonId];
      // Check if all lessons in course are done
      const allLessonIds = course?.lessons.map(l => l.id) ?? [];
      const courseComplete = allLessonIds.every(id => newCompleted.includes(id));
      if (courseComplete) {
        setTimeout(() => { awardBadge(c.id, 'Course Graduate'); confetti({ particleCount: 200, spread: 100 }); }, 300);
      }
      return { ...c, completedLessons: newCompleted };
    }));

    addPoints(activeChildId, lesson.points, `📚 Completed: ${lesson.title}`);
  };

  const rateCourse = (courseId: string, stars: number) => {
    setCourses(prev => prev.map(c => {
      if (c.id !== courseId) return c;
      const nc = c.ratingCount + 1;
      return { ...c, rating: Math.round(((c.rating * c.ratingCount) + stars) / nc * 10) / 10, ratingCount: nc };
    }));
  };

  // ── Purchase flow ─────────────────────────────────────────────────────────

  const requestEnroll = (courseId: string) => {
    if (!activeChildId) return;
    const course = courses.find(c => c.id === courseId);
    const child = childrenList.find(c => c.id === activeChildId);
    if (!course || !child) return;

    if (course.price === 0) {
      enrollInCourse(courseId);
      confetti({ particleCount: 80 });
      return;
    }
    // Paid — add to pending
    if (!pendingPurchases.find(p => p.courseId === courseId && p.childId === activeChildId)) {
      setPendingPurchases(prev => [...prev, { courseId, childId: activeChildId, childName: child.name, title: course.title, price: course.price }]);
    }
  };

  const approveEnroll = (courseId: string, childId: string) => {
    const prev = pendingPurchases.find(p => p.courseId === courseId && p.childId === childId);
    if (!prev) return;
    setPendingPurchases(p => p.filter(x => !(x.courseId === courseId && x.childId === childId)));
    // Enroll with the specific child
    const savedActive = activeChildId;
    setActiveChildId(childId);
    setTimeout(() => {
      setChildrenList(prev2 => prev2.map(c => {
        if (c.id !== childId || c.enrolledCourses.includes(courseId)) return c;
        return { ...c, enrolledCourses: [...c.enrolledCourses, courseId] };
      }));
      setCourses(p => p.map(c => c.id === courseId ? { ...c, totalStudents: c.totalStudents + 1 } : c));
      awardBadge(childId, 'Course Starter');
      confetti({ particleCount: 100 });
      setActiveChildId(savedActive);
    }, 50);
  };

  const denyEnroll = (courseId: string, childId: string) => {
    setPendingPurchases(prev => prev.filter(p => !(p.courseId === courseId && p.childId === childId)));
  };

  // ─────────────────────────────────────────────────────────────────────────

  const visiblePosts = safeMode ? posts.filter(p => !p.isReported) : posts;

  return (
    <AppContext.Provider value={{
      userMode, setUserMode,
      parentAccount, setParentAccount,
      activeChildId, setActiveChildId,
      activeInstructorId, setActiveInstructorId,
      safeMode, setSafeMode,
      allowMarketplace, setAllowMarketplace,
      children: childrenList, addChild, updateChildSurvey,
      addPoints, spendPoints, awardBadge, pointHistory,
      posts: visiblePosts, addPost, reactToPost, reportPost,
      instructors, addInstructor,
      courses: courses.filter(c => c.published || instructors.find(i => i.id === c.instructorId)?.id === activeInstructorId),
      addCourse, publishCourse, addLesson, enrollInCourse, completeLesson, rateCourse,
      pendingPurchases, requestEnroll, approveEnroll, denyEnroll,
      activeChallenge,
    }}>
      {children}
    </AppContext.Provider>
  );
};

export const useAppContext = () => {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useAppContext must be inside AppProvider');
  return ctx;
};
