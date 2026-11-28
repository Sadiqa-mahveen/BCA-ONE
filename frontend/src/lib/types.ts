// Hand-written mirrors of the backend Pydantic models (backend/models/*.py).
// Nothing infers across the Python boundary — keep both sides in sync in the same edit.

// ---------- catalog ----------
export interface LibraryItem {
  id: string;
  title: string;
  kind: string; // ebook | notes | cheatsheet | slides
  subject: string;
  semester: number;
  author: string;
  description: string;
  pages: number;
  rating: number;
  verified: boolean;
  format: string;
}

export interface PyqPaper {
  id: string;
  title: string;
  subject: string;
  semester: number;
  year: number;
  session: string; // Winter | Summer
  difficulty: string; // easy | moderate | hard
  has_solution: boolean;
  questions: string[];
  downloads: number;
}

export interface SyllabusUnit {
  title: string;
  topics: string[];
}

export interface SyllabusSubject {
  code: string;
  name: string;
  credits: number;
  units: SyllabusUnit[];
  books: string[];
}

export interface SyllabusSemester {
  semester: number;
  subjects: SyllabusSubject[];
}

export interface LearningModule {
  id: string;
  title: string;
  lessons: string[];
  minutes: number;
}

export interface LearningPath {
  slug: string;
  title: string;
  language: string;
  level: string;
  description: string;
  color: string;
  hours: number;
  modules: LearningModule[];
}

export interface VivaQA {
  q: string;
  a: string;
}

export interface LabResource {
  id: string;
  subject: string;
  semester: number;
  title: string;
  kind: string; // manual | practical | viva
  code: string;
  output: string;
  explanation: string;
  questions: VivaQA[];
}

export interface CodeExample {
  id: string;
  title: string;
  language: string;
  difficulty: string; // beginner | intermediate | advanced
  code: string;
  explanation: string;
  tags: string[];
}

export interface ClassUpdate {
  id: string;
  category: string; // exam | assignment | lecture | event
  title: string;
  body: string;
  subject: string;
  priority: string; // high | normal
  due_at: string | null;
  posted_by: string;
  posted_at: string;
}

// ---------- community & memories ----------
export interface CommunityPost {
  id: string;
  author_id: string;
  author_name: string;
  title: string;
  body: string;
  subject: string;
  kind: string; // doubt | discussion
  upvotes: string[];
  solved: boolean;
  reply_count: number;
  created_at: string;
}

export interface Reply {
  id: string;
  post_id: string;
  author_id: string;
  author_name: string;
  body: string;
  is_solution: boolean;
  created_at: string;
}

export interface PostWithReplies {
  post: CommunityPost;
  replies: Reply[];
}

export interface Memory {
  id: string;
  author_id: string;
  author_name: string;
  title: string;
  caption: string;
  image_url: string;
  tags: string[];
  hearts: string[];
  created_at: string;
}

// ---------- per-user study data ----------
export interface Profile {
  user_id: string;
  name: string;
  email: string;
  semester: number;
  created_at: string;
}

export interface Bookmark {
  id: string;
  user_id: string;
  item_id: string;
  item_type: string; // library | pyq | code
  title: string;
  subtitle: string;
  created_at: string;
}

export interface PathProgress {
  user_id: string;
  path_slug: string;
  completed: string[];
}

export interface TimetableEntry {
  id: string;
  user_id: string;
  day: string;
  subject: string;
  start: string;
  end: string;
  room: string;
}

export interface Deadline {
  id: string;
  user_id: string;
  title: string;
  subject: string;
  due: string;
  done: boolean;
  source: string;
}

export interface Exam {
  id: string;
  user_id: string;
  subject: string;
  exam_date: string;
  note: string;
}
