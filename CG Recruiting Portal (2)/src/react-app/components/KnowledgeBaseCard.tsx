import { useState } from "react";
import { BookOpen, ChevronDown, ChevronUp, Search, Tag, Clock, ThumbsUp } from "lucide-react";

interface Article {
  id: string;
  title: string;
  content: string;
  category: string;
  tags: string[];
  readTime?: string;
  helpful?: number;
  lastUpdated?: string;
}

interface KnowledgeBaseProps {
  articles: Article[];
  title?: string;
  description?: string;
  showSearch?: boolean;
}

export default function KnowledgeBaseCard({
  articles,
  title = "Knowledge Base",
  description = "Find answers to common questions",
  showSearch = true,
}: KnowledgeBaseProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [expandedArticle, setExpandedArticle] = useState<string | null>(null);
  const [helpfulArticles, setHelpfulArticles] = useState<Set<string>>(new Set());

  const categories = ["all", ...new Set(articles.map((a) => a.category))];

  const filteredArticles = articles.filter((article) => {
    const matchesSearch =
      searchQuery === "" ||
      article.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      article.content.toLowerCase().includes(searchQuery.toLowerCase()) ||
      article.tags.some((tag) => tag.toLowerCase().includes(searchQuery.toLowerCase()));

    const matchesCategory = selectedCategory === "all" || article.category === selectedCategory;

    return matchesSearch && matchesCategory;
  });

  const toggleExpand = (articleId: string) => {
    setExpandedArticle(expandedArticle === articleId ? null : articleId);
  };

  const markHelpful = (articleId: string) => {
    setHelpfulArticles((prev) => new Set(prev).add(articleId));
  };

  return (
    <div className="bg-white rounded-xl border border-gray-200 shadow-sm">
      {/* Header */}
      <div className="p-6 border-b border-gray-200 bg-gradient-to-r from-va-blue/5 to-va-green/5">
        <div className="flex items-center gap-3 mb-4">
          <div className="p-2 bg-va-blue/10 rounded-lg">
            <BookOpen className="w-6 h-6 text-va-blue" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-gray-900">{title}</h2>
            <p className="text-sm text-gray-600">{description}</p>
          </div>
        </div>

        {/* Search */}
        {showSearch && (
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search articles..."
              className="w-full pl-10 pr-4 py-2.5 bg-white border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-va-blue/20 focus:border-va-blue"
            />
          </div>
        )}

        {/* Category Filter */}
        {categories.length > 2 && (
          <div className="flex flex-wrap gap-2 mt-4">
            {categories.map((category) => (
              <button
                key={category}
                onClick={() => setSelectedCategory(category)}
                className={`px-3 py-1.5 text-sm font-medium rounded-lg transition-colors ${
                  selectedCategory === category
                    ? "bg-va-blue text-white"
                    : "bg-white text-gray-700 hover:bg-gray-100 border border-gray-200"
                }`}
              >
                {category.charAt(0).toUpperCase() + category.slice(1)}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Articles */}
      <div className="divide-y divide-gray-100">
        {filteredArticles.map((article) => {
          const isExpanded = expandedArticle === article.id;
          const isHelpful = helpfulArticles.has(article.id);

          return (
            <div key={article.id} className="p-4">
              <button
                onClick={() => toggleExpand(article.id)}
                className="w-full text-left"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    <h3 className="font-semibold text-gray-900 group-hover:text-va-blue">
                      {article.title}
                    </h3>
                    <div className="flex items-center gap-3 mt-2 text-xs text-gray-500">
                      {article.readTime && (
                        <span className="flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          {article.readTime}
                        </span>
                      )}
                      <span className="px-2 py-0.5 bg-gray-100 rounded">{article.category}</span>
                    </div>
                  </div>
                  <div className="p-2 text-gray-400">
                    {isExpanded ? (
                      <ChevronUp className="w-5 h-5" />
                    ) : (
                      <ChevronDown className="w-5 h-5" />
                    )}
                  </div>
                </div>
              </button>

              {/* Expanded Content */}
              {isExpanded && (
                <div className="mt-4 pt-4 border-t border-gray-100">
                  <div className="prose prose-sm max-w-none text-gray-700">
                    <p className="whitespace-pre-wrap">{article.content}</p>
                  </div>

                  {/* Tags */}
                  {article.tags.length > 0 && (
                    <div className="flex flex-wrap gap-2 mt-4">
                      {article.tags.map((tag) => (
                        <span
                          key={tag}
                          className="inline-flex items-center gap-1 px-2 py-1 bg-gray-100 text-gray-600 rounded text-xs"
                        >
                          <Tag className="w-3 h-3" />
                          {tag}
                        </span>
                      ))}
                    </div>
                  )}

                  {/* Helpful */}
                  <div className="flex items-center justify-between mt-4 pt-4 border-t border-gray-100">
                    <span className="text-sm text-gray-500">
                      Was this helpful?
                    </span>
                    <button
                      onClick={() => markHelpful(article.id)}
                      disabled={isHelpful}
                      className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                        isHelpful
                          ? "bg-green-100 text-green-700"
                          : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                      }`}
                    >
                      <ThumbsUp className={`w-4 h-4 ${isHelpful ? "fill-current" : ""}`} />
                      {isHelpful ? "Thanks!" : "Yes"}
                      {article.helpful && <span>({article.helpful + (isHelpful ? 1 : 0)})</span>}
                    </button>
                  </div>
                </div>
              )}
            </div>
          );
        })}

        {filteredArticles.length === 0 && (
          <div className="p-12 text-center">
            <BookOpen className="w-12 h-12 text-gray-300 mx-auto mb-3" />
            <p className="text-gray-500">No articles found</p>
            {searchQuery && (
              <button
                onClick={() => setSearchQuery("")}
                className="text-va-blue hover:underline text-sm mt-2"
              >
                Clear search
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
