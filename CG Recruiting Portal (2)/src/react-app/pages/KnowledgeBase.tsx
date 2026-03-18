import { useState, useEffect } from "react";
import { Link } from "react-router";
import { ArrowLeft, Plus, Search, BookOpen, Tag, Eye } from "lucide-react";

interface Article {
  id: number;
  title: string;
  slug: string;
  category: string;
  tags: string[];
  metaDescription: string;
  viewCount: number;
  createdAt: string;
  updatedAt: string;
}

interface Category {
  name: string;
  count: number;
}

export default function KnowledgeBase() {
  const [articles, setArticles] = useState<Article[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, [selectedCategory, search]);

  const loadData = async () => {
    try {
      let url = "/api/kb/articles";
      const params = new URLSearchParams();
      
      if (selectedCategory) params.append("category", selectedCategory);
      if (search) params.append("search", search);
      
      if (params.toString()) url += `?${params.toString()}`;

      const [articlesRes, categoriesRes] = await Promise.all([
        fetch(url),
        fetch("/api/kb/categories")
      ]);

      const articlesData = await articlesRes.json();
      const categoriesData = await categoriesRes.json();

      setArticles(articlesData.articles || []);
      setCategories(categoriesData.categories || []);
    } catch (error) {
      console.error("Error loading knowledge base:", error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-violet-50 via-purple-50 to-fuchsia-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-violet-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600 font-semibold">Loading knowledge base...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-violet-50 via-purple-50 to-fuchsia-50">
      {/* Header */}
      <header className="bg-white/90 backdrop-blur-sm shadow-lg border-b-2 border-violet-200 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Link 
                to="/admin" 
                className="w-12 h-12 rounded-xl bg-gradient-to-br from-violet-100 to-purple-100 hover:from-violet-200 hover:to-purple-200 flex items-center justify-center transition-all border-2 border-violet-300 shadow-md hover:scale-105"
              >
                <ArrowLeft className="w-5 h-5 text-violet-600" />
              </Link>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">Knowledge Base</h1>
                <p className="text-sm text-violet-600 font-semibold">{articles.length} articles</p>
              </div>
            </div>
            <button className="px-5 py-2.5 bg-gradient-to-r from-violet-500 to-purple-600 text-white rounded-xl font-bold hover:shadow-xl hover:scale-105 transition-all flex items-center gap-2 shadow-lg">
              <Plus className="w-5 h-5" />
              New Article
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Sidebar */}
          <div className="lg:col-span-1 space-y-6">
            {/* Search */}
            <div className="bg-white rounded-2xl p-4 shadow-xl border-2 border-violet-200">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-violet-500" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search articles..."
                  className="w-full pl-10 pr-4 py-3 rounded-xl border-2 border-violet-200 focus:border-violet-400 focus:ring-4 focus:ring-violet-100 transition-all font-medium"
                />
              </div>
            </div>

            {/* Categories */}
            <div className="bg-white rounded-2xl p-4 shadow-xl border-2 border-violet-200">
              <h3 className="font-bold text-gray-900 mb-3 flex items-center gap-2">
                <div className="w-8 h-8 bg-gradient-to-br from-violet-500 to-purple-600 rounded-lg flex items-center justify-center">
                  <Tag className="w-4 h-4 text-white" />
                </div>
                Categories
              </h3>
              <div className="space-y-2">
                <button
                  onClick={() => setSelectedCategory(null)}
                  className={`w-full text-left px-4 py-3 rounded-xl transition-all font-bold ${
                    selectedCategory === null
                      ? 'bg-gradient-to-r from-violet-500 to-purple-600 text-white shadow-lg'
                      : 'bg-gradient-to-r from-gray-100 to-slate-100 hover:from-violet-100 hover:to-purple-100 text-gray-700 border-2 border-gray-200'
                  }`}
                >
                  All Articles
                </button>
                {categories.map((category, index) => {
                  const colors = [
                    { active: 'from-blue-500 to-indigo-600', inactive: 'from-blue-50 to-indigo-50' },
                    { active: 'from-emerald-500 to-teal-600', inactive: 'from-emerald-50 to-teal-50' },
                    { active: 'from-amber-500 to-orange-600', inactive: 'from-amber-50 to-orange-50' },
                    { active: 'from-rose-500 to-pink-600', inactive: 'from-rose-50 to-pink-50' },
                  ];
                  const color = colors[index % colors.length];
                  
                  return (
                    <button
                      key={category.name}
                      onClick={() => setSelectedCategory(category.name)}
                      className={`w-full text-left px-4 py-3 rounded-xl transition-all flex items-center justify-between font-bold ${
                        selectedCategory === category.name
                          ? `bg-gradient-to-r ${color.active} text-white shadow-lg`
                          : `bg-gradient-to-r ${color.inactive} hover:shadow-md text-gray-700 border-2 border-gray-200`
                      }`}
                    >
                      <span>{category.name}</span>
                      <span className={`text-xs font-bold px-2 py-1 rounded-lg ${selectedCategory === category.name ? 'bg-white/20' : 'bg-white/60'}`}>
                        {category.count}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Articles */}
          <div className="lg:col-span-3">
            {articles.length === 0 ? (
              <div className="bg-white rounded-2xl p-12 text-center shadow-xl border-2 border-violet-200">
                <div className="w-20 h-20 bg-gradient-to-br from-violet-100 to-purple-100 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg">
                  <BookOpen className="w-10 h-10 text-violet-500" />
                </div>
                <h2 className="text-xl font-bold text-gray-900 mb-2">No articles found</h2>
                <p className="text-gray-600 font-medium">Create your first article to get started</p>
              </div>
            ) : (
              <div className="space-y-4">
                {articles.map((article, index) => {
                  const colors = [
                    { bg: 'from-blue-50 to-indigo-50', border: 'border-blue-200', badge: 'from-blue-100 to-indigo-100 text-blue-700' },
                    { bg: 'from-purple-50 to-pink-50', border: 'border-purple-200', badge: 'from-purple-100 to-pink-100 text-purple-700' },
                    { bg: 'from-emerald-50 to-teal-50', border: 'border-emerald-200', badge: 'from-emerald-100 to-teal-100 text-emerald-700' },
                    { bg: 'from-amber-50 to-orange-50', border: 'border-amber-200', badge: 'from-amber-100 to-orange-100 text-amber-700' },
                  ];
                  const color = colors[index % colors.length];
                  
                  return (
                    <div
                      key={article.id}
                      className={`bg-gradient-to-r ${color.bg} rounded-2xl p-6 shadow-lg border-2 ${color.border} hover:shadow-2xl hover:scale-[1.01] transition-all`}
                    >
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex-1">
                          <div className="flex items-center gap-3 mb-3">
                            <span className={`px-3 py-1.5 bg-gradient-to-r ${color.badge} text-xs font-bold rounded-xl border border-white/50`}>
                              {article.category}
                            </span>
                            <div className="flex items-center gap-1 text-xs text-gray-500 font-medium bg-white/60 px-2 py-1 rounded-lg">
                              <Eye className="w-3 h-3" />
                              {article.viewCount} views
                            </div>
                          </div>
                          <h3 className="text-lg font-bold text-gray-900 mb-2">{article.title}</h3>
                          <p className="text-sm text-gray-600 font-medium mb-3">{article.metaDescription}</p>
                          
                          {article.tags.length > 0 && (
                            <div className="flex flex-wrap gap-2">
                              {article.tags.map((tag, idx) => (
                                <span
                                  key={idx}
                                  className="px-3 py-1 bg-white/70 text-gray-600 text-xs font-bold rounded-lg border border-gray-200"
                                >
                                  #{tag.trim()}
                                </span>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center justify-between pt-4 border-t-2 border-white/50">
                        <span className="text-xs text-gray-500 font-medium">
                          Updated {new Date(article.updatedAt).toLocaleDateString()}
                        </span>
                        <div className="flex gap-2">
                          <button className="px-4 py-2 bg-gradient-to-r from-gray-100 to-slate-100 hover:from-gray-200 hover:to-slate-200 text-gray-700 font-bold rounded-xl transition-all text-sm border-2 border-gray-200">
                            Edit
                          </button>
                          <button className="px-4 py-2 bg-gradient-to-r from-violet-500 to-purple-600 hover:from-violet-600 hover:to-purple-700 text-white font-bold rounded-xl transition-all text-sm shadow-lg">
                            View
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
