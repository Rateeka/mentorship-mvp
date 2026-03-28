import React, { useEffect, useState, useMemo } from "react";
import {
  Users,
  FileVideo,
  Award,
  CheckCircle2,
  Clock,
  Shield,
  Search,
  Eye,
  BookOpen,
  Plus,
  Trash2,
  Edit3,
  Save,
  X,
  GraduationCap,
} from "lucide-react";
import { firestoreHelpers } from "../hooks/useFirestore";
import { doc, updateDoc, serverTimestamp } from "firebase/firestore";
import { db } from "../firebase";
import toast from "react-hot-toast";
import LoadingSpinner from "../components/shared/LoadingSpinner";

const cardClass =
  "bg-white rounded-2xl border border-slate-100 shadow-sm";
const inputClass =
  "w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500";
const btnPrimary =
  "inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-indigo-700 disabled:opacity-50 transition-colors";
const btnSecondary =
  "inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 transition-colors";

function lessonProgress(user, totalLessons) {
  const pd = user.progressDay ?? 1;
  const completed = Math.min(Math.max(0, pd - 1), totalLessons);
  const pct =
    totalLessons > 0 ? Math.round((completed / totalLessons) * 100) : 0;
  return { completed, totalLessons, pct, pd };
}

export default function AdminDashboard() {
  const [tab, setTab] = useState("submissions");
  const [finalProjects, setFinalProjects] = useState([]);
  const [users, setUsers] = useState([]);
  const [lessons, setLessons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [userSearch, setUserSearch] = useState("");
  const [certifying, setCertifying] = useState(null);

  const [lessonForm, setLessonForm] = useState({
    dayNumber: "",
    title: "",
    content: "",
  });
  const [editingLesson, setEditingLesson] = useState(null);
  const [savingLesson, setSavingLesson] = useState(false);

  useEffect(() => {
    async function fetchAll() {
      try {
        const [fps, us, ls] = await Promise.all([
          firestoreHelpers.getAll("finalProjects"),
          firestoreHelpers.getAll("users"),
          firestoreHelpers.getAll("lessons"),
        ]);

        fps.sort(
          (a, b) =>
            (b.submittedAt?.seconds ?? b.timestamp?.seconds ?? 0) -
            (a.submittedAt?.seconds ?? a.timestamp?.seconds ?? 0)
        );
        us.sort(
          (a, b) =>
            (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0)
        );
        ls.sort((a, b) => (a.dayNumber || 0) - (b.dayNumber || 0));

        const enrichedFps = fps.map((p) => {
          const user = us.find((u) => u.id === p.userId);
          return {
            ...p,
            userName: user?.name || p.userName || "Unknown User",
            submittedAt: p.submittedAt || p.timestamp,
          };
        });

        setFinalProjects(enrichedFps);
        setUsers(us);
        setLessons(ls);
      } catch (err) {
        console.error(err);
        toast.error("Failed to load data");
      } finally {
        setLoading(false);
      }
    }
    fetchAll();
  }, []);

  const totalLessonCount = lessons.length;

  const filteredUsers = useMemo(() => {
    const q = userSearch.toLowerCase().trim();
    if (!q) return users;
    return users.filter(
      (u) =>
        u.name?.toLowerCase().includes(q) ||
        u.email?.toLowerCase().includes(q)
    );
  }, [users, userSearch]);

  const handleCertify = async (project) => {
    setCertifying(project.id);
    try {
      await updateDoc(doc(db, "finalProjects", project.id), {
        certifiedStatus: true,
        certifiedAt: serverTimestamp(),
      });
      await updateDoc(doc(db, "users", project.userId), {
        certified: true,
      });
      setFinalProjects((prev) =>
        prev.map((p) =>
          p.id === project.id ? { ...p, certifiedStatus: true } : p
        )
      );
      setUsers((prev) =>
        prev.map((u) =>
          u.id === project.userId ? { ...u, certified: true } : u
        )
      );
      toast.success(`${project.userName} certified — they can download their certificate.`);
    } catch {
      toast.error("Failed to certify");
    } finally {
      setCertifying(null);
    }
  };

  const handleRevokeCert = async (project) => {
    if (!window.confirm("Revoke certification for this submission?")) return;
    try {
      await updateDoc(doc(db, "finalProjects", project.id), {
        certifiedStatus: false,
      });
      await updateDoc(doc(db, "users", project.userId), {
        certified: false,
      });
      setFinalProjects((prev) =>
        prev.map((p) =>
          p.id === project.id ? { ...p, certifiedStatus: false } : p
        )
      );
      setUsers((prev) =>
        prev.map((u) =>
          u.id === project.userId ? { ...u, certified: false } : u
        )
      );
      toast.success("Certification revoked");
    } catch {
      toast.error("Failed to revoke");
    }
  };

  const handleSaveLesson = async () => {
    if (!lessonForm.dayNumber || !lessonForm.title || !lessonForm.content) {
      toast.error("Please fill all lesson fields");
      return;
    }
    setSavingLesson(true);
    try {
      const dayNum = parseInt(lessonForm.dayNumber, 10);

      const isDuplicate = lessons.some(
        (l) =>
          l.dayNumber === dayNum &&
          (!editingLesson || l.id !== editingLesson.id)
      );
      if (isDuplicate) {
        toast.error(`Lesson for Day ${dayNum} already exists.`);
        setSavingLesson(false);
        return;
      }

      const data = {
        dayNumber: dayNum,
        title: lessonForm.title,
        content: lessonForm.content,
      };
      if (editingLesson) {
        await firestoreHelpers.update("lessons", editingLesson.id, data);
        setLessons((prev) =>
          prev
            .map((l) => (l.id === editingLesson.id ? { ...l, ...data } : l))
            .sort((a, b) => a.dayNumber - b.dayNumber)
        );
        toast.success("Lesson updated!");
      } else {
        const ref = await firestoreHelpers.add("lessons", data);
        setLessons((prev) =>
          [...prev, { id: ref.id, ...data }].sort(
            (a, b) => a.dayNumber - b.dayNumber
          )
        );
        toast.success("Lesson added!");
      }
      setLessonForm({ dayNumber: "", title: "", content: "" });
      setEditingLesson(null);
    } catch {
      toast.error("Failed to save lesson");
    } finally {
      setSavingLesson(false);
    }
  };

  const handleDeleteLesson = async (lesson) => {
    if (
      !window.confirm(`Delete Day ${lesson.dayNumber}: "${lesson.title}"?`)
    )
      return;
    try {
      await firestoreHelpers.delete("lessons", lesson.id);
      setLessons((prev) => prev.filter((l) => l.id !== lesson.id));
      toast.success("Lesson deleted");
    } catch {
      toast.error("Failed to delete");
    }
  };

  const handleEditLesson = (lesson) => {
    setEditingLesson(lesson);
    setLessonForm({
      dayNumber: lesson.dayNumber.toString(),
      title: lesson.title,
      content: lesson.content,
    });
    setTab("lessons");
  };

  if (loading) return <LoadingSpinner />;

  const pendingCount = finalProjects.filter((p) => !p.certifiedStatus).length;
  const certifiedCount = finalProjects.filter((p) => p.certifiedStatus).length;

  const filteredProjects = finalProjects.filter((p) =>
    p.userName?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const stats = [
    {
      label: "Total Users",
      value: users.length,
      icon: Users,
      iconBg: "bg-indigo-100",
      iconText: "text-indigo-600",
    },
    {
      label: "Final Submissions",
      value: finalProjects.length,
      icon: FileVideo,
      iconBg: "bg-sky-100",
      iconText: "text-sky-600",
    },
    {
      label: "Pending Review",
      value: pendingCount,
      icon: Clock,
      iconBg: "bg-amber-100",
      iconText: "text-amber-600",
    },
    {
      label: "Certified",
      value: certifiedCount,
      icon: Award,
      iconBg: "bg-emerald-100",
      iconText: "text-emerald-600",
    },
  ];

  const tabs = [
    {
      id: "submissions",
      label: "Approvals & certificates",
      count: pendingCount,
      icon: FileVideo,
    },
    {
      id: "progress",
      label: "Student progress",
      count: users.length,
      icon: GraduationCap,
    },
    { id: "lessons", label: "Lessons", count: lessons.length, icon: BookOpen },
  ];

  return (
    <div className="max-w-7xl mx-auto space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-white p-8 rounded-3xl border border-slate-100 shadow-sm">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Shield className="w-5 h-5 text-indigo-600" />
            <span className="text-sm font-medium text-indigo-600 uppercase tracking-wide">
              Admin Panel
            </span>
          </div>
          <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">
            Admin Dashboard
          </h1>
          <p className="text-slate-500 mt-2 font-medium">
            Track lesson completion, manage curriculum, approve final projects,
            and issue certificates.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {stats.map(({ label, value, icon: Icon, iconBg, iconText }) => (
          <div key={label} className={`${cardClass} p-5`}>
            <div
              className={`w-9 h-9 rounded-xl ${iconBg} flex items-center justify-center mb-3`}
            >
              <Icon className={`w-4 h-4 ${iconText}`} />
            </div>
            <p className="text-2xl font-semibold text-slate-900">{value}</p>
            <p className="text-xs text-slate-500 mt-0.5">{label}</p>
          </div>
        ))}
      </div>

      <div>
        <div className="flex flex-wrap gap-1 bg-slate-100 p-1 rounded-xl w-fit mb-6">
          {tabs.map(({ id, label, count, icon: Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id)}
              className={`flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-150 ${
                tab === id
                  ? "bg-white text-slate-900 shadow-sm"
                  : "text-slate-500 hover:text-slate-700"
              }`}
            >
              <Icon className="w-4 h-4" />
              <span className="hidden sm:inline">{label}</span>
              <span
                className={`text-xs px-1.5 py-0.5 rounded-full ${
                  tab === id
                    ? "bg-indigo-100 text-indigo-700"
                    : "bg-slate-200 text-slate-500"
                }`}
              >
                {count}
              </span>
            </button>
          ))}
        </div>

        {tab === "submissions" && (
          <div className="space-y-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                type="text"
                placeholder="Search by student name..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className={`${inputClass} pl-10`}
              />
            </div>

            {filteredProjects.length === 0 ? (
              <div className={`${cardClass} p-10 text-center`}>
                <FileVideo className="w-10 h-10 text-slate-200 mx-auto mb-3" />
                <p className="text-slate-500">No final submissions yet</p>
              </div>
            ) : (
              filteredProjects.map((project) => (
                <div
                  key={project.id}
                  className={`${cardClass} p-5 flex flex-wrap items-center gap-4`}
                >
                  <div className="w-10 h-10 rounded-full bg-indigo-100 flex items-center justify-center shrink-0">
                    <span className="text-sm font-semibold text-indigo-700">
                      {project.userName?.charAt(0).toUpperCase()}
                    </span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <p className="font-medium text-slate-900">
                        {project.userName}
                      </p>
                      {project.certifiedStatus ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-100 px-2 py-0.5 text-xs font-medium">
                          <CheckCircle2 className="w-3 h-3" /> Certified
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 text-amber-800 border border-amber-100 px-2 py-0.5 text-xs font-medium">
                          <Clock className="w-3 h-3" /> Pending approval
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-slate-400 mt-0.5">
                      Submitted:{" "}
                      {project.submittedAt?.toDate?.()?.toLocaleDateString(
                        "en-US",
                        {
                          year: "numeric",
                          month: "short",
                          day: "numeric",
                        }
                      ) || "—"}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 ml-auto">
                    {project.fileURL && (
                      <a
                        href={project.fileURL}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={`${btnSecondary} text-sm py-2 px-3`}
                      >
                        <Eye className="w-4 h-4" /> Watch
                      </a>
                    )}
                    {!project.certifiedStatus ? (
                      <button
                        type="button"
                        onClick={() => handleCertify(project)}
                        disabled={certifying === project.id}
                        className={`${btnPrimary} text-sm py-2 px-3`}
                      >
                        {certifying === project.id ? (
                          <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                        ) : (
                          <>
                            <Award className="w-4 h-4" /> Approve & issue
                            certificate
                          </>
                        )}
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => handleRevokeCert(project)}
                        className={`${btnSecondary} text-sm py-2 px-3 text-red-600 border-red-200 hover:bg-red-50`}
                      >
                        Revoke
                      </button>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {tab === "progress" && (
          <div className="space-y-4">
            <div className="relative max-w-md">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                type="text"
                placeholder="Search users by name or email..."
                value={userSearch}
                onChange={(e) => setUserSearch(e.target.value)}
                className={`${inputClass} pl-10`}
              />
            </div>
            <p className="text-sm text-slate-500">
              Completion is derived from each student&apos;s progress: days
              marked complete after they submit homework. Current day is the next
              lesson they can open.
            </p>
            {filteredUsers.length === 0 ? (
              <div className={`${cardClass} p-10 text-center`}>
                <Users className="w-10 h-10 text-slate-200 mx-auto mb-3" />
                <p className="text-slate-500">No users match your search</p>
              </div>
            ) : (
              filteredUsers.map((user) => {
                const { completed, totalLessons, pct, pd } = lessonProgress(
                  user,
                  totalLessonCount
                );
                const eligibleFinal = pd > 21;
                const dayNums = lessons.map((l) => l.dayNumber).sort((a, b) => a - b);

                return (
                  <div key={user.id} className={`${cardClass} p-5`}>
                    <div className="flex flex-wrap items-start gap-4">
                      <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center shrink-0">
                        <span className="text-sm font-semibold text-slate-600">
                          {user.name?.charAt(0).toUpperCase()}
                        </span>
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <p className="font-medium text-slate-900 text-sm">
                            {user.name}
                          </p>
                          {user.isAdmin && (
                            <span className="inline-flex items-center gap-0.5 rounded-full bg-indigo-50 text-indigo-700 px-2 py-0.5 text-xs font-medium border border-indigo-100">
                              <Shield className="w-3 h-3" /> Admin
                            </span>
                          )}
                          {user.certified && (
                            <span className="inline-flex items-center gap-0.5 rounded-full bg-emerald-50 text-emerald-700 px-2 py-0.5 text-xs font-medium border border-emerald-100">
                              <Award className="w-3 h-3" /> Certificate issued
                            </span>
                          )}
                          {eligibleFinal && (
                            <span className="inline-flex items-center gap-0.5 rounded-full bg-violet-50 text-violet-700 px-2 py-0.5 text-xs font-medium border border-violet-100">
                              Final project eligible
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-slate-400 mt-0.5 truncate">
                          {user.email}
                        </p>
                        <div className="mt-3 space-y-2">
                          <div className="flex justify-between text-xs text-slate-600">
                            <span>
                              Lessons completed:{" "}
                              <strong className="text-slate-800">
                                {completed}
                              </strong>{" "}
                              / {totalLessons || "—"}
                            </span>
                            <span>Next unlock: Day {pd}</span>
                          </div>
                          <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden">
                            <div
                              className="bg-gradient-to-r from-indigo-500 to-purple-500 h-full rounded-full transition-all"
                              style={{
                                width: `${totalLessons ? pct : 0}%`,
                              }}
                            />
                          </div>
                        </div>
                        {dayNums.length > 0 && (
                          <div className="mt-4 flex flex-wrap gap-1.5">
                            {dayNums.map((d) => {
                              const done = d < pd;
                              const current = d === pd;
                              return (
                                <span
                                  key={`${user.id}-d${d}`}
                                  title={
                                    done
                                      ? `Day ${d}: completed`
                                      : current
                                        ? `Day ${d}: current`
                                        : `Day ${d}: locked`
                                  }
                                  className={`inline-flex items-center justify-center w-8 h-8 rounded-lg text-[10px] font-bold border ${
                                    done
                                      ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                                      : current
                                        ? "bg-indigo-50 text-indigo-700 border-indigo-200"
                                        : "bg-slate-50 text-slate-400 border-slate-200"
                                  }`}
                                >
                                  {done ? "✓" : d}
                                </span>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        )}

        {tab === "lessons" && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className={`${cardClass} p-6`}>
              <h3 className="text-lg font-bold text-slate-900 mb-4">
                {editingLesson
                  ? `Edit Day ${editingLesson.dayNumber}`
                  : "Add lesson"}
              </h3>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Day number
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="30"
                    value={lessonForm.dayNumber}
                    onChange={(e) =>
                      setLessonForm({ ...lessonForm, dayNumber: e.target.value })
                    }
                    placeholder="1–30"
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Title
                  </label>
                  <input
                    type="text"
                    value={lessonForm.title}
                    onChange={(e) =>
                      setLessonForm({ ...lessonForm, title: e.target.value })
                    }
                    placeholder="e.g. Introduction to mindset"
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Content
                  </label>
                  <textarea
                    rows={8}
                    value={lessonForm.content}
                    onChange={(e) =>
                      setLessonForm({ ...lessonForm, content: e.target.value })
                    }
                    placeholder="Full lesson content..."
                    className={`${inputClass} resize-none`}
                  />
                </div>
                <div className="flex gap-2">
                  {editingLesson && (
                    <button
                      type="button"
                      onClick={() => {
                        setEditingLesson(null);
                        setLessonForm({
                          dayNumber: "",
                          title: "",
                          content: "",
                        });
                      }}
                      className={`${btnSecondary} flex-1`}
                    >
                      <X className="w-4 h-4" /> Cancel
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={handleSaveLesson}
                    disabled={savingLesson}
                    className={`${btnPrimary} flex-1`}
                  >
                    {savingLesson ? (
                      <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    ) : editingLesson ? (
                      <>
                        <Save className="w-4 h-4" /> Update lesson
                      </>
                    ) : (
                      <>
                        <Plus className="w-4 h-4" /> Add lesson
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>

            <div className="space-y-2 max-h-[600px] overflow-y-auto pr-1">
              {lessons.length === 0 ? (
                <div className={`${cardClass} p-8 text-center`}>
                  <BookOpen className="w-8 h-8 text-slate-200 mx-auto mb-2" />
                  <p className="text-slate-500 text-sm">
                    No lessons yet. Add one with the form.
                  </p>
                </div>
              ) : (
                lessons.map((lesson) => (
                  <div key={lesson.id} className={`${cardClass} p-4`}>
                    <div className="flex items-start gap-3">
                      <div className="w-8 h-8 rounded-lg bg-indigo-100 flex items-center justify-center shrink-0 text-xs font-bold text-indigo-700">
                        {lesson.dayNumber}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold text-slate-800">
                          {lesson.title}
                        </p>
                        <p className="text-xs text-slate-400 mt-0.5 line-clamp-2">
                          {lesson.content}
                        </p>
                      </div>
                      <div className="flex gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => handleEditLesson(lesson)}
                          className="p-1.5 rounded-lg hover:bg-indigo-50 text-slate-400 hover:text-indigo-600 transition-colors"
                          aria-label="Edit lesson"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteLesson(lesson)}
                          className="p-1.5 rounded-lg hover:bg-red-50 text-slate-400 hover:text-red-600 transition-colors"
                          aria-label="Delete lesson"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
