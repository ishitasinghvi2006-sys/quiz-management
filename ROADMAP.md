# Day-by-Day Roadmap

Status legend: ✅ done in this package · ⏳ next up · ⬜ not started

## Week 1

- ✅ **Day 1 — Project Setup**
  Frontend (React/Vite/Tailwind) + backend (Express) scaffolded, Sequelize models
  for all 7 tables, SQLite dev database wired up and tested, env config, landing page.

- ✅ **Day 2 — Authentication**
  Student registration + login, password hashing (bcrypt), JWT issued as an
  httpOnly cookie, logout, forgot/reset password flow (dev-mode reset link,
  ready to wire to a real email service), `/api/auth/me` session check,
  frontend Login/Register/ForgotPassword/ResetPassword pages, AuthContext,
  a basic ProtectedRoute, and a CLI script to seed the first Admin account.

- ✅ **Day 3 — Role-Based Authorization**
  Admin vs. Student middleware (`protect` + `authorize`), role-guarded API routes,
  `ProtectedRoute` on the frontend supporting a `roles` prop, an Unauthorized page,
  and a full access-matrix test (admin/student/logged-out × admin/student routes).

- ✅ **Day 4 — Admin Dashboard**
  Sidebar layout with nested routes (`AdminLayout`), live dashboard stats computed
  via SQL aggregates (students, quizzes, questions, attempts, pass/fail, average
  score), student list with search + pagination, activate/deactivate (confirmed
  deactivation actually blocks login), and delete.

- ✅ **Day 5 — Quiz Management**
  Full admin CRUD for quizzes: create/edit/delete, publish/unpublish (blocked
  until a quiz has at least one question), search + status filter on the quiz
  list, thumbnail as an optional URL field, and a minimal category "quick add"
  in the quiz form so quiz creation isn't blocked ahead of Day 6's full category
  management screen.

- ✅ **Day 6 — Category & Question Management**
  Full category CRUD (create/edit/delete) plus "view quizzes under category"
  as an expandable panel; a question + option builder with exactly-one-correct-
  answer validation, marks, difficulty, and an optional explanation; questions
  and their options are created/updated together in one DB transaction so a
  failure never leaves a half-saved question. Deleting a question re-triggers
  the Day 5 publish-guard automatically (tested: delete a quiz's only question
  and publishing is blocked again).

- ⬜ **Day 7 — Student Quiz Interface**
  Quiz listing + filters, quiz details page, question navigation, answer selection,
  answered/unanswered indicators, countdown timer UI.

## Week 2

- ⬜ **Day 8 — Quiz Submission**
  Submit endpoint, backend-only scoring (correct/incorrect/unanswered, pass/fail),
  auto-submit on timer expiry, start/expiry time validated server-side.

- ⬜ **Day 9 — Results**
  Result page with score breakdown, per-question review (selected vs. correct answer
  + explanation), attempt history list.

- ⬜ **Day 10 — Student Dashboard**
  Stats (attempted, passed, failed, average/highest score), recent attempts,
  performance charts.

- ⬜ **Day 11 — Admin Analytics**
  Charts: attempts over time, registrations, average scores, pass/fail ratio,
  most popular quizzes/categories.

- ⬜ **Day 12 — Leaderboard**
  Ranking by highest/average score or completions; overall, category-wise,
  weekly/monthly views.

- ⬜ **Day 13 — Testing & Security**
  Auth/authorization tests, input validation everywhere, unauthorized-access
  checks, timer/scoring edge cases.

- ⬜ **Day 14 — Deployment & Documentation**
  Deploy frontend (Vercel/Netlify) + backend (Render/Railway), production DB,
  env vars, README polish, screenshots.

---

**Ready for Day 6?** Just say "let's do Day 6" and we'll build full category
management (edit/delete/view-quizzes-under-category) plus the question and
option builder — so quizzes created on Day 5 can actually get questions and
be published.
